# Outline: parts 5 and 6 (lessons 13 to 20)

Spec for `src/content/part5` and `part6`. Notation follows `../CONVENTIONS.md`, which overrides this file. Front matter, splits and the combined to-verify list are in `../OUTLINE.md`. Facts come only from `../research/ENGINEERING.md` (part 5) and `../research/EDITING.md` (part 6), checked 2027-01-02. Confidence is theirs: H, M, L. **[P]** marks a published result, **[J]** engineering judgment. Anything under "To verify before writing" must not be stated as fact until it is resolved. Nothing here was run: no tool was installed, and no demo was written or measured. License notes are a summary of license files, not legal advice.

## Shared by all eight lessons

### Four questions
Every lesson on a representation or method answers: what is stored, what is rendered, what is differentiable, what does it cost. Each entry has a "Four questions" line.

### Symbol colours
From CONVENTIONS: teal (a) a point or `μ`; pink (b) `Σ`, `s`, `R`; green (c) colour `c`; violet (d) `σ`, `α̂`, `α_i`; amber (e) `T_i`, `w_i`. Counts, bytes, metrics, `κ`, cameras and images stay neutral.

### The reference architecture (part 6)
One diagram, redrawn in lessons 16 to 20 with the lesson's boxes lit. **[J]** throughout.

1. **Original scene**: the splat file. Read-only.
2. **Object list** (`scene.json`): labeled objects with measured oriented boxes, support surfaces, the floor (the levelled world is y up, floor at y = 0) and `κ`, metres per scene unit.
3. **Language model**: picks objects and relations through a few typed tools. Never writes coordinates.
4. **Geometry code**: turns a relation into position, yaw and size.
5. **Inserted objects**: separate meshes with their own transforms. Never merged into the scene file.
6. **Render and check**: code checks first, then a vision model looks at a few renders.
7. **Edit history**: a log of entries. Rendering replays it over the original. Undo drops entries.

| Lesson | Lights up | Adds to the build |
|---|---|---|
| 16 | 1, 2 | labels on splats |
| 17 | 2, 3 | scene.json and the tool list |
| 18 | 4, 5 | the placement solver |
| 19 | 5 | asset source and a look that fits |
| 20 | 6, 7 and the whole | the loop |

### The request ladder
| Level | Request | New capability | Lesson |
|---|---|---|---|
| 1 | a japandi carpet under the bed | floor plane, bed box, flat asset, occlusion | 18 |
| 2 | a multi-level shelf for the desk | bounded support surface, clutter, a clarifying question | 18 |
| 3 | a cozy throw on the sofa | sofa collision surface and draping (18), contact shading (19) | 18, 19 |
| 4 | make it more lively and modern | reading intent, many linked edits, previews, taste | 20 |

### Two routes through the tool chain
| Step | Mac, no CUDA | NVIDIA with CUDA |
|---|---|---|
| Camera poses | COLMAP sparse (H) | COLMAP, sparse and dense (H) |
| Train splats | Brush, Metal (H, README) | gsplat or nerfstudio splatfacto (H) |
| Clean and convert | SuperSplat, splat-transform (H) | the same |
| View | Spark, viser (Mac inferred for viser, M) | the same |
| Label objects | boxes drawn by hand or a crop in the editor **[J]**; running SAM-family masks on a Mac is unverified | mask lifting or a per-splat feature method |
| Objects to insert | library meshes | library meshes, or a generator (TRELLIS asks for at least 16 GB of NVIDIA memory, H) |

Official gsplat and nerfstudio packages target CUDA. Whether a fork runs on a Mac was not searched.

### Running the code
In-page cells are Pyodide with NumPy and the standard library only, on small synthetic data. Each lesson marks **In page** and **Offline** (shown in `<Code>`, with a note that it was not run until somebody runs it). No live language model, no training, no generator and no diffusion editor runs in the page: recorded transcripts and precomputed pictures are labeled as such. No external requests.

### Reading-time budget
Estimate = words / 200 + 2.5 per widget + 1 per cell. Target 20 to 30, hard limit 35. Word counts are planned, not measured.

| Lesson | Words | Widgets | Cells | Estimate | Risk |
|---|---|---|---|---|---|
| 13 | 2900 | 2 | 7 | 27 | Medium: decide on a split after timing |
| 14 | 2300 | 2 | 5 | 22 | Low |
| 15 | 2700 | 2 | 6 | 25 | Medium |
| 16 | 2900 | 2 | 5 | 25 | Medium |
| 17 | 2900 | 2 | 5 | 25 | Medium |
| 18 | 3400 | 3 | 6 | 31, about 33 with the long flagship | **Very high: split** |
| 19 | 3400 | 3 | 5 | 30 | High: decide on a split after timing |
| 20 | 2900 | 3 | 5 | 27 | Medium |

---

## Part 5: Making it usable

### 13 Formats and tools
- **Route:** `/course/13-formats-and-tools`
- **Chips:** PLY schema, SH layout, compressed formats, glTF, tool chain
- **Goal:** Open a splat file, say what every number means, and pick a format and a tool for each step.
- **Opening question:** You train a splat of your living room and load the file in another viewer. The room is upside down, half the size and oddly colored. Which of these is the file's fault?
- **Refresher:** (1) Lesson 09: a splat is a mean, three scales, a rotation, an opacity and color coefficients, with Σ = R diag(s²) Rᵀ. (2) Lesson 03: a frame is a choice of origin, axes and unit.
- **Builds on:** 03, 09
- **Related:** 02, 05, 11
- **Symbol colours:** `μ` a, `s` and `R` b, `f_dc` and `f_rest` c, `α̂` and `o` d
- **Background elsewhere:** Grids to Gradients 08 Orthogonal matrices
- **Four questions:** stored: pre-activation numbers per splat; rendered: activated values; differentiable: the stored parameters, which is why they are stored raw; cost: bytes per splat.

**Sections**

1. **A PLY is a box, not a scene**
   - Recall lesson 02 in one line (PLY is a container), then open the header: declared elements and typed properties, ascii or binary body (H).
   - Writers differ: the Inria trainer writes `xyz, normals, f_dc, f_rest, opacity, scale, rot` (62 floats); gsplat writes the same without normals (59); Brush writes `xyz, scale, opacity, rot, f_dc, f_rest` (H). Read the header by name.
   - Neighbors in one short table: `.pcd`, `.obj` (indices start at 1), `.glb` (JSON chunk plus binary chunk).
2. **Store raw, use activated**
   - Lesson 09 taught the activations; here they are a reader's job: `α̂ = sigmoid(o)`, `s = exp(ℓ)`, `q` normalized from `(w, x, y, z)`, `rgb = 0.5 + C0·f_dc` with `C0 = 0.28209479177387814` (H).
   - `f_rest` is channel-major: 15 red, then 15 green, then 15 blue. SPZ and glTF group by coefficient (H).
   - Bytes: `B(d) = 4·(3 + 3(d+1)² + 1 + 3 + 4)`, so 236 B at degree 3 without normals (248 with) and 56 B at degree 0. SH is 192 of the 236 B.
   - In words: three numbers for where, three for how big, four for which way, one for how solid, and 48 for what color from which direction.
3. **Smaller files**
   - `.splat`: 32 B, no header, linear scale, no view dependence (H).
   - SPZ v4: 65 B per splat at degree 3 before entropy coding, MIT (H). Compressed PLY: chunks of 256, about 61 B at degree 3 and 16 B at degree 0 (computed), described in its code as a legacy output (H). SOG v3: WebP images plus metadata, vendor claim 15 to 20 times smaller (M). All lossy.
   - The idea they share: quantize inside a known range, and spend bits where the eye notices.
   - glTF `KHR_gaussian_splatting`: ratified per its status line (H); stores linear scale, opacity in 0 to 1 and an `xyzw` quaternion; falls back to a point cloud; splats are unlit; the base extension has no compression (H).
4. **Frames and units are not in the file**
   - Lesson 03 taught the conventions and flips; this section says what each file and trainer does.
   - The frame is whatever the trainer used. COLMAP-derived scenes are usually about Y-down (M). nerfstudio exports in its re-oriented, re-scaled frame, recorded in `dataparser_transforms.json`; gsplat's example trainer normalizes the world by default (H).
   - PLY to Y-up: a 180 degree turn about Z (SOG spec) and about X (SPZ "RDF to RUB") both fix up and differ by a half turn of yaw (M).
   - Rotating a scene also means rotating the SH coefficients (H). Scaling it by `κ` adds `ln κ` to the stored `ℓ` (lesson 03).
5. **The tool chain, with and without CUDA**
   - The two-route table above: train, clean, convert, view.
   - Licenses: the Inria 3DGS code is non-commercial research and evaluation only (H), and code built on its rasterizer inherits that. gsplat, Brush, nerfstudio, viser: Apache-2.0 (viser's package metadata says MIT). SuperSplat, splat-transform, Spark, Open3D: MIT. COLMAP: BSD-3 (H).
   - Maintenance: GLOMAP is now COLMAP's global mapper; GaussianSplats3D points users to Spark (H).

**Derivation**
Bytes per splat at degree d, `4·(3 + 3(d+1)² + 1 + 3 + 4)`, built up property by property.

**Named intuitions**
- `file-is-a-table` The file is a table: one row per splat, columns found by name. Breaks: compressed formats chunk, sort and share palettes, so a row is no longer self-contained.
- `raw-in-activated-out` Each format says whether it holds the optimizer's raw numbers or activated ones, and the reader must know which. Breaks: `.splat` and glTF store activated values.
- `bits-follow-range` Quantization spends a fixed number of steps on a known range; a wide range means coarse steps. Breaks: entropy coding and codebooks change the count.

**Figures**
- Anatomy of one 236-byte row, drawn to scale, SH dwarfing everything else.
- The two routes as a flow: video, poses, training, cleanup, conversion, viewer, with license tags.

**Widgets**
1. **Read it wrong.** Three known splats written by a chosen writer (Inria, gsplat, Brush order). Choose how the reader goes wrong (by position, activations skipped, `wxyz` read as `xyzw`, `f_rest` regrouped) and see the bytes, the parsed values and the picture. Lesson 09 already has the one-splat slider, so this is about the file.
2. **Format squeeze.** The same toy scene at PLY, `.splat` and 11-10-11 chunk quantization: bytes, position error in mm, and what view dependence disappears as you orbit. Add one far floater and watch the chunk range coarsen.

**Code**
- In page: build a three-splat binary PLY in a `bytes` buffer and parse it by name with `np.frombuffer`; apply activations; reshape `f_rest` as (3, 15) against (15, 3); pack and unpack the 32 B `.splat` and measure the error; activate and reorder quaternions for glTF; parse the GLB header with `struct`; apply a flip and print `det`.
- Offline: a splat-transform conversion; `ns-export`; a Brush training run.

**Bug cell** `m13-by-position`: parse a Brush-order row assuming Inria's order. The assert on a known splat's centre and opacity fails.
**How this goes wrong: The transparent, exploded scene.** Symptom: dots or giant blobs, wrong colors after conversion. Cause: a reader that skips activations, assumes property order, or reads `wxyz` as `xyzw`. Fix: parse by name, activate once, test with a three-splat file you wrote yourself.

**In the wild (Graphics):** glTF now has ratified splats and Blender 5.3 imports them (import only) (H).
**Spec reading:** the `KHR_gaussian_splatting` README. Read: attributes, kernel, color space, sorting. Skip: conformance wording. Notation: SCALE is our `s`, not the PLY's `v`. Claim to notice: sorting is by distance to camera, which differs from Inria's view depth.
**PaperWrites:** one attribute line from the KHR spec on linear SCALE and OPACITY, decoded against `s` and `α̂` (lesson 09 already uses the paper's `Σ`).
**Explain it back:** why can a reader that ignores property names work for one writer and fail for another? Why can two correct viewers show the same file in different poses?
**Practical takeaway (decision):** keep the PLY as the master, ship a compressed copy, record up axis and scale in a sidecar file, and pick the trainer by license and hardware before writing code.

**Check yourself**
1. A file has 59 float properties and 2 million splats. How big is it, and how much is view dependence? (472 MB; SH is 192 of 236 B, of which degrees 1 to 3 are 180 B.)
2. A scene loads as huge blobs with many splats invisible. Name two reading bugs that would do it. (Stored log scales used as lengths, so -4.6 draws as 4.6 instead of 0.01; logits used as opacity.)
3. You must ship to a phone browser and keep view dependence. Which formats are out, and why? (`.splat`: it keeps only degree 0.)

**Further reading:** the `gaussian_model.py` loader in the Inria repo (the schema as code; read only, note the license) · the KHR extension README (a clean spec of one splat) · SplatTransform README (conversion in one command).

**To verify before writing:** see the list for this lesson in `../OUTLINE.md`.

**Split (decide after timing a draft):** **13 Inside the file** (sections 1, 2, 4, widget 1) and **13B Smaller files and the tool chain** (sections 3 and 5, widget 2, glTF). Without a new route: cut SOG internals to one table row.

### 14 Memory and speed
- **Route:** `/course/14-memory-and-speed`
- **Chips:** bytes per splat, training memory, sorting, overdraw, splat budget
- **Goal:** Estimate from a splat count whether a scene fits and runs on a target device, and know which lever to pull.
- **Opening question:** Your room trained to 1.6 million splats and runs smoothly on your laptop. Will it run on the phone your customer holds?
- **Refresher:** (1) Lesson 10: tiles, one depth sort, approximations and popping. (2) Lesson 13: 236 B per splat in the PLY. (3) Lesson 11: Adam keeps two averages per number; MCMC takes a count cap.
- **Builds on:** 10, 11, 13
- **Related:** 12
- **Symbol colours:** none; counts and bytes stay neutral
- **Background elsewhere:** Pixels to Worlds 11 Shipping vision
- **Four questions:** stored: parameters, plus optimizer state in training; rendered: a sorted list every frame; differentiable: training only; cost: this lesson.

**Sections**

1. **Where the bytes go**
   - `memory = N · B`. 1 M splats: 236 MB PLY, 32 MB `.splat`, 61 MB compressed PLY. 3 M: 708, 96, 184 MB.
   - Published scale **[P]**: 1.2 to 6.3 M splats per Mip-NeRF360 scene, room 1.6 M (H); the paper reports 734 MB and 134 FPS on an RTX A6000 for that set (M).
2. **Training memory is not file size**
   - Parameters, gradients and two Adam moments: a floor of `4 · 236 B · N`, 0.94 GB per million.
   - Measured is higher **[P]**: 1.98 GB at 1 M, 3.43 at 2 M, 4.99 at 3 M (gsplat MCMC, A100, H). Densification, images and tile buffers make up the rest.
   - splatfacto about 6 GB, splatfacto-big about 12 GB (H).
3. **The frame budget: sort, then fill**
   - Radix and counting sort are O(N). Overdraw grows with screen size and splat size.
   - Recall, do not reteach, lesson 10's approximations (one sort per tile and depth key, skipped sorts, popping). New here is their cost: Spark reports the per-splat sort and transform becoming a bottleneck around 1 M on some systems, and PlayCanvas names fill rate as the main GPU bottleneck **[P]** (M).
4. **Making it fit**
   - Budgets are vendor guidance, not benchmarks (M): Spark suggests 1 to 3 M on iPhone, 1 to 2 M on Android, 1 M or less on Quest 3, 1 to 5 M on desktop; PlayCanvas about 1 M mobile, 3 M or more desktop.
   - Levers in order **[J]**: crop and prune floaters; cap count at training (MCMC); lower SH degree; compress for download; lower render resolution; levels of detail.
   - Quality for count **[P]**: PSNR 29.18, 29.53, 29.65 dB at 1, 2, 3 M (gsplat MCMC).

**Derivation**
The training floor: value, gradient and two Adam averages give `4 · 236 B` per splat, about 0.94 GB per million.

**Named intuitions**
- `count-times-bytes` Size is count times bytes per splat; the two have separate levers. Breaks: codebooks and entropy coding share bytes between splats.
- `training-carries-baggage` A trained number costs at least four numbers while training.
- `sort-counts-splats-fill-counts-pixels` Sorting scales with how many; blending scales with how much screen they cover.

**Figures:** memory stack for 1 M splats (file, training floor, measured peak) · quality against count, three measured points.

**Widgets**
1. **Will it fit?** Sliders for N, SH degree and format; device presets with their sourced budgets; shows download, viewer memory and training floor.
2. **Overdraw meter.** Change splat size and screen size; a heat map of blends per pixel shows why a close-up is slow with the same N.

**Code**
- In page: the size table; the training floor against the three measured points; a 16-bit counting sort against `np.argsort`; drop SH degrees on toy coefficients and measure color error. No timings in `expect`.
- Offline: measure FPS and memory of your own export in Spark or a PlayCanvas viewer, recording device, resolution and N.

**Bug cell** `m14-depth-keys`: quantize depth to 16 bits over the whole scene, with one floater 500 units away. Room splats collapse into few keys and the order is wrong.
**How this goes wrong: One floater breaks the sort.** Symptom: flicker or wrong layering after adding a far point. Cause: quantized depth keys over a huge range **[J]**. Fix: crop outliers before export; set the key range from percentiles.

**In the wild (Graphics):** antimatter15's viewer sorts by volume times opacity at conversion, so a half-downloaded file already shows the important splats (H).
**Paper guide:** Kerbl et al., 3D Gaussian Splatting. Read: Table 1 (lesson 10 already assigned the rasterizer sections). Claim: real time (30 FPS or more at 1080p) on a workstation GPU, not on phones.
**PaperWrites:** the Table 1 column headings, decoded: what "Mem" measures (to verify).
**Explain it back:** why can the file be 236 MB while training needs several GB? Why does zooming in slow the viewer down?
**Practical takeaway (decision):** pick the target device first, set a splat cap from it, and train to the cap instead of compressing an oversized scene afterwards.

**Check yourself**
1. 3 M splats at degree 3: PLY size and training floor? (708 MB; 2.8 GB, and expect more.)
2. FPS drops when you walk up to the sofa though N is unchanged. Which cost, and which lever? (Fill; resolution or smaller splats.)
3. A phone target allows about 1 M and your room has 1.6 M. Order your first two fixes. (Crop and prune floaters, then retrain with a cap; compression cuts bytes, not sort or fill.)

**Further reading:** Spark performance guide · PlayCanvas splat performance guide · gsplat evaluation page (memory and time, measured).

**To verify before writing:** see the list for this lesson in `../OUTLINE.md`.

### 15 Is it any good?
- **Route:** `/course/15-is-it-any-good`
- **Chips:** held-out views, PSNR, SSIM, LPIPS, Chamfer, F-score, artifacts
- **Goal:** Design an evaluation that matches what the scene is used for, and name each failure by its look and cause.
- **Opening question:** Your splat scores 29 dB, yet a blob floats over the sofa as soon as you step aside. How can both be true?
- **Refresher:** (1) Lesson 11: training minimizes a photometric loss and adds and prunes splats. (2) Lesson 06: a surface can be sampled into points.
- **Builds on:** 06, 11
- **Related:** 04, 12, 14
- **Symbol colours:** pixel colour c, point positions a
- **Background elsewhere:** Pixels to Worlds 08.2 NeRF, splatting and feed-forward 3D
- **Four questions:** stored: held-out photos and, rarely, reference geometry; rendered: the held-out poses; differentiable: PSNR-type and SSIM terms, used in training; cost: LPIPS needs a network, Chamfer an N by M search.

**Sections**

1. **Hold out views, then compare**
   - Lesson 04 made the every-8th split; here is what it can and cannot show. Sort by name; every 8th is test (`index % 8 == 0`); the split is used only with `--eval` in the Inria code (H).
   - `PSNR = 10·log10(MAX² / MSE)`. In words: how far the squared pixel error is below the largest possible, on a log scale.
2. **When pixels disagree with eyes**
   - Lesson 11 used SSIM inside the loss; here it is a score: local mean, variance and covariance in an 11 by 11 Gaussian window (H). Its `μ_x` is a window mean, not a splat centre.
   - LPIPS compares deep features; lower is better; inputs in [−1, 1] (M paper, H repo).
   - Never compare LPIPS across codebases: the Inria script feeds [0, 1] images to a network that assumes [−1, 1], and gsplat computes it differently (H).
3. **Geometry is a different question**
   - View metrics say nothing about geometry.
   - Chamfer has no single definition: summed squared distances, or the mean of unsquared distances averaged over both directions (M). Units differ.
   - F-score at a distance threshold: `F = 2·precision·recall / (precision + recall)`. Always report the threshold and units. Normal consistency: mean `|n·n_nn|` (M).
   - Blind spots table (M, general reasoning).
4. **What goes wrong and what to try**
   - Table: floaters, needles, aliasing on zoom, popping, see-through surfaces. Look, cause, fix, and source strength.
   - Test frames between training frames do not measure floaters off the capture path; Nerfbusters records separate train and test paths (M).

**Derivation**
PSNR by hand: a constant error of 0.1 on [0, 1] gives MSE 0.01 and 20 dB.

**Named intuitions**
- `score-only-where-you-looked` A view metric grades only the viewpoints you test. Breaks: a defect visible in test views can still average away.
- `pixel-error-likes-blur` Squared pixel error prefers a blurry guess to a sharp one shifted by a pixel.
- `outliers-own-the-mean` One far point can dominate Chamfer; F-score counts it as one miss. Breaks: F-score in turn ignores how far the miss is.
- `a-number-needs-its-recipe` A score means something only with its split, resolution, range and threshold.

**Figures:** capture path with train, test and wandering viewpoints over a floor plan · artifact gallery drawn from toy splats (not photos unless we own them).

**Widgets**
Lesson 11's "Why a floater pays" widget already shows a floater that training views reward, so recall it beside the capture-path figure and do not build another.

1. **Pick the better image.** Blur, 1 px shift, brightness change, local defect; you choose first, then PSNR and SSIM appear.
2. **Two point sets.** Drag one outlier, change the threshold, switch squared and unsquared; Chamfer and F-score move very differently.

**Code**
- In page: the split and the `frame_10` before `frame_2` ordering; PSNR of blur against shift; SSIM with a hand-built window via `np.lib.stride_tricks.sliding_window_view`; Chamfer and F-score by broadcasting on a few hundred points with one outlier; a toy feature distance labeled "not LPIPS".
- Offline: LPIPS (needs a pretrained network); gsplat or nerfstudio evaluation runs.

**Bug cell** `m15-uint8`: subtract two `uint8` images; negative differences wrap and PSNR is wrong. Assert against the hand value.
**How this goes wrong: A metric computed on the wrong range.** Symptom: numbers that do not match anyone's. Cause: `uint8` wrap, or [0, 1] against [−1, 1]. Fix: convert once to float, assert min and max, and unit-test each metric on a pair with a known answer (a constant offset of 0.1 in [0, 1] gives a PSNR of 20 dB).

**In the wild (Vision):** the every-8th split from Mip-NeRF360 is copied by the Inria code and gsplat (H), which is why their tables look comparable, and still differ in LPIPS.
**Paper guide:** Nerfbusters (Warburg et al.). Read: the evaluation protocol and its figure of train against test paths. Skip: the diffusion prior. Claim: evaluation along the training path misses artifacts.
**PaperWrites:** the LPIPS distance `d = Σ_l 1/(H_l W_l) Σ_hw ‖w_l ⊙ (ŷ_l − ŷ0_l)‖²`.
**Explain it back:** why can a floater leave PSNR unchanged? Why report the threshold with an F-score?
**Practical takeaway (decision):** before capture, film a second short path only for testing; choose view metrics for viewing and a few tape-measured distances for editing, which depends on geometry **[J]**.

**Check yourself**
1. Two pipelines report LPIPS 0.18 and 0.21 on your room. Which is better? (Unknown unless the same code, backbone and range produced both.)
2. 999 points are 1 cm off and one is 5 m off. What happens to mean distance and to F at 5 cm? (Mean rises from 10 to about 15 mm; precision is 0.999.)
3. You will place furniture in the room. Which measurement matters more than PSNR? (Floor flatness and known lengths.)

**Further reading:** Zhang et al., LPIPS (why pixel metrics fail, with pictures) · Nerfbusters (evaluation off the path) · Tanks and Temples tutorial (geometry evaluation in practice).

**To verify before writing:** see the list for this lesson in `../OUTLINE.md`.

---

## Part 6: The room you can talk to

### 16 Which splats are the sofa?
- **Route:** `/course/16-which-splats-are-the-sofa`
- **Chips:** 2D masks, lifting, identity labels, language features, licenses
- **Goal:** Turn 2D masks into a set of splats, and choose a selection method for a product.
- **Opening question:** The file holds a million splats and no word "sofa". How do you find it?
- **Refresher:** (1) Lesson 10: a pixel is a weighted mix of the splats on its ray, weights `w_i = α_i Π_{j<i}(1−α_j)`. (2) Lesson 05: every frame has a pose, `X_c = R_c X + t_c`.
- **Builds on:** 05, 10
- **Related:** 12, 13
- **Symbol colours:** `w_i` e, splat positions a
- **Background elsewhere:** Pixels to Worlds 06.2 Segment Anything and measurement · Pixels to Worlds 09 Vision-language models · Grids to Gradients 06 Dot products and projection
- **Four questions:** stored: a label or feature per splat; rendered: the scene, or a label map; differentiable: only for trained-feature methods; cost: bytes per splat plus minutes per scene.

**Sections**

1. **A splat scene has no objects**
   - Reconstruction optimizes color, not identity. Identity has to be added, usually from 2D masks seen in many views.
   - SAM and SAM 2 give 2D masks and video tracks; SAM 3 takes a short noun phrase and returns all matching instances (H). All are 2D only.
2. **Lift masks by voting**
   - `V_ik = Σ_frames Σ_p w_i(p) · [mask(p) = k]`, `label_i = argmax_k V_ik`, `conf_i = max_k V_ik / Σ_k V_ik`. In words: each pixel of a mask votes for the splats that painted it, by how much they painted it. This is a teaching version **[J]**.
   - Published relative **[P]**: FlashSplat solves the labels directly from 2D masks in about 30 s, without training features (H). It is only as good as the masks and their IDs across views.
3. **Three families, three costs**
   - (a) feature per splat (SAGA 32-D; LangSplat language latents); (b) one hard ID (Gaussian Grouping trains a 16-D identity code; FlashSplat assigns labels); (c) ask a 2D or vision-language model on rendered views and lift only the answer (REALM) **[J]** for the grouping.
   - Feature query: `score_i = φ_i · φ_q / (‖φ_i‖ ‖φ_q‖)`, with `φ_i` the splat's feature and `φ_q` the query's (`q` stays the quaternion).
   - A small table, no widget (lesson 14 owns the size calculator). Memory (own arithmetic): +16 floats is 27% over 236 B, +32 is 54%, a 2-byte ID is under 1%.
   - SAGA: 10,000 iterations, 4 ms per prompt, struggles with objects SAM missed, small ones most **[P]**.
4. **Where selections fail, and what you may ship**
   - Splats that straddle two objects leave halos; backs and undersides were never filmed; sofa against cushion; twin chairs; glass and thin things; floaters inside the box **[J]**.
   - Inria 3DGS code and LangSplat: non-commercial (H). SAGA and Gaussian Grouping repos say Apache but may build on Inria code: audit submodules. gsplat, SAM, SAM 2: Apache-2.0. SAM 3: its own SAM License (H).

**Derivation**
The vote: two pixels and two splats by hand with `w_i`, then the sum over frames.

**Named intuitions**
- `identity-is-added` Appearance comes from training; objects are a second layer you attach.
- `pixels-vote` A mask labels splats in proportion to how much each splat painted its pixels. Breaks: hidden splats get no votes.
- `feature-is-a-question-you-can-ask-later` A stored feature answers new queries; a stored ID answers only the ones decided in advance.
- `straddlers-leave-halos` A splat belongs to one label but can paint two objects.

**Figures:** reference architecture with boxes 1 and 2 lit · one ray crossing sofa edge and wall, with vote weights.

**Widgets**
1. **Vote it into 3D.** A top-down toy room, 2D Gaussians, three camera views with precomputed masks. Add views one at a time, inject a wrong ID in one view, watch labels, confidence, halos and never-seen splats.
2. **Ask in features.** A fixed list of queries over precomputed per-object vectors; slide the threshold and see "sofa" absorb the cushion. Says plainly that no text encoder is running.

**Code**
- In page: compositing weights for one ray; accumulate votes with `np.add.at`; argmax and confidence; cosine query; flag straddlers by low confidence.
- Offline: SAM-family masks on your frames; a FlashSplat or SAGA run (CUDA assumed, to verify); on a Mac, crop and box objects by hand in SuperSplat **[J]**.

**Bug cell** `m16-votes`: overwrite the label with the last view's mask instead of accumulating. An assert on a splat seen correctly in two of three views fails.
**How this goes wrong: The halo.** Symptom: hiding the sofa leaves a ghost outline and takes bites from the wall. Cause: straddling splats and inconsistent mask IDs. Fix: weight votes, keep a confidence, leave low-confidence splats in the background, and check from a new angle.

**In the wild (Vision):** REALM asks a multimodal model about several global views and then close-ups, with no per-point language features needed for the query (abs, H).
**Paper guide:** FlashSplat. Read: problem formulation and the assignment step. Skip: rasterizer details. Notation: their per-splat assignment variable is our `label_i`; their weights are our `w_i`. Claim: about 30 s without per-scene feature training; check what masks they assume.
**PaperWrites:** the assignment objective (to verify).
**Explain it back:** why does a splat near the sofa's edge get votes for two labels? When would you store features and not IDs?
**Practical takeaway (decision):** for a first product, store one object ID per splat for 5 to 10 objects, keep boxes in the object list, and add language features only when users ask for things you did not label **[J]**.

**Check yourself**
1. A splat collects vote weight 0.6 for sofa and 0.5 for wall. What do you do? (Confidence 0.55: do not move or hide it with the sofa.)
2. Why can the back of the sofa keep no label at all? (No view painted it.)
3. Your app must answer "the thing I put my keys in". Which family? (Features or asking a vision-language model; fixed IDs cannot.)

**Further reading:** FlashSplat · SAM 3 · LangSplat (note its license).

**To verify before writing:** see the list for this lesson in `../OUTLINE.md`.

### 17 From request to action
- **Route:** `/course/17-from-request-to-action`
- **Chips:** scene graph, oriented boxes, tool calls, grounding, three ways to edit
- **Goal:** Describe a room as data a language model can use, and turn a sentence into a checked operation.
- **Opening question:** "Put a blanket on the sofa." Which sofa, on which part of it, and who decides the centimetres?
- **Refresher:** (1) Lesson 16: each labeled object is a set of splats. (2) Lesson 03: levelled world y up, and `κ` metres per scene unit from one measured length. (3) Lesson 06: planes and oriented boxes.
- **Builds on:** 03, 06, 16
- **Related:** 05
- **Symbol colours:** box centre a, box size b
- **Background elsewhere:** Pixels to Worlds 09 Vision-language models · Pixels to Worlds 08.1 Depth and point clouds
- **Four questions:** stored: a small JSON beside the scene; rendered: optional marked views for the model; differentiable: nothing; cost: one setup per scene and model calls per request.

**Sections**

1. **Measure first: the object list**
   - `{id, label, aliases, centroid, oriented_box(size, yaw), support_surfaces[], on/under, confidence, editable}` plus floor, walls and `κ`, all in the levelled y-up world in metres **[J]**.
   - `κ = known length in metres / measured length in scene units` (lesson 03). Refuse to place anything until the user has confirmed one length. Metric models exist (Depth Pro, MoGe-2, MapAnything, H abs) but confirm anyway **[J]**.
   - Published forms **[P]**: ConceptGraphs builds object graphs from 2D foundation models (on Replica, raters judged node labels 0.71 and edges 0.88 precise); SceneScript and SpatialLM output layout as structured text.
2. **What a vision model can and cannot judge**
   - VSI-Bench: humans 79%, best 2024 model 33 points lower **[P]**. A 2025 study: GPT-5 55.0, Gemini 2.5 Pro 53.6; newer models unchecked.
   - Rule **[J]**: sizes and positions from geometry; the model answers "which one" and "does this look right".
3. **A few typed tools**
   - `find_objects`, `describe_scene`, `ask_user`, `propose_assets`, `place(asset_id, support_id, relation)`, `move/scale(edit_id)`, `remove`, `render`, `undo`. No tool takes raw coordinates unless the user drags **[J]**.
   - Strict tool use guarantees the input matches the schema when the model stops to use a tool (Claude docs, H). It does not make the values sensible **[J]**.
   - Ask when two objects match, when "on" against "above" matters, when scale is unconfirmed, before removing. Do not ask for centimetres **[J]**.
4. **Three ways to change a scene**
   - Insert a separate object; optimize splats with a 2D editor; generate a region. Table: control, view consistency, time, undo, failure.
   - Published times, not comparable across hardware **[P]**: Instruct-NeRF2NeRF about 1 h, GaussianEditor 5 to 10 min, GaussCtrl about 9 min, DGE minutes. Instruct-NeRF2NeRF states it cannot make large spatial changes.
   - This course inserts **[J]**: consistent by construction, exact, undone by deleting one entry.

**Derivation**
`κ` applied to a box (reusing lesson 03), and `on` written as two tests: bottom meets top, footprints overlap.

**Named intuitions**
- `boxes-become-facts` "On", "under" and "near" are computed from boxes, not guessed. Breaks: the thresholds are choices.
- `model-picks-geometry-measures` The model chooses what and where in words; code turns words into numbers.
- `a-box-is-a-summary` An oriented box is enough to reason about an object, and loses its shape. Breaks: an L-shaped sofa.
- `valid-is-not-sensible` A schema checks the shape of a call, not whether it is a good idea.
- `insert-beats-repaint` A separate object can be moved and deleted; repainted splats cannot without a saved copy.

**Figures:** the room as boxes beside its JSON · reference architecture with boxes 2 and 3 lit · three ways to edit as three pipelines.

**Widgets**
1. **When must it ask?** An editable object list. Pick a request and step through a recorded tool-call transcript; add a second sofa or clear `κ` and the transcript switches to a question. Labeled as recorded. It is about ambiguity; lesson 18 shows the numbers.
2. **Boxes to sentences.** Drag boxes in a side view and a plan view and watch `on`, `under` and `near` appear in the JSON; set the thresholds and break them with an L-shaped sofa.

**Code**
- In page: corners of a yawed box; derive `on` and `under` from boxes; `κ` from a known length; validate a tool call (schema, then ranges); resolve "the sofa" and return a question when two match.
- Offline: a real tool-use call with a strict schema (needs an API key).

**Bug cell** `m17-support`: "on" tests only height, so the lamp is "on" a table across the room. The assert on the relation list fails.
**How this goes wrong: A confident answer about the wrong object.** Symptom: the edit lands on the other chair, or is twice the size. Cause: silent tie-breaking, or scale never confirmed. Fix: return all matches with ids, ask, and refuse to place without a scale.

**In the wild (LLMs):** OWASP's "excessive agency" risk: few tools, limited permissions, arguments validated downstream, a human for high-impact actions, logs (M, from an excerpt).
**Paper guide:** ConceptGraphs. Read: graph construction and the Replica table. Skip: the robotics experiments. Notation: nodes and edges are our objects and relations. Claim: useful graphs without per-point features; check who judged precision.
**PaperWrites:** its definition of the graph of nodes and edges (to verify).
**Explain it back:** why should the model not output coordinates? What does a valid tool call still not promise?
**Practical takeaway (decision):** start with a hand-checked `scene.json`, strict tools and insertion only. Add 2D-editor optimization later, for appearance requests such as a new sofa fabric **[J]**.

**Check yourself**
1. A door measures 1.37 units and the user says 2.05 m. How many units is a 0.5 m side table? (κ = 1.496 m per unit; 0.33 units.)
2. "Change the sofa to green linen." Which of the three ways, and what does undo need? (Optimize or recolor; a stored delta or snapshot.)
3. Name one request where asking is right and one where it is annoying.

**Further reading:** ConceptGraphs · Thinking in Space (how weak spatial judgment can be) · Claude strict tool use docs.

**To verify before writing:** see the list for this lesson in `../OUTLINE.md`.

### 18 Placing an object
- **Route:** `/course/18-placing-an-object`
- **Chips:** support surface, collision, clearance, draping, carpet / shelf / blanket
- **Goal:** Compute where an object can go and how big it should be, and know why a blanket is much harder than a carpet.
- **Opening question:** Three requests, carpet, shelf, blanket. All are "put this there". Why is one easy and one hard?
- **Refresher:** (1) Lesson 17: objects have boxes, surfaces and a scale; the model names a relation. (2) Lesson 06: depth fusion gives a surface; RANSAC finds the floor plane.
- **Builds on:** 03, 06, 17
- **Related:** 12
- **Symbol colours:** position a, size and yaw b
- **Frame:** world y up, floor at y = 0, footprints in the x-z plane, yaw about y
- **Background elsewhere:** Pixels to Worlds 02.2 Features, homography and RANSAC
- **Four questions:** stored: a transform per object, and a frozen mesh for draped cloth; rendered: the meshes over the scene; differentiable: not needed here (some research optimizes placement); cost: milliseconds for boxes, more for cloth.

**Sections**

1. **Relations in, coordinates out**
   - Language models writing coordinates directly gives collisions and out-of-bounds objects **[P]** (LayoutGPT, criticised by LayoutVLM). Relations solved by search or optimization do better (Holodeck, LayoutVLM).
   - LayoutVLM Table 2, their synthetic benchmark: collision-free 81.8, in-boundary 94.9; LayoutGPT 83.8 and 24.2. The gain is at the boundary; collisions are not zero.
   - Recipe **[J]**: reuse lesson 06 to fit floor and top planes, take the free area on the support, model picks the relation, code solves position and yaw, check.
2. **Rigid things: carpet, then shelf**
   - Footprint test in the x-z plane plus a height interval in y. Two convex shapes are apart if some edge normal separates their projections; two rectangles need four axes.
   - Containment: every footprint corner inside the support polygon.
   - A placement can pass geometry and still block the room: check that a path stays free (the flagship widget uses a grid search).
   - A check measures in the system's own units: a wrong scale passes every test.
   - Carpet: size, yaw, position, a few mm above the floor to avoid z-fighting; the floor under the bed was barely filmed; bed splats must hide the carpet **[J]**.
   - Shelf: "for the desk" is on it or on the wall above, so ask; it must clear monitor and lamp **[J]**.
3. **Soft things: the blanket**
   - No rigid transform exists: contact, folds, no passing through.
   - Position-based sketch: `x ← x + (x − x_prev) + g Δt²` with `g = (0, −9.81, 0)`, then repeatedly restore edge lengths and push points out of the collision shape. In words: let it fall, then undo the stretch and the overlap.
   - Options **[J]**: pre-draped meshes (ship); a small cloth simulation on a collision mesh, then freeze (learn); generate from an edited image (later). Collision surfaces from splats are noisy.
4. **What is proven and what is not**
   - **[P]** FirePlace places on specific surfaces using mesh geometry and constraints, with latency as a stated limit. PGC and PhysGaussian show cloth and physics with Gaussians. None read here drapes a new blanket onto furniture in a captured room (one search).
   - These results use mostly clean synthetic scenes; a reconstructed room is noisier **[J]**.
   - The ladder, with what is solved at each rung **[J]**.

**Derivation**
Why four axes are enough for two rectangles (shown by projection, argued, not proved).

**Named intuitions**
- `relation-then-solve` Words give constraints; geometry finds a pose that meets them. Breaks: constraints can be unsatisfiable, and then say so.
- `a-gap-on-one-axis` Two convex shapes that can be separated along one direction do not collide.
- `support-is-a-bounded-patch` "On the desk" means a polygon with holes for clutter, not an infinite plane.
- `cloth-is-many-small-constraints` Drape comes from gravity plus repeated length corrections, not one transform.

**Figures:** reference architecture with boxes 4 and 5 lit · projection of two yawed rectangles onto an axis · the ladder.

**Widgets**
1. **Place an object from a request** (flagship, built in `widgets/placeInRoom`, on the skeleton page). Carpet, shelf and throw in a synthetic room: scripted request and relation, real geometry, checks for supported, fits, collides and walkway (60 cm path), a wrong-scale slider, hand-written "model guesses", and a slice showing that the flat throw hangs in the air. Units: metres, y up (the built widget is z up today and is being changed separately). It is longer than an average widget, so time it when the page is written.
2. **Find the separating axis.** Drag and turn two rectangles; the four projections show which one separates them.
3. **Drape it.** Small CPU cloth over boxes; stiffness, iterations and size sliders. Shows tunneling and stretch.

**Code**
- In page: separating-axis test (plane fitting is lesson 06's code); containment by cross-product signs; grid search for a free pose; a 1D then 2D hanging cloth.
- Offline: TSDF collision mesh from rendered depths (Open3D).

**Bug cell** `m18-height`: an overlap test that compares footprints only reports the carpet as colliding with the bed above it. An assert that the carpet is accepted fails.
**How this goes wrong: Floating, sunk or "impossible".** Symptom: the object hovers, cuts the floor, or no position is found. Cause: wrong up vector, tilted floor from floaters, height ignored. Fix: level the scene and fit planes as in lesson 06, snap to support, test footprint and height separately, show the rejecting constraint.

**In the wild (Graphics):** Holodeck has a language model write relations such as "near" and "face to", and a search solve them with walls and collisions as hard constraints; raters preferred it to a procedural baseline **[P]**.
**Paper guide:** LayoutVLM. Read: the scene representation and Table 2. Skip: asset preparation. Notation: their pose is our `(x, y, z, yaw)`; check their up axis before mapping it. Claim: optimization helps; the evidence is its own benchmark.
**PaperWrites:** one constraint or objective line (to verify).
**Explain it back:** why four axes and not infinitely many? Why can a carpet under a bed overlap it in the floor plan?
**Practical takeaway (decision):** ship rigid placement with a deterministic solver; for throws ship a few pre-draped assets and treat free simulation as an experiment **[J]**.

**Check yourself**
1. The solver finds no spot for a 1.2 m shelf on a 1.0 m desk. What should the chatbot do? (Say it does not fit, offer a smaller one or the wall.)
2. Collision-free 81.8 means what for your product? (Their benchmark still has collisions, so your system needs its own check; the score's unit is still to verify.)
3. Why is the throw harder than the carpet even with perfect boxes? (Boxes give no surface to drape on.)

**Further reading:** Holodeck · LayoutVLM · FirePlace.

**To verify before writing:** see the list for this lesson in `../OUTLINE.md`.

**Split (recommended):** **18 Rigid objects: carpet and shelf** (sections 1, 2, widgets 1 and 2) and **18B Soft objects: the throw** (sections 3, 4, widget 3, cloth cells). As one page it is at the 35-minute limit with no margin.

### 19 Making it belong
- **Route:** `/course/19-making-it-belong`
- **Chips:** asset sources, licenses, occlusion, contact shadow, light, holes
- **Goal:** Choose where objects come from, and make an inserted one sit in the room with the cheapest effective steps.
- **Opening question:** The carpet is in the right place and the right size. Why does it still look like a sticker?
- **Refresher:** (1) Lesson 18: the object has a pose on a support surface. (2) Lesson 10: splat color is composited front to back.
- **Builds on:** 10, 18
- **Related:** 12, 15
- **Symbol colours:** colour `c` c, opacity d; gains and shadow factors neutral
- **Background elsewhere:** Pixels to Worlds 10D 3D from generative priors
- **Four questions:** stored: a mesh, its license and true size, a transform, a shadow; rendered: mesh and splats in one depth-aware pass; differentiable: nothing in the cheap ladder; cost: library nothing, generator a large GPU.

**Sections**

1. **Library or generator**
   - Poly Haven CC0 (its API has separate terms); Amazon Berkeley Objects CC BY 4.0; Objaverse licenses are per object, including about 77K non-commercial (H).
   - Generators (H from license files): TRELLIS MIT, NVIDIA GPU of 16 GB or more; TRELLIS.2 MIT but depends on nvdiffrast and nvdiffrec, whose licenses are non-commercial; SAM 3D Objects SAM License; TripoSG and TripoSR MIT; Stable Fast 3D and SPAR3D free commercial use under US $1M revenue with registration; Hunyuan3D 2.1 excludes the EU, UK and South Korea, including use of outputs.
   - Generators invent unseen sides and do not know real size: rescale to a stated dimension; prefer library furniture **[J]**. SAM 3D states coarse shape and one object at a time **[P]**.
2. **Meshes in a splat room**
   - Spark merges splats with opaque meshes through the depth buffer (H docs). glTF splats are unlit (H).
   - Splats have no hard surface: occlusion edges are soft, floaters veil objects, transparent meshes are awkward. Keep inserted objects as meshes **[J]**.
3. **Light: the cheap ladder**
   - (1) exposure and white balance gain, `c' = g ⊙ c` in linear color; (2) soft contact shadow decal, `c_floor' = c_floor · (1 − k·m(x))`; (3) one dominant light plus ambient, shadow catcher; (4) environment map; (5) relight or optimize splats **[J]**.
   - Why it is hard **[P]**: splat colors have the capture's light baked in (ComGS). Research estimates light (DiffusionLight, about 30 min per image at its settings; ComGS; LightHarmony3D) or relights splats (Relightable 3D Gaussians, TranSplat, D3DR).
4. **What is still unsolved**
   - Separating light from material in a phone capture; the new object changing light on old surfaces, mirrors and screens; removing an object with its shadow; believable content where the camera never looked.
   - Removal leaves holes: InFusion, AuraFusion360 and Inpaint360GS work on it; a benchmark found reconstruction-style inpainters more 3D-consistent than generative ones in its tests **[P]**. The reference build does not remove objects.
   - "Japandi" is mostly asset choice and a palette, not rendering **[J]**.

**Derivation**
Why light gains and shadows multiply in linear color: reflected light is albedo times incoming light.

**Named intuitions**
- `contact-shadow-glues` A soft darkening where object meets floor does more than a better renderer **[J]**.
- `match-the-camera-first` The object must look as if the same camera and exposure saw it.
- `light-is-baked-in` A splat color is material and light already multiplied together.
- `the-license-travels-with-the-asset` Every inserted mesh carries terms into your product.

**Figures:** the ladder as four renders of one carpet (our own toy renders) · asset source decision tree.

**Widgets**
1. **Make it belong.** A small room render with the carpet; toggle exposure match, contact shadow, directional light one at a time; light direction by slider, said to be hand-set.
2. **Soft occlusion.** A mesh behind fuzzy splats; move a floater in front and change splat softness to see edge bleed.
3. **Can I ship this asset?** Pick source, revenue band and market; shows which recorded term applies. States it is a summary, not advice.

**Code**
- In page: sRGB to linear and back; estimate a gain from a floor patch; build a shadow mask from a footprint with a distance falloff; depth-test a mesh pixel against splat opacity; filter a toy asset manifest by license.
- Offline: Spark with three.js; one generator run on a CUDA machine.

**Bug cell** `m19-gamma`: multiply the gain and shadow on sRGB values. The mid gray lands far from the hand value.
**How this goes wrong: The sticker look.** Symptom: object floats, glows or is too crisp. Cause: no contact shadow, mismatched exposure, color math in the wrong space. Fix: climb the ladder in order and compare against a photo.

**In the wild (Graphics):** ray tracing Gaussians gives shadows and reflections as secondary rays on ray-tracing GPUs (3DGRT) **[P]**, which the raster viewers here do not do.
**Paper guide:** ComGS. Read: the problem statement and insertion comparison. Skip: material optimization. Claim: a local environment map at the placement point gives consistent insertion, about 36 s per edit; check their scenes.
**PaperWrites:** the rendering equation as ComGS writes it (to verify).
**Explain it back:** why can you not just turn the room's lights off and relight it? What does a contact shadow tell the eye?
**Practical takeaway (decision):** curate about 30 CC0 or CC BY meshes with true dimensions and support type, and do ladder steps 1 and 2 before anything learned **[J]**.

**Check yourself**
1. A generated chair looks great. Name two things you must fix or check before using it. (Real size, and the license chain; also unseen sides.)
2. Which ladder step fixes "it hovers"? (Contact shadow, if the pose is right.)
3. Why do splat-splat and mesh-splat occlusion edges look different from mesh-mesh? (No hard surface; opacity is partial.)

**Further reading:** Spark system design · ComGS · the benchmark on 3D inpainting (arXiv 2605.30987).

**To verify before writing:** see the list for this lesson in `../OUTLINE.md`.

**Split (decide after timing a draft):** **19 Where objects come from** (section 1, widget 3, manifest cells, how meshes are shown) and **19B Making it belong** (sections 2 to 4, widgets 1 and 2).

### 20 The chat loop
- **Route:** `/course/20-the-chat-loop`
- **Chips:** plan, apply, check, undo, open-ended requests, limits
- **Goal:** Assemble the whole system, verify every change before claiming it, and say honestly what fails.
- **Opening question:** "Make it more lively and modern." What would it even mean for the system to have done that correctly?
- **Refresher:** (1) Lesson 17: typed tools. (2) Lesson 18: a deterministic solver with reasons. (3) Lesson 19: inserted meshes with a look that fits.
- **Builds on:** 17, 18, 19
- **Related:** 14, 15
- **Symbol colours:** none
- **Background elsewhere:** Pixels to Worlds 09 Vision-language models
- **Four questions:** stored: an append-only log beside a read-only scene; rendered: original minus masks plus objects; differentiable: nothing; cost: model calls, renders and retries per request.

**Sections**

1. **The scene never changes, the log does**
   - Entry: `{id, op, params, asset, transform, removed_mask, parent_request}`. `view = base − masks + objects`. Undo drops entries; one chat request is one group **[J]**.
   - Edits that optimize splats need a delta or snapshot: 1 M splats is 236 MB uncompressed (own arithmetic).
2. **Check before you say "done"**
   - Code first: overlap, support, inside the room, size range, visible from the user's camera. Then a vision model on 2 to 4 renders. Cap retries; report failure **[J]**.
   - Plan, execute, verify appears in SceneCraft and in 3DE-Agent (Dec 2026), which depends on a proprietary vision model and is not independently reproduced **[P]**.
   - Never run model-written code in the product. Treat labels and asset descriptions as untrusted text **[J]**, in line with OWASP's excessive agency guidance (M).
3. **Rung four: open-ended requests**
   - Turn one vague wish into 3 to 5 concrete, separately undoable proposals (plant, art, lamp, rug color), preview, let the user pick. There is no objective success test **[J]**.
   - Measure what you can: acceptance, undo rate, constraint violations **[J]**.
4. **The whole system, and what still fails**
   - The reference architecture, complete, with the Mac and CUDA routes.
   - Build order **[J]**: manual labels and insertion; render check; automatic labels; removal with hole filling; generated assets; light estimation; 2D-editor splat optimization.
   - Still failing: unseen sides, light, reliable draping, spatial judgment of models, vague taste. No end-to-end system read for this course does all four requests on a phone-captured room (a few searches, not a survey).

**Derivation**
`view = base − masks + objects` as a fold over the log, and why undo by replay restores the original exactly.

**Named intuitions**
- `original-plus-history` The current room is the original replayed through a list of edits.
- `check-with-code-then-eyes` Rules catch what can be measured; a model looks for what cannot.
- `vague-in-options-out` An open request becomes choices, not one guess.
- `say-what-you-could-not-do` A failed check is a result the user needs.

**Figures:** the complete reference architecture · the ladder with solved, workable and open marked.

**Widgets**
1. **Replay the chat.** A recorded session as a state machine: step through plan, tool call, check, retry; click history entries to undo out of order and see which later edits break. Fully real apart from the recorded model turns.
2. **What rules cannot see.** Lesson 18's widget already shows the rule checks, so do not repeat them: here every shown placement passes them, and the reader finds the fault in the render (carpet turned the wrong way, shelf facing the wall, clashing color), then compares with what a vision check would be asked.
3. **Proposals board.** Accept and reject four "lively and modern" proposals and watch the floor plan and log update.

**Code**
- In page: fold a log into a scene; undo a group; a verifier returning reasons; a capped retry loop with a scripted model; snapshot against delta size.
- Offline: the real loop with a model API, Spark and the edit log.

**Bug cell** `m20-mutate`: apply an edit by changing the base list in place, then undo. The scene does not return to the original and the assert fails.
**How this goes wrong: "Done" when nothing good happened.** Symptom: the reply claims success, the render shows a floating or hidden object. Cause: success inferred from a valid tool call. Fix: check the result, not the call, and include the render.

**In the wild (LLMs):** code-writing agents that drive Blender, render, critique and revise exist in research (SceneCraft, 3D-GPT) **[P]**: good in a sandbox, not a product default **[J]**.
**Paper guide:** 3DE-Agent, read critically. Read: the loop and the tool list. Skip: nothing else until the evaluation is understood. Notation: their verify step is our box 6. Claim against evidence: which model, which scenes, reproduced by whom?
**PaperWrites:** the loop as the paper writes it (to verify).
**Explain it back:** why replay a log and not save the edited scene? Why can there be no pass or fail for "more modern"?
**Practical takeaway (decision):** build the smallest loop first: read-only scene, hand-labeled objects, library meshes, strict tools, code checks, undo. Add one capability only when a real request needs it **[J]**.

**Check yourself**
1. Ten edits stored as full snapshots of a 1 M splat scene: how much? What instead? (About 2.4 GB; log entries and masks.)
2. The user undoes the shelf but a plant stood on it. What must happen? (Dependency check: remove or re-place the plant, and say so.)
3. A demo video shows "cozy living room" done in one shot. Which questions do you ask before believing it? (Real or synthetic scene, failures shown, who judged, what was hand-labeled.)

**Further reading:** 3DE-Agent · OWASP LLM06:2025 · SceneCraft.

**To verify before writing:** see the list for this lesson in `../OUTLINE.md`.

---

## Checked against lessons 01 to 12
`parts-1-4.md` teaches everything parts 5 and 6 rely on: the architecture (01), PLY as a container (02), frames and `κ` (03), the capture split (04), poses and `transforms.json` (05), TSDF, planes, RANSAC, sampling and oriented boxes (06), weights (07, 10), splat parameters (09), training, MCMC and floaters (11), aliasing and compression ideas (12).

NumPy names new in parts 5 and 6 (add to `taught.ts` when written): `np.frombuffer`, `np.lib`. The others are introduced by lessons 02 to 11.
