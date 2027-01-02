import type { Skeleton } from '../skeleton'

// Part 5 skeleton data, filled from docs/outline/parts-5-6.md (the spec). See docs/CONTENT_GUIDE.md.
export const skeletons = {
  l13: {
    title: 'Formats and tools: 3DGS PLY, compressed splats, glTF, the tool chain',
    short: 'Formats and tools',
    question: 'Your splat loads upside down, half the size and oddly colored elsewhere. Which of these is the file’s fault?',
    chips: ['PLY schema', 'SH layout', 'compressed formats', 'glTF', 'tool chain'],
    buildsOn: ['/course/03-coordinates-and-scale', '/course/09-one-splat'],
    related: ['/course/02-five-ways-to-store-a-scene', '/course/05-finding-the-cameras', '/course/11-training-splats'],
    background: ['la:/course/08-orthogonal-matrices'],
    sections: [
      {
        title: 'A PLY is a box, not a scene',
        covers: [
          'A header declares typed properties; a cloud, a mesh and a splat scene can all be a .ply',
          'Writers differ in properties and order, so read the header by name',
          'Neighbors in one table: .pcd, .obj, .glb',
        ],
      },
      {
        title: 'Store raw, use activated',
        covers: [
          'The reader activates: α̂ = sigmoid(o), s = exp(ℓ), quaternion w, x, y, z normalised; base color 0.5 + C0 × f_dc',
          'f_rest is channel-major: all red, then green, then blue',
          '236 bytes per splat at SH degree 3 without normals; 192 of them are view-dependent color',
        ],
      },
      {
        title: 'Smaller files',
        covers: [
          '.splat, SPZ, compressed PLY and SOG: what each drops or quantizes',
          'The glTF extension for splats stores activated values',
        ],
      },
      {
        title: 'Frames and units are not in the file',
        covers: [
          'The frame is whatever the trainer used, and trainers may re-center and re-scale',
          'A half turn about X or about Z both fix up; rotating means rotating the view-dependent colour too',
        ],
      },
      {
        title: 'The tool chain, with and without CUDA',
        covers: [
          'Mac route: COLMAP sparse, Brush, SuperSplat, splat-transform, a web viewer',
          'CUDA route: COLMAP, gsplat or nerfstudio, then the same cleanup and viewing',
          'The original 3DGS code is non-commercial; check a license before building on a tool',
        ],
      },
    ],
    figures: [
      { title: 'One row of the file, to scale', about: '236 bytes by property, with view-dependent color dwarfing the rest.' },
      { title: 'Two routes', about: 'Video to viewer, with and without CUDA, with license tags.' },
    ],
    widgets: [
      { title: 'Read it wrong', about: 'Pick a writer and a reader mistake and see the bytes, the parsed values and the picture.' },
      { title: 'Format squeeze', about: 'One toy scene at three precisions: bytes, position error, lost view dependence, and what a far floater does to quantization.' },
    ],
    code: [
      { title: 'Write and parse a three-splat PLY by name' },
      { title: 'Activations and the SH layout' },
      { title: 'Parsing by position instead of by name (bug cell)' },
      { title: 'Pack .splat, build a GLB header, flip axes' },
      { title: 'Offline: convert with splat-transform, train with Brush (not run in the page)' },
    ],
    inTheWild: [{ title: 'glTF has ratified splats', about: 'Blender can import them (import only).' }],
    checks: [
      'A file has 59 float properties and 2 million splats. How big is it, and how much is view dependence?',
      'A scene loads as huge blobs with many splats invisible. Which two reading bugs would do it?',
      'You ship to a phone browser and must keep view dependence. Which format is out, and why?',
    ],
  },
  l14: {
    title: 'Memory, sorting cost, file size, real-time budgets',
    short: 'Memory and speed',
    question: 'Your room runs smoothly on a laptop. Will it run on the phone your customer holds?',
    chips: ['bytes per splat', 'training memory', 'sorting', 'overdraw', 'splat budget'],
    buildsOn: ['/course/10-drawing-millions', '/course/11-training-splats', '/course/13-formats-and-tools'],
    related: ['/course/12-fixing-the-weak-spots'],
    background: ['cv:/course/11-shipping-vision'],
    sections: [
      {
        title: 'Where the bytes go',
        covers: ['Memory is count times bytes per splat', 'The same million splats as PLY, compressed PLY and .splat', 'Published splat counts per scene'],
      },
      {
        title: 'Training memory is not file size',
        covers: ['A floor of four numbers per parameter: value, gradient, two Adam moments', 'Measured training memory sits well above the floor'],
      },
      {
        title: 'The frame budget: sort, then fill',
        covers: [
          'Sorting grows with splat count, blending with screen area covered',
          'What the sorting shortcuts of lesson 10 buy, and where fill rate becomes the limit',
        ],
      },
      {
        title: 'Making it fit',
        covers: [
          'Device budgets from vendor guidance, not benchmarks',
          'Levers in order: prune floaters, cap the count, lower SH degree, compress, lower resolution, levels of detail',
        ],
      },
    ],
    figures: [
      { title: 'Memory stack for a million splats', about: 'File, training floor, measured peak.' },
      { title: 'Quality against count', about: 'Three published measured points with diminishing returns.' },
    ],
    widgets: [
      { title: 'Will it fit?', about: 'Count, SH degree, format and device: download, viewer memory and training floor.' },
      { title: 'Overdraw meter', about: 'Splat size and screen size change how many blends each pixel costs.' },
    ],
    code: [
      { title: 'Size and training-memory arithmetic' },
      { title: 'Counting sort against a general sort' },
      { title: 'One floater breaks the depth keys (bug cell)' },
      { title: 'Offline: measure frame rate and memory on a real device (not run in the page)' },
    ],
    inTheWild: [{ title: 'Important splats first', about: 'A web viewer orders the file so a half download already looks like the room.' }],
    checks: [
      'How big is a 3 million splat PLY, and what is the floor on training memory?',
      'Frame rate drops when you walk up to the sofa with the same splat count. Which cost is it, and which lever?',
      'The phone allows about 1 million splats and your room has 1.6 million. What are your first two fixes?',
    ],
  },
  l15: {
    title: 'Is it any good? PSNR, SSIM, LPIPS, Chamfer, F-score and failure modes',
    short: 'Is it any good?',
    question: 'Your splat scores well, yet a blob floats over the sofa when you step aside. How can both be true?',
    chips: ['held-out views', 'PSNR', 'SSIM', 'LPIPS', 'Chamfer', 'F-score', 'artifacts'],
    buildsOn: ['/course/06-building-a-surface', '/course/11-training-splats'],
    related: ['/course/04-filming-and-picking-frames', '/course/12-fixing-the-weak-spots', '/course/14-memory-and-speed'],
    background: ['cv:/course/08-2-neural-3d'],
    sections: [
      { title: 'Hold out views, then compare', covers: ['The every-8th split of lesson 04, sorted by name, and what it cannot see', 'PSNR in words and on a hand example'] },
      {
        title: 'When pixels disagree with eyes',
        covers: ['SSIM, used in the loss in lesson 11, now as a score', 'LPIPS compares network features', 'Do not compare LPIPS across codebases'],
      },
      {
        title: 'Geometry is a different question',
        covers: ['Chamfer has more than one definition, with different units', 'F-score needs its distance threshold and units', 'What each metric cannot see'],
      },
      {
        title: 'What goes wrong and what to try',
        covers: ['Floaters, needles, aliasing, popping, see-through surfaces: look, cause, fix', 'Test frames between training frames miss problems off the capture path'],
      },
    ],
    figures: [
      { title: 'Where you look is what you grade', about: 'Training, test and wandering viewpoints on the floor plan.' },
      { title: 'Artifact gallery', about: 'Toy renderings of each failure.' },
    ],
    widgets: [
      { title: 'Pick the better image', about: 'Choose by eye first, then see PSNR and SSIM disagree.' },
      { title: 'Two point sets', about: 'Drag one outlier and the threshold; Chamfer and F-score react very differently.' },
    ],
    code: [
      { title: 'The held-out split, and blur against a one-pixel shift' },
      { title: 'SSIM with a hand-built window' },
      { title: 'Chamfer and F-score with one outlier' },
      { title: 'uint8 subtraction ruins PSNR (bug cell)' },
      { title: 'Offline: LPIPS and full evaluation runs (not run in the page)' },
    ],
    inTheWild: [{ title: 'One split, copied widely', about: 'The every-8th split is shared by common splat code, and their LPIPS numbers still differ.' }],
    checks: [
      'Two tools report LPIPS 0.18 and 0.21 on your room. Which is better?',
      '999 points are 1 cm off and one is 5 m off. What happens to mean distance and to F-score at 5 cm?',
      'You will place furniture in this room. Which measurement matters more than PSNR?',
    ],
  },
} satisfies Record<string, Skeleton>
