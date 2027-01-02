# Research notes for Part 5 (lessons 13 to 15)

Checked 2027-01-02. Confidence: **H** = read the reference code or spec; **M** = official docs page or summarised paper HTML; **L** = secondary or inferred. "Read" names what was actually opened. Source keys are listed at the end. Nothing here was run: no tool was installed and no file was produced or parsed.

## 0. Surprises the course must get right

1. **The 3DGS PLY stores pre-activation values**: scale is `ln(s)`, opacity is a logit, the quaternion is `w,x,y,z` and not necessarily normalised. glTF stores the activated values (linear scale, opacity in 0..1, unit quaternion `x,y,z,w`). [INRIA-gm, KHR]
2. **`f_rest_*` is channel-major**: all 15 red, then 15 green, then 15 blue. SPZ and glTF group by coefficient (rgb together). [INRIA-gm, SPZ, KHR]
3. **Property set and order differ between writers**, so parse the header by name. INRIA: `xyz, normals, f_dc, f_rest, opacity, scale, rot` (62 floats, 248 B). gsplat: same, no normals (59 floats, 236 B). Brush: `xyz, scale, opacity, rot, f_dc, f_rest`, no normals. [INRIA-gm, GS-exp, BR-exp]
4. **A PLY says nothing about axes or units.** The frame is whatever the trainer used. nerfstudio exports in its re-oriented, re-centred, re-scaled frame (undo with `dataparser_transforms.json`); gsplat's `simple_trainer.py` has `normalize_world_space=True` by default. Metric scale is lost twice (SfM, then normalisation). [NS-exp, NS-dp, GS-tr]
5. **The original code's LPIPS is not standard LPIPS.** `metrics.py` passes [0,1] images into a network whose input constants assume [-1,1]. gsplat's eval page says its LPIPS is computed differently from the original paper's. Never compare LPIPS across codebases. [INRIA-metrics, INRIA-lpips, LPIPS, GS-eval]
6. **Chamfer distance has no single definition**: sum of squared (Fan et al.) against mean of unsquared, averaged over two directions (Occupancy Networks "Chamfer-L1"). Numbers differ in units (m² against m). [PSG, OccNet]
7. **Mac**: original 3DGS, gsplat training and COLMAP dense MVS need CUDA. COLMAP sparse, Brush (trains on Metal), SuperSplat, splat-transform, Open3D rendering and web viewers run without it. [tool table]
8. **Rasterization is no longer "CUDA or nothing" to view, and glTF now has splats**: `KHR_gaussian_splatting` is ratified; Blender 5.3 imports it (import only). [KHR, BL-gltf]
9. **GLOMAP is no longer a separate tool.** Merged into COLMAP 4.0.0 (2026-03-14) as the global mapper; the repo is archived. [COL-chg, GLOMAP]
10. **Opacity above 1 exists** in PlayCanvas SOG v3 and `opacity_linear` PLYs (up to 1.5625). The "α in [0,1]" rule is not universal. [SOG, ST]

## 1. Formats

### 1.1 The original 3DGS PLY (H; read `gaussian_model.py`, `sh_utils.py`, `general_utils.py`) [INRIA-gm]

One `vertex` element, all `float32`, binary (written by `plyfile`, native byte order). SH degree 3.

| # | Properties | Count | Stored value | Use as |
|---|---|---|---|---|
| 1 | `x y z` | 3 | centre μ | as is |
| 2 | `nx ny nz` | 3 | always zero | ignore |
| 3 | `f_dc_0..2` | 3 | SH degree-0 coefficient, R G B | `rgb = 0.5 + C0*f_dc`, `C0 = 0.28209479177387814`; inverse `(rgb-0.5)/C0` |
| 4 | `f_rest_0..44` | 45 | SH degrees 1..3: 0..14 red, 15..29 green, 30..44 blue; within a channel ordered (l,m) = (1,-1),(1,0),(1,1),(2,-2)… | evaluate with signs of `eval_sh` (Condon–Shortley) |
| 5 | `opacity` | 1 | logit | `α = sigmoid(o)` |
| 6 | `scale_0..2` | 3 | natural log of std-dev | `s = exp(v)` |
| 7 | `rot_0..3` | 4 | quaternion w,x,y,z, unnormalised | normalise, then build R |

Σ = R diag(s²) Rᵀ (code: `L = R·diag(s)`, `Σ = L Lᵀ`).

**Bytes per splat**
- SH coefficients per channel at degree d: (d+1)² = 16 at d=3. Three channels: 48 = 3 DC + 45 rest.
- Without normals: 3 position + 48 SH + 1 opacity + 3 scale + 4 rotation = **59 floats × 4 = 236 B**. SH is 192 B (81%).
- INRIA file adds 3 normals: 62 floats = **248 B**.
- Degree 0: 14 floats = 56 B.
- 1 M splats: 248 MB (INRIA), 236 MB (no normals).

### 1.2 `.splat` (antimatter15) (H; read `convert.py`, `main.js`) [SPLAT]

32 B per splat, no header: position 3×f32 (12) · scale 3×f32 **linear** (12) · RGBA 4×u8 (`0.5+C0*f_dc`, sigmoid opacity) (4) · quaternion 4×u8, w,x,y,z, as `q*128+128` clipped (4).
No higher SH (no view dependence). The converter sorts by −(volume × opacity) so a partial download shows the important splats first. 1 M = 32 MB. Readable with `np.frombuffer` (good exercise).

### 1.3 SPZ (Niantic), MIT (H; read README, `load-spz.cc`) [SPZ]

- Release v3.0.0 (2026-05-05); file format **version 4**: 32-byte header `NGSP`, table of contents, one ZSTD stream per attribute. Versions 1–3 were one gzip stream (read-only now).
- Per splat before entropy coding: position 3×24-bit fixed point (9 B; 12 fractional bits by default, about 0.25 mm if units are metres) · alpha 1 · colour 3 · scale 3 (8-bit log) · rotation 4 (smallest-three, 10 bits each + 2-bit index) · SH 45 at degree 3 = **65 B** (20 B at degree 0).
- SH quantised to 5 bits (degree 1) and 4 bits (higher) by default, assuming range [-1,1]. Supports degree 0–4.
- Stored frame: **RUB** (OpenGL, three.js) by default; the API asks for `from`/`to` frames; `UNSPECIFIED` means no conversion.
- README claim: about 10× smaller than PLY with minimal visual difference.

### 1.4 Compressed PLY (PlayCanvas / SuperSplat) (H; read `write-compressed-ply.ts`, `compressed-chunk.ts`) [ST-cply]

- Still a legal PLY. Splats are Morton-sorted and grouped in chunks of 256.
- `element chunk`: 18 floats (min/max of position, log scale, colour).
- `element vertex`: 4×uint32 = position 11-10-11 bits, rotation 2+10+10+10 (smallest three), scale 11-10-11, RGBA 8-8-8-8.
- Optional `element sh`: uchar per coefficient (range about [-4,4]).
- Size: 16 B + 72/256 B chunk overhead ≈ **16.3 B** at degree 0; **61.3 B** at degree 3 (computed).
- The code comment calls it a legacy output; new work should prefer SOG.

### 1.5 SOG (PlayCanvas) (M; read the spec page through a fetch summary) [SOG]

- **Version 3**: `meta.json` + lossless WebP images (`means_l/u`, `scales`, `quats`, `sh0`, optional `shN_centroids/labels`), as a folder or one ZIP `.sog`.
- Position: 16 bits per axis in a symmetric-log range. Scale and DC colour: 256-entry codebooks. Rotation: 24-bit exponential map. Opacity: `(byte/204)²`, may exceed 1. Higher SH: shared palette + per-splat label (vector quantisation).
- Stated size: typically 15–20× smaller than the equivalent PLY. Lossy.
- Same frame as 3DGS PLY. There is also Streamed SOG (multi-LOD chunks).
- v2 differs (26-bit smallest-three rotation, opacity ≤1); v3 is recent, so older viewers may need `--sog-version 2`.

**SplatTransform** (MIT, v3.13.1, 2026-12-02): reads PLY, compressed PLY, SOG, SPZ (2–4), `.splat`, `.ksplat`, LCC, GLB; writes PLY, compressed PLY, SOG, SPZ, GLB, HTML viewer, voxel, WebP render. Does **not** write `.splat` or `.ksplat`. Node/npm; WebGPU backends vulkan, d3d12, metal. (H; README) [ST]

### 1.6 glTF: `KHR_gaussian_splatting` (H; read the spec README) [KHR]

- Status line in the spec: **"Complete, Ratified by the Khronos Group"**. Added to the repo 2026-01-27; editorial changes up to 2026-10-13. Exact ratification date: unverified.
- A `POINTS` primitive with attributes `POSITION`, `KHR_gaussian_splatting:ROTATION` (xyzw, unit), `:SCALE` (**linear**), `:OPACITY` (**linear** 0..1), `:SH_DEGREE_l_COEF_n` (vec3 rgb; degree 0 required, float32 SH).
- Extension properties: `kernel` ("ellipse", 3σ cut-off), `colorSpace` (`srgb_rec709_display` or `lin_rec709_display`), `projection` ("perspective"), `sortingMethod` ("cameraDistance": by distance to the camera, not view-space depth as in INRIA).
- Falls back to a point cloud (`COLOR_0`) in unaware viewers. Unlit: scene lights do not affect splats.
- The base extension defines no compression. `…_compression_spz_2` (PR 2531), `_lgsc`, `_EGSC` are **open** PRs (not ratified).

### 1.7 Classic geometry files

| Format | Facts | Conf. / read |
|---|---|---|
| `.ply` | Container: a header declares elements and typed properties, ascii or binary. A cloud, a mesh and a splat scene are all "a PLY". | H (writer code) |
| `.pcd` (PCL) | Text header in fixed order `VERSION FIELDS SIZE TYPE COUNT WIDTH HEIGHT VIEWPOINT POINTS DATA`; data `ascii`, `binary`, `binary_compressed`. `VIEWPOINT` = translation + quaternion (wxyz), default `0 0 0 1 0 0 0`. `HEIGHT>1` = image-like organised cloud. | H (PCL tutorial) [PCD] |
| `.obj` | ASCII. `v`, `vt`, `vn`, `f v/vt/vn`; indices start at 1, negative = relative; counter-clockwise faces point at the viewer; materials in a separate `.mtl`; right-handed; no units or up axis declared. | H for indices, winding, handedness (format description); "no units/up" M [OBJ] |
| `.glb` | Binary glTF 2.0: 8-byte header (magic `0x46546C67`, version 2), 4-byte total length, then a `JSON` chunk and a `BIN` chunk; little-endian; chunk lengths multiple of 4. | H (spec source) [GLTF] |

### 1.8 COLMAP sparse model (H; read `format.rst`, `cameras.rst`) [COL-fmt]

Folder `sparse/0/` with `.bin` (default, preferred) or `.txt`:

| File | Row |
|---|---|
| `cameras` | `CAMERA_ID MODEL WIDTH HEIGHT PARAMS[]` (SIMPLE_PINHOLE f,cx,cy; PINHOLE fx,fy,cx,cy; SIMPLE_RADIAL f,cx,cy,k) |
| `images` | two lines: `IMAGE_ID QW QX QY QZ TX TY TZ CAMERA_ID NAME`, then `(X Y POINT3D_ID)*`, −1 = no point |
| `points3D` | `POINT3D_ID X Y Z R G B ERROR (IMAGE_ID POINT2D_IDX)*` (error in pixels) |
| `rigs`, `frames` | newer rig support; may be missing in old models |

- Pose is **world-to-camera**, Hamilton quaternion **wxyz**; camera centre = `-Rᵀt`.
- IDs are not contiguous. Top-left pixel centre is (0.5, 0.5).
- Dense output: `stereo/depth_maps/*.bin` (`w&h&c&` + float32), `fused.ply`, `meshed-poisson.ply`.

### 1.9 Nerfstudio `transforms.json` (H; read `data_conventions.md`, `colmap_utils.py`, dataparser) [NS-conv]

- Top level (or per frame): `camera_model` (`OPENCV`, `OPENCV_FISHEYE`), `fl_x fl_y cx cy w h`, `k1 k2 k3 k4 p1 p2`; `frames[]` with `file_path`, `transform_matrix` (4×4 **camera-to-world**, OpenGL axes), optional `depth_file_path` (millimetres by default), `mask_path`.
- Converting from COLMAP: invert w2c, negate the camera Y and Z columns, then (unless keeping the original world) swap world rows 2 and 3 and negate the new Z. The file records this as `applied_transform`; use the stored matrix rather than assuming one (the dataparser has an older fallback with a different matrix).
- At train time the dataparser also re-orients (`orientation_method="up"`), centres (`center_method="poses"`) and rescales poses (`auto_scale_poses=True`).

## 2. Coordinate conventions

| Tool | Hand | World up | Camera axes (right, up/down, look) | Pose stored as | Conf. / source |
|---|---|---|---|---|---|
| COLMAP | right | **none defined** (arbitrary, from SfM) | +X right, +Y down, looks +Z | world-to-camera | H [COL-fmt] |
| OpenCV | right | none defined | +X right, +Y down, +Z forward | `[R|t]` world-to-camera | H (calib3d header states w2c); axis directions M |
| OpenGL | right (eye space) | +Y by convention | +X right, +Y up, looks **−Z** | view matrix = world-to-eye | M [GL-faq] |
| Nerfstudio | right | **+Z** | OpenGL: looks −Z | camera-to-world | H [NS-conv] |
| Blender | right | **+Z** | camera looks local −Z, +Y up | object matrix is camera-to-world | M (nerfstudio docs say "OpenGL/Blender"; glTF exporter has a "+Y Up" option) [NS-conv, BL-gltf] |
| glTF | right | **+Y** | asset front faces **+Z**, its left is +X; glTF cameras look −Z | node transforms (local-to-parent) | H for first two [GLTF]; camera −Z M |
| three.js | right | **+Y** (`DEFAULT_UP`) | camera looks local **−Z** | object `matrixWorld` is camera-to-world | H [THREE] |
| Unity | **left** | **+Y** | +X right, +Z forward | transform (local-to-parent) | M [UNITY] |
| Unreal | **left** | **+Z** | +X forward; (+Y right) | actor transform | M for hand/Z/X [UE]; +Y right L |
| 3DGS PLY | right | **not in the file**; COLMAP-derived scenes are usually about Y-down (SPZ calls PLY "RDF") | training cameras are COLMAP/OpenCV | n/a | M [SPZ, SOG] |

Gotchas:
- OpenCV camera ↔ OpenGL camera: flip Y and Z, i.e. `c2w_gl = c2w_cv @ diag(1,-1,-1,1)`. This changes the camera frame only, not the world.
- PLY → +Y-up: SOG spec says rotate 180° about **Z** `(−x,−y,z)`; PLY "RDF" → SPZ "RUB" is 180° about **X** `(x,−y,−z)`. Both fix up; they differ by a 180° yaw. The SplatTransform code defines its PLY frame with the Z version.
- Moving to a left-handed engine needs a mirror (determinant −1), which cannot be written as a quaternion rotation. Rotating a scene also requires rotating the SH coefficients (Wigner-D). [KHR, SPZ]
- Quaternion order: wxyz in COLMAP, 3DGS PLY, `.splat`, SOG; xyzw in glTF (and three.js).

## 3. Tools

Versions checked 2027-01-02 via GitHub releases, PyPI, npm.

| Tool | Does | Licence | Apple silicon, no CUDA? | Version (date) | Conf. / read |
|---|---|---|---|---|---|
| COLMAP | SfM (incremental, global) + MVS + meshing; GUI, CLI, `pycolmap` | BSD-3 (new BSD) | **Yes for sparse** (release asset `colmap-arm64-macos.zip`, brew, pycolmap arm64 wheels). **No dense MVS** (CUDA; HIP/ROCm build for AMD) | 4.2.1 (2026-09-29) | H README, FAQ, assets |
| GLOMAP | global SfM; now `global_mapper` in COLMAP | BSD-3 | as COLMAP | 1.2.0 (2025-10-31), **archived** | H |
| INRIA 3DGS | reference trainer + SIBR viewer | **Inria: non-commercial research and evaluation only**; commercial use needs consent | **No** (CUDA; 24 GB VRAM for paper quality) | no releases; last push 2025-10 | H LICENSE, README |
| gsplat | CUDA rasterisation library + example trainer, MCMC | Apache-2.0 | **No** (CUDA) | PyPI 1.5.3 (2025-07-04); README lists unreleased 1.6.0 changes | H README; "no Mac" from CUDA wording |
| nerfstudio | framework; `splatfacto` on gsplat; `ns-process-data`, `ns-export` | Apache-2.0 | **Not for splat training** (gsplat CUDA); install docs target Linux/Windows + NVIDIA | 1.1.5 (2024-11-11); last push 2025-07 (slow) | H |
| Brush | train + view splats; COLMAP or nerfstudio input; native, Android, browser | Apache-2.0 | **Yes** (WebGPU/Metal; `aarch64-apple-darwin` binary). Web: README says Chrome/Edge only, may be stale | release v0.3.0 (2025-09-14); main is 1.0.0 | H README, assets |
| SuperSplat | browser editor: inspect, crop, clean, publish | MIT | **Yes** (browser) | v3.10.2 (2026-12-04) | H |
| splat-transform | CLI/library converter | MIT | **Yes** (Node, Metal backend) | 3.13.1 | H |
| viser | Python server + web client for 3D visualisation, GUI, gizmos | Apache-2.0 (repo LICENSE; PyPI metadata says MIT) | **Yes** (pure Python wheel). Its splat display is a viewer, not a trainer | 1.1.1 (2026-09-15) | H README; Mac inferred (M) |
| Open3D | point cloud/mesh processing, TSDF, Poisson; **0.20 renders splats** (PLY, SPLAT, SPZ), Metal on macOS | MIT | **Yes** (arm64-only macOS wheels) | 0.20.0 (2026-09-16) | H release notes |
| Spark | three.js splat renderer (PLY, compressed, SPZ, SPLAT, KSPLAT, SOG), mixes with meshes; by World Labs | MIT | **Yes** (WebGL2) | 2.5.0 (2026-12-25) | H README |
| GaussianSplats3D | older three.js viewer, `.ksplat` | MIT | yes | 0.4.7; **author says no longer actively developed**, points to Spark | H |
| antimatter15/splat | minimal WebGL viewer | MIT | yes | no releases | H |
| PlayCanvas engine | web engine with splat rendering, LOD streaming | MIT | yes | 2.25.0 (2026-12-17) | M |

Also: the Inria rasteriser and code built on it inherit the non-commercial terms; gsplat is a separate Apache-2.0 reimplementation (good "choose a tool" point).

## 4. Cost

### 4.1 Published numbers

| What | Number | Hardware | Source (conf.) |
|---|---|---|---|
| 3DGS-30K, Mip-NeRF360 | 41 m 33 s train, 134 FPS, 734 MB model | RTX A6000 | [PAPER] Table 1 (M) |
| same, Tanks&Temples / Deep Blending | 26 m 54 s, 154 FPS, 411 MB / 36 m 2 s, 137 FPS, 676 MB | A6000 | [PAPER] (M) |
| Training peak memory | can exceed 20 GB on large scenes (unoptimised prototype); rasteriser adds 30–500 MB at render time | A6000 | [PAPER] (M) |
| Mip-NeRF360 7 scenes, 30K | inria 9.0 GB / 37 m; gsplat 5.7 GB / 36 m; 4 GPUs 2.0 GB each / 11 m | TITAN RTX | [GS-eval] (H) |
| gsplat MCMC, capped count | 1 M: 1.98 GB, PSNR 29.18; 2 M: 3.43 GB, 29.53; 3 M: 4.99 GB, 29.65 | A100 | [GS-eval] (H) |
| Splats per scene (Mip-NeRF360, 30K) | 1.2 M (bonsai, counter) to 6.3 M (bicycle); room 1.6 M | TITAN RTX | [GS-eval] (H) |
| splatfacto / splatfacto-big VRAM | about 6 GB / 12 GB | n/a | nerfstudio splat docs (H) |
| Web budgets (Spark) | Quest 3 ≤1 M; Android 1–2 M; iPhone 1–3 M; desktop 1–5 M (10–20+ M on some) | devices as named | [SPARK-perf] (M) |
| Web budgets (PlayCanvas) | about 1 M mobile, 3 M+ desktop; default `splatBudget` 1 M | n/a | [PC-perf] (M) |

"Real time" in the paper: ≥30 FPS at 1080p.

### 4.2 Arithmetic the lesson can do (computed, not measured)

| N splats | PLY (236 B) | `.splat` (32 B) | compressed PLY deg 3 (61 B) | Training: params + grads + 2 Adam moments (4×236 B) |
|---|---|---|---|---|
| 1 M | 236 MB | 32 MB | 61 MB | 0.94 GB |
| 3 M | 708 MB | 96 MB | 184 MB | 2.8 GB |
| 6 M | 1.42 GB | 192 MB | 368 MB | 5.7 GB |

Measured training memory is higher (densification, images, per-tile buffers). Compare with gsplat's measured 1.98 GB at 1 M.

### 4.3 Sorting

- INRIA: screen in 16×16 tiles; **one GPU radix sort per frame** on a key of tile ID (upper bits) + depth (lower 32 bits). Per-pixel order is therefore approximate; popping is a listed limitation. [PAPER] (M)
- antimatter15: sorts on the CPU in a worker (integer depth, counting sort) and **skips re-sorting when the view direction barely changes** (`|dot−1|<0.01`). [SPLAT] (H)
- GaussianSplats3D: WASM SIMD sort, culls with an octree first. [GS3D] (H)
- PlayCanvas: every splat sorted by depth each frame; **fill rate (overdraw + blending) is the main GPU bottleneck**. [PC-perf] (M)
- Spark: says per-splat transform for sorting and rendering becomes a bottleneck around 1 M on some systems. [SPARK-perf] (M)
- Radix and counting sort are O(N); cost grows linearly with splat count, overdraw grows with screen size and splat size.

## 5. Evaluation

### 5.1 Definitions

| Metric | Definition | Source (conf.) |
|---|---|---|
| PSNR | `10·log10(MAX²/MSE)`, MSE over all pixels and channels; INRIA: `20·log10(1/√MSE)` with images in [0,1], per image, then averaged. Higher better, dB. | [INRIA-img, metrics] (H) |
| SSIM | per window `(2μxμy+C1)(2σxy+C2) / ((μx²+μy²+C1)(σx²+σy²+C2))`, mean over windows. INRIA: 11×11 Gaussian σ=1.5, C1=0.01², C2=0.03² (range 1), per RGB channel, zero padding. Higher better, max 1. | [INRIA-loss] (H) |
| LPIPS | `d = Σ_l 1/(H_l W_l) Σ_hw ‖w_l ⊙ (ŷ_l − ŷ0_l)‖²`, ŷ = channel-unit-normalised deep features. Lower better. Inputs should be in **[-1,1]**; INRIA uses VGG; the library default elsewhere is often AlexNet. torchmetrics: `normalize=True` accepts [0,1]. | [LPIPS-paper (M), LPIPS repo (H)] |
| Chamfer, squared | `Σ_{x∈S1} min_{y∈S2}‖x−y‖² + Σ_{y∈S2} min_{x∈S1}‖x−y‖²` (Fan et al.; many codebases use means) | [PSG] (M) |
| Chamfer-L1 | `½(accuracy + completeness)`; accuracy = mean unsquared distance predicted→GT, completeness = GT→predicted; 100k surface samples | [OccNet] (M) |
| F-score at d | P = % of predicted points within d of GT; R = % of GT points within d of predicted; `F = 2PR/(P+R)`. Always report d and units. | [FSCORE, T&T] (M) |
| Normal consistency | mean `|n·n_NN|` over nearest-neighbour pairs; OccNet words it from one mesh to the other, implementations average both directions | [OccNet] (M) |

3DGS training loss is `(1−λ)L1 + λ(1−SSIM)`, λ=0.2 (from the paper; not re-read: see unverified).

### 5.2 Held-out views (H; `dataset_readers.py`, `full_eval.py`, gsplat `colmap.py`)

- Sort images by name; **every 8th (index % 8 == 0) is test**, the rest train (`llffhold=8`, `test_every=8`). From Mip-NeRF360.
- INRIA `full_eval.py`: outdoor scenes on `images_4` (1/4 resolution), indoor on `images_2`. Without `-r`, images wider than 1600 px are downscaled.
- The split is only used with `--eval`. Training without it means no held-out views.
- gsplat re-saves downscaled JPEGs as PNG; downscaling method changes the numbers (code H; effect size unverified).

### 5.3 What each misses

| Metric | Blind spot |
|---|---|
| PSNR | rewards blur over slightly shifted sharp detail; sensitive to exposure and colour shifts; one number hides a local defect |
| SSIM | local window statistics; weak on colour shifts and semantic errors |
| LPIPS | depends on backbone, input range, implementation; learned on small patches; no geometry |
| All view metrics | say nothing about geometry; every-8th test frames sit between training frames, so **floaters off the capture path are not measured** (Nerfbusters: separate train and test trajectories) [NB] |
| Chamfer | dominated by outliers [FSCORE]; says nothing about topology or appearance |
| F-score | saturates or ignores how wrong beyond d; depends on d and sampling density |
| Normal consistency | absolute value ignores flipped normals; ignores position error |

The blind spots for PSNR, SSIM, LPIPS, F-score and normal consistency are general reasoning from the definitions (M), not quotes.

### 5.4 Artifacts

| Artifact | Looks like | Cause | Fixes to name | Source (conf.) |
|---|---|---|---|---|
| Floaters | semi-transparent blobs in mid-air | under-constrained regions, casual capture; also wrong poses, moving objects (last two L) | better coverage, opacity pruning, masks, MCMC, cleanup in SuperSplat | [NB] (M) |
| Needles / spikes | long thin splats visible from new angles | anisotropy unconstrained where views do not pin an axis | scale regulariser (`use_scale_regularization`) | nerfstudio splat docs (H), [PAPER] (M) |
| Aliasing on zoom | erosion or dilation when distance or focal length changes | no 3D frequency constraint + 2D dilation filter | Mip-Splatting | [MIP] (H abstract) |
| Popping | colour jumps while rotating | centre-depth sorting per tile, guard-band culling | per-pixel-correct methods | [PAPER] (M) |
| Background leakage | see-through walls; background colour bleeding into objects | low accumulated opacity on textureless or unobserved surfaces | random background, more views, masks | **L**, see unverified |

## 6. Demos without a GPU

The course format runs Python in the page through **Pyodide with NumPy only** (no torch, cv2, scipy, PIL) [`linear-algebra/docs/CONTENT_GUIDE.md`]. None of these were written or run.

| Idea | Snippet | Notes |
|---|---|---|
| PLY schema | build a 3-splat binary PLY in a `bytes` buffer, parse header by name, `np.frombuffer` | no `plyfile` |
| Activations | `exp`, `sigmoid`, normalise quat, `0.5+C0*f_dc`; bug cell: use raw values (negative sizes, transparent scene) | |
| SH layout | reshape 45 as (3,15) vs (15,3); bug cell gives wrong view-dependent colour | |
| Bytes per splat | count with a structured dtype `.itemsize` | |
| `.splat` | pack/unpack 32 bytes; measure quantisation error | |
| Compressed PLY / SOG | min/max-quantise one 256 chunk to 11-10-11; smallest-three quaternion; tiny k-means for SH palette | pure NumPy |
| glTF export | activate + reorder quat wxyz→xyzw; bug cell | build GLB header with `struct` |
| COLMAP | parse an inline `images.txt`, centre `-Rᵀt`; bug: using `t` as position | |
| transforms.json | w2c→c2w, flip Y/Z; draw camera frusta; bug: cameras look backwards | |
| Handedness | apply a mirror, show `det=-1` | |
| Memory | arithmetic table of 4.2 | |
| Sorting | 16-bit counting sort vs `np.argsort`; 2D compositing right and wrong order; sort skipped when view barely moves | do not put timings in `expect` |
| PSNR / SSIM | PSNR of blur vs 1 px shift; SSIM with a hand-built Gaussian window via `sliding_window_view` | check `sliding_window_view` in Pyodide |
| LPIPS | **cannot run** (needs pretrained net); show precomputed values or explain with a toy feature filter and label it as a toy | |
| Chamfer / F-score / normals | broadcasting distance matrix on a few hundred points; one outlier moves Chamfer a lot, F-score little; squared vs not | memory N×M |
| Held-out split | `idx % 8 == 0` on file names; bug: unsorted or `frame_10` before `frame_2` | |
| Artifacts | 2D splat toy: one thin Gaussian fits training "views" but fails a new angle | widget |
| Real viewing | embed own tiny splat set in a small canvas/WebGL widget | external viewers conflict with "no external requests" |

## 7. Unverified (resolve before publishing)

1. Exact ratification date of `KHR_gaussian_splatting` (Khronos slides disagree; only the spec status line is firm).
2. The paper's loss weights (λ=0.2), densification settings and any claim about model size reduction: not re-read here.
3. Paper Table 1 and other [PAPER], [SOG], [SPARK-perf], [PC-perf], [UE], [UNITY], [PSG], [OccNet], [FSCORE] values were read through a page summariser, not raw text; re-check exact digits.
4. Per-scene F-score thresholds in Tanks and Temples (the tutorial page does not state them).
5. Blender camera −Z and +Z world up: not read from a Blender page that states them outright.
6. Unreal +Y = right and centimetre units.
7. OpenCV camera axis directions and glTF camera −Z: standard, but the sentences were not read this time.
8. Background leakage cause and fixes: no primary source read.
9. Floaters from wrong poses, moving objects, exposure changes: plausible, no source read.
10. Brush browser support today (README note about Chrome/Edge may be old).
11. Whether any Mac path exists for gsplat or nerfstudio splatting through forks: not searched. Claim only "official packages target CUDA".
12. viser splat rendering limits, and viser on Mac (inferred from a pure-Python wheel).
13. Phone figures are vendor guidance, not benchmarks; no measured phone FPS with device and scene was found or searched in depth.
14. SOG "15–20×" and SPZ "10×" are the vendors' claims; no independent size/quality comparison was read.

## Sources

- INRIA-gm https://github.com/graphdeco-inria/gaussian-splatting/blob/main/scene/gaussian_model.py (also `utils/sh_utils.py`, `utils/general_utils.py`)
- INRIA-metrics / img / loss / lpips: same repo, `metrics.py`, `utils/image_utils.py`, `utils/loss_utils.py`, `lpipsPyTorch/modules/networks.py`, `scene/dataset_readers.py`, `full_eval.py`, `LICENSE.md`, `README.md`
- PAPER https://arxiv.org/html/2308.04079
- SPLAT https://github.com/antimatter15/splat (`convert.py`, `main.js`)
- SPZ https://github.com/nianticlabs/spz (README, `src/cc/load-spz.cc`)
- ST https://github.com/playcanvas/splat-transform (README, `src/lib/utils/math.ts`); ST-cply `src/lib/writers/write-compressed-ply.ts`, `compressed-chunk.ts`
- SOG https://developer.playcanvas.com/user-manual/gaussian-splatting/formats/sog/
- KHR https://github.com/KhronosGroup/glTF/tree/main/extensions/2.0/Khronos/KHR_gaussian_splatting ; PR https://github.com/KhronosGroup/glTF/pull/2531
- GLTF https://github.com/KhronosGroup/glTF/blob/main/specification/2.0/Specification.adoc
- PCD https://pointclouds.org/documentation/tutorials/pcd_file_format.html
- OBJ https://paulbourke.net/dataformats/obj/
- COL-fmt https://github.com/colmap/colmap/blob/main/doc/format.rst , `doc/cameras.rst`, `doc/faq.rst`, `README.md`; COL-chg `CHANGELOG.rst`
- GLOMAP https://github.com/colmap/glomap
- NS-conv https://github.com/nerfstudio-project/nerfstudio/blob/main/docs/quickstart/data_conventions.md ; NS-exp `nerfstudio/scripts/exporter.py`; NS-dp `data/dataparsers/nerfstudio_dataparser.py`, `process_data/colmap_utils.py`, `docs/nerfology/methods/splat.md`
- GS https://github.com/nerfstudio-project/gsplat ; GS-exp `gsplat/exporter.py`; GS-tr `examples/simple_trainer.py`, `examples/datasets/colmap.py`; GS-eval `docs/source/tests/eval.rst`
- BR https://github.com/ArthurBrussee/brush ; BR-exp `crates/brush-serde/src/export.rs`
- SuperSplat https://github.com/playcanvas/supersplat ; viser https://github.com/viser-project/viser ; Open3D https://github.com/isl-org/Open3D/releases/tag/v0.20.0 ; Spark https://github.com/sparkjsdev/spark ; GS3D https://github.com/mkkellogg/GaussianSplats3D
- SPARK-perf https://sparkjs.dev/docs/performance/ ; PC-perf https://developer.playcanvas.com/user-manual/gaussian-splatting/building/performance/
- THREE https://github.com/mrdoob/three.js/blob/dev/src/core/Object3D.js and `docs/pages/Camera.html.md`
- GL-faq https://www.opengl.org/wiki/General_OpenGL:_Transformations (read only as a search-result summary)
- UNITY https://docs.unity.com/en-us/engine/6000.0/manual/working-with-gameobjects/gameobject-fundamentals/rotation-orientation/quaternion-and-euler-rotations-in-unity
- UE https://dev.epicgames.com/documentation/en-us/unreal-engine/coordinate-system-and-spaces-in-unreal-engine
- BL-gltf https://docs.blender.org/manual/en/latest/addons/scene_gltf2.html (Blender 5.3 manual)
- OpenCV https://github.com/opencv/opencv/blob/4.x/modules/calib3d/include/opencv2/calib3d.hpp
- LPIPS https://github.com/richzhang/PerceptualSimilarity ; LPIPS-paper https://arxiv.org/html/1801.03924 ; torchmetrics `image/lpip.py`
- PSG https://arxiv.org/html/1612.00603 ; OccNet https://arxiv.org/html/1812.03828 ; FSCORE https://arxiv.org/html/1905.03678 ; T&T https://www.tanksandtemples.org/tutorial/
- NB https://arxiv.org/abs/2304.10532 (abstract) ; MIP https://arxiv.org/abs/2311.16493 (abstract)
