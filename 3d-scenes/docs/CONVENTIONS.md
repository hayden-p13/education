# Conventions

Every page, widget and code block in this course uses these. It overrides the outline. A page that needs something else says so and shows the conversion.

It extends `cv-course/docs/CONVENTIONS.md`: image coordinates, the OpenCV camera frame, intrinsics `K`, distortion, depth as `Z` along the optical axis, and units are the same. The differences are listed at the end.

## Frames
- **World frame:** right-handed, **y up**, the floor at `y = 0` once levelled. This matches glTF and three.js. Structure from motion has no up direction, so a raw reconstruction is levelled before anything is placed (lesson 03).
- **Camera frame:** OpenCV. `x` right, `y` down, `z` forward. Points in front have `Z > 0`.
- **Pose:** world-to-camera, `X_c = R_c X + t_c`. The camera centre is `C = −R_cᵀ t_c`. `t_c` is not the camera position. Name arrays `w2c` and `c2w` (4×4), never `pose`.
- **OpenGL camera** (y up, looks along −z): `c2w_gl = c2w_cv @ diag(1, −1, −1, 1)`. This changes the camera frame only, not the world.
- **Other tools** (`nerfstudio` is z up; splat PLY files carry no frame at all): name source and target next to every conversion.
- **Handedness:** `det = +1` is a rotation. `det = −1` is a mirror and has no quaternion.

## Units and scale
- Metres in the world, pixels in images, radians in code, degrees in prose.
- A reconstruction from video is in **scene units** until scaled. `κ` = metres per scene unit = known length / measured length.
- Applying `κ`: multiply points, camera centres (`t_c`), splat centres and splat sizes `s`; add `ln κ` to stored log sizes. `K`, images, rotations and opacities do not change.
- A metric network's output is an estimate. Check one known length.

## Pixels and rays
- Pixel `p = (u, v)`, integer coordinates at pixel centres, `img[v, u]`.
- Projection `u = f_x X/Z + c_x`, `v = f_y Y/Z + c_y`, written `p = π(K X_c)`.
- Ray: `r(τ) = C + τ d`, with `d` a unit direction. `τ` is distance along the ray, which is not depth `Z`.

## Rotations and quaternions
- Rotation matrices act on column vectors. Their columns are the rotated axes.
- Quaternions are Hamilton, order **`(w, x, y, z)`**, normalised before use. glTF and three.js use `(x, y, z, w)`: reorder at the boundary and say so.

## Splats
Splat `i` of `N`. Drop the index when one splat is meant.

| Symbol | Meaning | Stored in the 3DGS PLY | Activated |
|---|---|---|---|
| `μ` | centre, world, 3-vector | `x y z` | same |
| `s` | standard deviations along the splat's own axes, 3-vector | `ℓ = ln s` (`scale_0..2`) | `s = exp(ℓ)` |
| `R` | splat rotation, from `q` | `q` (`rot_0..3`, `wxyz`, not normalised) | `R(q / ‖q‖)` |
| `α̂` | the splat's opacity, its peak alpha | `o`, a logit (`opacity`) | `α̂ = sigmoid(o)` |
| `c` | colour | SH coefficients `f_dc_*`, `f_rest_*` | evaluated for a view direction |

- **Covariance:** `Σ = R S Sᵀ Rᵀ = R diag(s²) Rᵀ`, with `S = diag(s)`. `s` is a standard deviation, not a variance.
- **Gaussian:** `G(x) = exp(−½ (x − μ)ᵀ Σ⁻¹ (x − μ))`. Peak 1, not a probability density.
- **Screen:** `Σ' = J R_c Σ R_cᵀ Jᵀ` (2×2, pixels²), with `J` the 2×3 Jacobian of the projection at the centre. The 3DGS paper writes `W` for our `R_c`. The reference rasteriser adds 0.3 to both diagonal terms.
- **Spherical harmonics:** degree `d` has `(d + 1)²` coefficients per channel. Base colour `rgb = 0.5 + C0 · f_dc`, `C0 = 0.28209479177387814`. PLY `f_rest` is channel-major.

## Compositing
- At pixel `p`: `α_i(p) = α̂_i · exp(−½ Δᵀ Σ'_i⁻¹ Δ)`, `Δ = p − π_i` (projected centre). Cut off at 3 standard deviations.
- Front to back: `T_i = Π_{j<i} (1 − α_j)`, `w_i = α_i T_i`, `C = Σ_i w_i c_i`. Index 1 is nearest.
- Along a NeRF ray: `α_i = 1 − exp(−σ_i δ_i)`, `σ` density per metre, `δ` segment length. Same `T_i` and `w_i`.

## Array shapes
| Thing | Shape | Note |
|---|---|---|
| Points | `(N, 3)` | rows; in code `Xc = X @ R_c.T + t_c` |
| Image | `(H, W, 3)` | RGB, `float32` in [0, 1] unless said |
| Depth map | `(H, W)` | `Z`, metres or scene units, say which |
| Splat centres, sizes | `(N, 3)` | |
| Quaternions | `(N, 4)` | `wxyz` |
| Opacity | `(N,)` | |
| SH coefficients | `(N, (d+1)², 3)` | |
| Voxel grid | `(Nx, Ny, Nz)` | state the origin and voxel size |

## Other symbols
- TSDF: fused distance `D`, weight `W`, truncation `μ_t` (the subscript keeps it apart from a splat centre). Positive in front of the surface.
- Signed distance field: `f(x)`, positive outside.
- Plane: `nᵀX + d = 0`, `‖n‖ = 1`.
- Training loss mix: `λ`. Noise in MCMC: `ε`.
- `H`, `W` are image height and width. A bare `W` is a TSDF weight only in lesson 06.

## Colours for symbols
| Hue | Token | Means |
|---|---|---|
| a, teal | `--sym-a` | where: a 3D point, `μ`, depth |
| b, pink | `--sym-b` | shape: `Σ`, `s`, `R` |
| c, green | `--sym-c` | colour `c` |
| d, violet | `--sym-d` | how solid: `σ`, `α̂`, `α_i` |
| e, amber | `--sym-e` | what reaches the camera: `T_i`, `w_i` |

Cameras and images stay neutral.

## Differences from the CV course
| Topic | CV course | Here | Why |
|---|---|---|---|
| Camera rotation and translation | `R`, `t` | `R_c`, `t_c` | `R` is the splat rotation |
| Skew and scale letters | `s` is skew | `s` is splat size; skew is not used | skew is 0 everywhere |
| World up | not fixed | y up | placement needs one answer |
| Rays | `r(t) = o + t d` (lesson 08.2) | `r(τ) = C + τ d` | `o` is the opacity logit, `t_c` the translation |
| Tool pixel centres | OpenCV integer centres | same; **COLMAP** puts the top-left centre at `(0.5, 0.5)` | convert when reading COLMAP files |
| OpenGL camera-to-world | in the advanced lesson 08A | core, lesson 03 | every viewer needs it |
