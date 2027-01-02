// WebGL2 drawing: one quad per splat, drawn in the order of an index buffer, blended with "over".
// The vertex shader does what screenCovariance in math.ts does; the fragment shader what alphaAt does.
import { CUTOFF, type Camera, type Vec3 } from './math'
import { BLUR, NEAR, type Scene } from './view'

const VS = `#version 300 es
precision highp float;
precision highp int;
uniform highp sampler2D uData;
uniform mat3 uW;
uniform vec3 uEye;
uniform vec2 uF;
uniform vec2 uC;
uniform vec2 uViewport;
uniform float uSize;
uniform float uBlur;
in uint aIndex;
out vec2 vUv;
out vec4 vColor;
vec4 fetch(int k) { int w = textureSize(uData, 0).x; return texelFetch(uData, ivec2(k % w, k / w), 0); }
void main() {
  int id = int(aIndex);
  vec4 a = fetch(4 * id), b = fetch(4 * id + 1), c = fetch(4 * id + 2), d = fetch(4 * id + 3);
  vec3 pc = uW * (a.xyz - uEye);
  if (pc.z < ${NEAR.toFixed(2)}) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  mat3 cov = mat3(b.x, b.y, b.z, b.y, b.w, c.x, b.z, c.x, c.y);
  mat3 cam = uW * cov * transpose(uW) * (uSize * uSize);
  vec3 j0 = vec3(uF.x / pc.z, 0.0, -uF.x * pc.x / (pc.z * pc.z));
  vec3 j1 = vec3(0.0, uF.y / pc.z, -uF.y * pc.y / (pc.z * pc.z));
  float xx = dot(j0, cam * j0) + uBlur, xy = dot(j0, cam * j1), yy = dot(j1, cam * j1) + uBlur;
  float mid = 0.5 * (xx + yy), r = length(vec2(0.5 * (xx - yy), xy));
  float angle = r > 0.0 ? 0.5 * atan(2.0 * xy, xx - yy) : 0.0;
  vec2 e1 = vec2(cos(angle), sin(angle));
  vec2 e2 = vec2(-e1.y, e1.x);
  vec2 corner = vec2((gl_VertexID & 1) == 0 ? -1.0 : 1.0, (gl_VertexID & 2) == 0 ? -1.0 : 1.0) * ${CUTOFF}.0;
  vec2 px = uF * pc.xy / pc.z + uC + corner.x * sqrt(mid + r) * e1 + corner.y * sqrt(max(mid - r, 0.0)) * e2;
  gl_Position = vec4(px.x / uViewport.x * 2.0 - 1.0, 1.0 - px.y / uViewport.y * 2.0, 0.0, 1.0);
  vUv = corner;
  vColor = vec4(d.rgb, a.w);
}`

const FS = `#version 300 es
precision highp float;
in vec2 vUv;
in vec4 vColor;
out vec4 outColor;
void main() {
  float d2 = dot(vUv, vUv);
  if (d2 > ${CUTOFF * CUTOFF}.0) discard;
  float a = vColor.a * exp(-0.5 * d2);
  outColor = vec4(vColor.rgb * a, a);
}`

export type Frame = {
  cam: Camera
  /** Canvas size in the same units as the camera (CSS pixels); the canvas itself may have more pixels. */
  width: number
  height: number
  size: number
  background: Vec3
  order: Uint32Array
}

export type Difference = {
  /** Share of pixels that differ, 0..1. */
  share: number
  width: number
  height: number
  /** One byte per pixel, top row first: 1 where they differ. */
  mask: Uint8Array
}

export type Renderer = {
  draw(f: Frame): void
  /** RGB (0..255) of the device pixel under a camera-unit position, after drawing `f`. */
  readPixel(f: Frame, x: number, y: number): Vec3
  /** Which pixels differ visibly between two frames, measured on a small offscreen image. */
  difference(a: Frame, b: Frame): Difference
  /** Draws `f` and waits for the GPU. Returns milliseconds. */
  time(f: Frame): number
  info: string
  dispose(): void
}

const SMALL = 320

export function createRenderer(canvas: HTMLCanvasElement, scene: Scene): Renderer | null {
  if (typeof WebGL2RenderingContext === 'undefined') return null
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, depth: false })
  if (!gl) return null

  const program = gl.createProgram()
  const shaders = ([[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]] as const).map(([type, src]) => {
    const s = gl.createShader(type)!
    gl.shaderSource(s, src)
    gl.compileShader(s)
    gl.attachShader(program, s)
    return s
  })
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.warn('splat shader:', gl.getProgramInfoLog(program), shaders.map((s) => gl.getShaderInfoLog(s)).join(' '))
    return null
  }

  // Four texels per splat: center + opacity, then the six covariance numbers, then color.
  const n = scene.splats.length
  const width = 1024
  const height = Math.ceil((4 * n) / width)
  const data = new Float32Array(width * height * 4)
  scene.splats.forEach((s, i) => {
    const c = scene.covs[i]
    data.set([...s.center, s.opacity, c[0], c[1], c[2], c[4], c[5], c[8], 0, 0, ...s.color, 1], 16 * i)
  })
  const texture = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, texture)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, width, height, 0, gl.RGBA, gl.FLOAT, data)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST)

  const vao = gl.createVertexArray()
  gl.bindVertexArray(vao)
  const indices = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, indices)
  gl.bufferData(gl.ARRAY_BUFFER, n * 4, gl.DYNAMIC_DRAW)
  const at = gl.getAttribLocation(program, 'aIndex')
  gl.enableVertexAttribArray(at)
  gl.vertexAttribIPointer(at, 1, gl.UNSIGNED_INT, 0, 0)
  gl.vertexAttribDivisor(at, 1)

  // A small target for comparing two draw orders.
  const smallColor = gl.createRenderbuffer()
  const small = gl.createFramebuffer()

  const loc = (name: string) => gl.getUniformLocation(program, name)
  const u = { W: loc('uW'), eye: loc('uEye'), f: loc('uF'), c: loc('uC'), viewport: loc('uViewport'), size: loc('uSize'), blur: loc('uBlur'), data: loc('uData') }

  function render(f: Frame, target: WebGLFramebuffer | null, w: number, h: number) {
    const g = gl!
    g.bindFramebuffer(g.FRAMEBUFFER, target)
    const k = w / f.width // device pixels per camera unit
    g.viewport(0, 0, w, h)
    g.clearColor(...f.background, 1)
    g.clear(g.COLOR_BUFFER_BIT)
    g.useProgram(program)
    g.bindVertexArray(vao)
    g.bindBuffer(g.ARRAY_BUFFER, indices)
    g.bufferSubData(g.ARRAY_BUFFER, 0, f.order)
    g.activeTexture(g.TEXTURE0)
    g.bindTexture(g.TEXTURE_2D, texture)
    g.uniform1i(u.data, 0)
    const m = f.cam.W
    g.uniformMatrix3fv(u.W, false, [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]])
    g.uniform3f(u.eye, ...f.cam.eye)
    // Screen covariances are in device pixels, so the blur floor (given in camera units) scales by k².
    g.uniform1f(u.blur, BLUR * k * k)
    g.uniform2f(u.f, f.cam.fx * k, f.cam.fy * k)
    g.uniform2f(u.c, f.cam.cx * k, f.cam.cy * k)
    g.uniform2f(u.viewport, w, h)
    g.uniform1f(u.size, f.size)
    g.enable(g.BLEND)
    g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA)
    g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, n)
  }

  const draw = (f: Frame) => render(f, null, canvas.width, canvas.height)

  function pixels(f: Frame, w: number, h: number): Uint8Array {
    render(f, small, w, h)
    const out = new Uint8Array(w * h * 4)
    gl!.readPixels(0, 0, w, h, gl!.RGBA, gl!.UNSIGNED_BYTE, out)
    return out
  }

  const dbg = gl.getExtension('WEBGL_debug_renderer_info')

  return {
    draw,
    readPixel(f, x, y) {
      draw(f)
      const k = canvas.width / f.width
      const out = new Uint8Array(4)
      gl.readPixels(Math.floor(x * k), canvas.height - 1 - Math.floor(y * k), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, out)
      return [out[0], out[1], out[2]]
    },
    difference(a, b) {
      const h = Math.round((SMALL * a.height) / a.width)
      gl.bindRenderbuffer(gl.RENDERBUFFER, smallColor)
      gl.renderbufferStorage(gl.RENDERBUFFER, gl.RGBA8, SMALL, h)
      gl.bindFramebuffer(gl.FRAMEBUFFER, small)
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, smallColor)
      const x = pixels(a, SMALL, h)
      const y = pixels(b, SMALL, h)
      const mask = new Uint8Array(SMALL * h)
      let wrong = 0
      for (let p = 0; p < mask.length; p++) {
        const i = 4 * p
        if (Math.max(Math.abs(x[i] - y[i]), Math.abs(x[i + 1] - y[i + 1]), Math.abs(x[i + 2] - y[i + 2])) <= 16) continue
        mask[(h - 1 - Math.floor(p / SMALL)) * SMALL + (p % SMALL)] = 1 // readPixels starts at the bottom row
        wrong++
      }
      return { share: wrong / mask.length, width: SMALL, height: h, mask }
    },
    time(f) {
      const t0 = performance.now()
      draw(f)
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4))
      return performance.now() - t0
    },
    info: String(dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)),
    dispose() {
      gl.deleteProgram(program)
      shaders.forEach((s) => gl.deleteShader(s))
      gl.deleteTexture(texture)
      gl.deleteBuffer(indices)
      gl.deleteVertexArray(vao)
      gl.deleteRenderbuffer(smallColor)
      gl.deleteFramebuffer(small)
    },
  }
}
