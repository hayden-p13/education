# Outline: parts 1 to 4 (lessons 01 to 12) and the timeline

Spec for `src/content/part1` to `part4`. Facts come from `../research/METHODS.md`, `ENGINEERING.md` (sections 1 to 3) and `EDITING.md` (section 8), checked 2027-01-02. Anything in the to-verify lists (`../OUTLINE.md`) must not be stated as fact until resolved. Nothing here was run: no tool was installed and no code cell was written or measured. Notation follows `../CONVENTIONS.md`, which overrides this file. Lessons 13 to 20 are in `parts-5-6.md`. Front matter, splits and the combined to-verify list are in `../OUTLINE.md`.

## Shared by all twelve lessons

- **Format:** the upgraded lesson format of `../CONTENT_GUIDE.md`: named intuitions in Key idea boxes with "Where the picture breaks", picture, words, formula, code in every section, one or two derivations, stepped NumPy cells each with a "Guess first" prompt, a bug cell tied to "How this goes wrong", two "Explain it back" prompts, one "How a paper writes this", "You can now say", three checks.
- **Running example:** the phone video of a living room and a bedroom that the reader will later edit. Every lesson ends in a decision.
- **In page** means Pyodide with NumPy on small synthetic data. **Offline** means shown in `<Code>` with a note that it was not run. Every interactive scene is synthetic and says so.
- **Two routes:** where a tool is involved, a Mac route without CUDA stands beside the CUDA route. Gaps in the Mac route are listed to verify.
- **Four questions:** stored, rendered, differentiable, cost, on every lesson about a representation or method (01, 04 are about the process and say so).

## Builds on

| Lesson | Builds on | Related |
|---|---|---|
| 01 | none | 05, 17 |
| 02 | 01 | 06, 13 |
| 03 | 01 | 02, 05, 13, 18 |
| 04 | 01, 03 | 05, 11, 15 |
| 05 | 03, 04 | 06, 11, 13 |
| 06 | 03, 05 | 02, 12, 18 |
| 07 | 02, 05 | 08, 10 |
| 08 | 06, 07 | 12 |
| 09 | 02, 03 | 07, 10, 13 |
| 10 | 07, 09 | 14, 16 |
| 11 | 05, 10 | 04, 12, 14, 15 |
| 12 | 06, 10, 11 | 13, 14, 18 |

## Reading-time budget

Estimate = words / 200 + 2.5 per widget + 1 per cell (the course rule). Word counts are planned, not measured. Target 20 to 30, hard limit 35.

| Lesson | Words | Widgets | Cells | Estimate | Risk |
|---|---|---|---|---|---|
| 01 | 2300 | 2 | 4 | 20 | Low |
| 02 | 2800 | 2 | 4 | 23 | Low to medium |
| 03 | 3000 | 2 | 5 | 25 | Medium to high. If over, move the format-specific flips (PLY to Y-up) to lesson 13, which already plans them. |
| 04 | 2800 | 2 | 5 | 24 | Medium. Rolling shutter, HDR and capture apps stay out. |
| 05 | 3400 | 2 | 5 | 27 | High. Proposed split: 05 classical (sections 1 to 3) and 05B feed-forward (section 4). Without a new route, keep the feed-forward part to one table and one widget. |
| 06 | 3200 | 2 | 5 | 26 | Medium to high. Poisson stays a picture and one paragraph; the derivation is only the average. |
| 07 | 3000 | 2 | 5 | 25 | Medium. The ODE derivation stays in CV 08A. |
| 08 | 3400 | 2 | 5 | 27 | High: two topics. Proposed split: 08A grids (sections 1 and 2) and 08B neural surfaces (sections 3 and 4). Without a new route, cut TensoRF to two sentences and the dataset family to a note. |
| 09 | 3000 | 3 | 5 | 28 | Medium to high because of spherical harmonics. If over, cut the third widget to a static figure (still two widgets). |
| 10 | 2800 | 2 | 5 | 24 | Medium to high: the flagship widget is longer than an average one. Keep two widgets and time the page. |
| 11 | 3300 | 2 | 5 | 26 | High. Keep Adam to one paragraph with a link, SSIM to two sentences. If still over, split 11 (loss and heuristics) and 11B (floaters, MCMC, hardware). |
| 12 | 3600 | 2 | 5 | 28 | Very high: four topics, one of them signal processing from zero. Proposed split: 12A aliasing and surfaces (sections 1 and 2), 12B anchored, compressed and dynamic (3 and 4). Without a new route, cut dynamic to one paragraph, Scaffold-GS to one row, and leave compression detail to lesson 13. |

---

## Part 1: What is a 3D scene?

### 01 The map: from a phone video to a room you can edit
- **Route:** `/course/01-from-video-to-room`
- **Chips:** pipeline, representation, splat, four requests
- **Goal:** Know the whole chain from video to an edited room, what each stage hands to the next, and which parts of the four requests are easy or hard.
- **Time:** about 20 minutes. Risk: Low
- **Opening question:** How does a phone video become a room you can ask to change?
- **Refresher:** (1) A video is a stack of images, shape (frames, H, W, 3). (2) Nothing else: this is the entry lesson. New here: a camera turns a 3D point into a pixel and drops the distance.
- **Builds on:** none
- **Related:** 05, 17
- **Background elsewhere:** Pixels to Worlds 01.1 The camera model · Pixels to Worlds 08.2 NeRF, splatting and feed-forward 3D
- **Four questions:** not a representation or method lesson.

**Sections**

1. **A video is not a room**
   - One pixel is a direction, not a place: every point along the ray lands on it
   - A second view from a different position pins the distance: near things shift more than far ones (parallax)
   - A video is many such views. A camera that only turns gives no parallax
2. **The chain from frames to an editable room**
   - Frames, then camera poses, then a scene representation, then viewing, then objects, then edits
   - What each stage stores and hands on; where each lesson sits
   - Two terms. A representation is the kind of data that stands for the scene. A splat is one soft, coloured, see-through ellipsoid, and a splat scene is a few hundred thousand to millions of them
3. **Four requests, four difficulties**
   - A japandi carpet under the bed; a multi-level shelf for the desk; a throw blanket on the sofa; "make it more lively and modern"
   - What each needs that a reconstruction does not give: a floor, a bounded support, a soft surface, an intent
   - The reference architecture in one picture: original scene (read only), object list, language model, geometry code, inserted objects, render and check, edit history
4. **Two layers: rebuilding and editing**
   - Reconstruction optimises appearance from images; it does not know what a sofa is
   - Editing adds identity, scale and rules on top (lessons 16 to 20)
   - Two hardware routes: a Mac without CUDA, or an NVIDIA machine. Which stages differ

**Derivation**

Depth from a sideways step: similar triangles give shift = f · b / Z. One line, worked with numbers.

**Named intuitions**
- `parallax-holds-depth` Depth hides in how much things shift. Breaks: A turning camera shifts nothing relative to anything else.
- `a-pipeline-of-files` Each stage is a file handed to the next. Breaks: Feed-forward models fold several stages into one network call.
- `rebuilding-is-not-understanding` A reconstruction knows colour, not objects. Breaks: Some methods train per-splat features, but those are an added layer.

**Figures**
- The chain, drawn once. Video, poses, representation, viewer, objects, edits, with the file between each pair and the lesson number.
- Reference architecture. Seven boxes, redrawn with more lit in lessons 16 to 20. The original scene is marked read only.
- The request ladder. Four requests as four rungs, each with the new capability it needs.

**Widgets**
1. **Walk past it (parallax).** Top view of a camera, a near chair and a far wall, with the camera image below. Modes: walk sideways and turn on the spot. Dragging the camera shows near and far shift differently, or not at all, which one picture cannot.
2. **Follow one request.** Pick one of the four requests and step through the architecture; each step shows the data that box reads and writes, from a hand-written example labelled as such.

**Code**
- In page: One ray, many points: project points at three depths through one camera and get the same pixel; Move the camera 10 cm and measure the pixel shift of a 1 m and a 5 m point; Find the bug: a turning camera used to estimate depth; The object list of a toy room as a Python dict: what an editor needs that pixels do not give.
- Offline: none.
- NumPy names this lesson introduces (for `taught.ts`): none beyond the baseline.

**Bug cell** `m01-turn-only`: Computes depth from the shift between two views where the camera only rotated. The baseline is zero, so the assert on a finite positive depth fails.
**How this goes wrong: Filming from one spot.** Symptom: Reconstruction fails or the room comes out as a flat shell. Cause: Standing in the middle and turning gives no parallax. Fix: Walk while you film; lesson 04 plans the path.

**In the wild (Vision): Rooms from photos, shipped.** Google has described an indoor pipeline: capture, recover poses, train one neural model per venue. Same chain as this course. (The CV course 08.2 covers it; one line and a link here.) Source: research.google/blog/reconstructing-indoor-spaces-with-nerf.

**Reading the paper:** none; no single paper carries this lesson.
**How a paper writes this:** NeRF: F_Θ : (x, d) → (c, σ). Decode: position and view direction in, colour and density out. It shows what "a representation" can look like on paper.
**Explain it back:** Why can a single photo not tell you how far the sofa is? Why does asking for a carpet need more than a good-looking reconstruction?
**Practical takeaway (decision):** Before you film, write down what you will ask of the scene. Viewing only needs the chain up to the representation; editing also needs scale, up and object labels. That choice decides how carefully you capture.

**Check yourself**
1. You film by standing in the doorway and turning. What will go wrong, and what do you do instead? (No parallax, so no depth. Walk so that the camera position changes and near things move against far things.)
2. A camera with f = 1500 px steps 10 cm sideways. How far does a point 1 m away shift, and a wall 5 m away? (150 px and 30 px. The wall gives five times less signal about its depth.)
3. Which of the four requests needs a soft surface, and why is that harder than the carpet? (The throw on the sofa: it must follow the sofa shape and fold, while a carpet is a flat rigid shape on a plane.)

**Further reading:** [Reconstructing indoor spaces with NeRF](https://research.google/blog/reconstructing-indoor-spaces-with-nerf/) (One shipped version of this chain with its capture rules) · [COLMAP tutorial](https://colmap.github.io/tutorial.html) (The capture and reconstruction stages from the tool people use)

**To verify before writing:** see the list for this lesson in `../OUTLINE.md`.

### 02 One object stored five ways: points, mesh, voxels, field, splats
- **Route:** `/course/02-five-ways-to-store-a-scene`
- **Chips:** point cloud, mesh, voxels, implicit field, splats, PLY
- **Goal:** Name the five representation families, say what each keeps and loses, and pick one for a task.
- **Time:** about 23 minutes. Risk: Low to medium
- **Opening question:** What does each representation keep, and what does it throw away?
- **Refresher:** (1) Lesson 01: a representation is the kind of data that stands for the scene; a splat is a soft ellipsoid. (2) A function can be stored as a table of values or as a rule that computes them.
- **Builds on:** 01
- **Related:** 06, 13
- **Background elsewhere:** Pixels to Worlds 08.1 Depth and point clouds · Pixels to Worlds 08.2 NeRF, splatting and feed-forward 3D
- **Four questions:** This lesson is the four questions, answered five times in one table.

**Sections**

1. **Points and meshes**
   - Point cloud: positions with colour or normals, no connectivity
   - Mesh: vertices, faces, UVs, materials; has a surface, supports texture and collision
   - Rendered by drawing points or rasterising triangles; differentiable with care at silhouettes
2. **Voxels: a grid that stores every cell**
   - Occupancy or signed distance per cell; dense grids, sparse grids, octrees
   - Memory grows with the cube of resolution, a surface only with the square
   - Easy to edit and to change topology
3. **Fields: a function you query**
   - Implicit field: ask at any point and get a number (distance, occupancy, density)
   - Compact and resolution-free to store; costs a query for every sample
   - The surface must be extracted (lesson 06) or ray marched (lesson 07)
4. **Splats, and what files are**
   - Gaussian splats: explicit soft primitives; no faces, centres are not a surface
   - The table: stored, rendered, differentiable, cost, for all five
   - PLY is a file container, not a representation: a cloud, a mesh and a splat scene can all be a .ply
   - gsplat is a training and rasterisation library, not a format

**Derivation**

Dense grid against surface: N = (L/h)^3 cells against about (L/h)^2 surface cells; halving h costs 8 times against 4 times. Worked for a 5 x 4 x 2.5 m room at 1 cm: 50 million cells, 200 MB at 4 bytes each.

**Named intuitions**
- `store-samples-or-a-rule` Store the values, or a rule that computes them. Breaks: Hybrids such as hash grids store both.
- `memory-follows-what-you-fill` Memory grows with what you fill: volume cubes, surfaces square. Breaks: Sparse grids and octrees break the cube law.
- `container-is-not-content` A file extension says how bytes are packed, not what they mean. Breaks: Some formats, like .splat, hold only one kind of content.

**Figures**
- One mug, five ways. The same object drawn as points, mesh, voxel grid, field slice and splats, same colours.
- The four-questions table. Five rows.

**Widgets**
1. **One shape, five ways.** A 2D outline of a mug shown as points, polyline mesh, pixels-as-voxels, signed distance field and soft blobs. One resolution slider drives all five; the readout shows numbers stored and error. Zooming shows which ones stay sharp.
2. **Ask it something.** The same five, with three questions: is this point inside, where does this ray hit, move this part. Each representation answers, fails or needs a conversion first.

**Code**
- In page: A circle as points, as a polyline, as an occupancy grid and as a signed distance function, drawn; Count stored numbers as resolution doubles: the cubic law in 3D; Write a tiny ASCII PLY header for a cloud and for a mesh; same extension, different elements; Find the bug: splat centres treated as the surface.
- Offline: Open a real .ply in a viewer and read its header with head.
- NumPy names this lesson introduces (for `taught.ts`): `np.exp`, `np.meshgrid`, `np.linalg.norm`, `np.floor`, `np.where`.

**Bug cell** `m02-centres`: Measures the width of a blob-made box from splat centres only. The assert against the true width fails because the blobs extend beyond their centres.
**How this goes wrong: Treating every PLY alike.** Symptom: A loader shows bare points or refuses the file. Cause: The attribute schema decides what the file is, not the extension. Fix: Read the header and look for faces, normals or scale and rotation properties.

**In the wild (Graphics): Splats that still open in old viewers.** The ratified glTF splat extension falls back to a point cloud in viewers that do not know it. Same data, a poorer representation. Source: KHR_gaussian_splatting README.

**Reading the paper:** none; no single paper carries this lesson.
**How a paper writes this:** DeepSDF clamped L1 loss on signed distance samples: |clamp(f(x), δ) − clamp(s, δ)|. Decode: learn a distance function, care only near the surface.
**Explain it back:** Why is a mesh better than a splat cloud for "put a shelf on this desk"? Why can two .ply files need completely different code?
**Practical takeaway (decision):** Choose the representation from the question you will ask it: looking (splats), collisions and support (mesh or boxes), fusing noisy depth (voxel distance field). A real product keeps more than one.

**Check yourself**
1. You halve the voxel size of a dense grid. What happens to memory, and to a mesh of the same surface? (Grid times 8; triangle count about times 4.)
2. Someone sends scene.ply. Name two things it could be and how you tell. (Point cloud, mesh or splat scene; read the header: a face element, or scale_, rot_ and opacity properties.)
3. Why is "gsplat file" not a thing? (gsplat is a library that trains and draws splats; the file is a PLY or another format it writes.)

**Further reading:** [PCL: the PCD file format](https://pointclouds.org/documentation/tutorials/pcd_file_format.html) (A point cloud format that is only a point cloud, a useful contrast with PLY) · [KHR_gaussian_splatting](https://github.com/KhronosGroup/glTF/blob/main/extensions/2.0/Khronos/KHR_gaussian_splatting/README.md) (A clean definition of what one splat stores)

**To verify before writing:** see the list for this lesson in `../OUTLINE.md`.

### 03 Frames, axis conventions and real-world scale
- **Route:** `/course/03-coordinates-and-scale`
- **Chips:** world and camera frames, up axis, handedness, quaternions, metres per unit
- **Goal:** Move a scene between tools without flipping it, and give it real metres from one measured length.
- **Time:** about 25 minutes. Risk: Medium to high. If over, move the format-specific flips (PLY to Y-up) to lesson 13, which already plans them.
- **Opening question:** Why does a correct reconstruction load upside down or the wrong size?
- **Refresher:** (1) Lesson 01: a camera drops distance; many views recover shape. (2) A rotation is a matrix with RᵀR = I and det +1 (Grids to Gradients 08). (3) A camera maps world to camera: X_c = R_c X + t_c (CV 01.1).
- **Builds on:** 01
- **Related:** 02, 05, 13, 18
- **Background elsewhere:** Pixels to Worlds 01.1 The camera model · Grids to Gradients 08 Orthogonal matrices · Grids to Gradients 09 Change of basis
- **Four questions:** Stored: a frame is not stored in most files; you store it yourself (up axis, handedness, metres per unit). Rendered: not applicable. Differentiable: not applicable. Cost: one tape measurement.

**Sections**

1. **Two frames: the room and the camera**
   - The world frame stays put; the camera frame moves with the phone. Same point, two sets of numbers
   - World-to-camera against camera-to-world; the camera centre is −R_cᵀ t_c, not t_c
   - Quaternions as four numbers for a rotation; order is (w, x, y, z) here and (x, y, z, w) in glTF
2. **Which way is up: conventions and flips**
   - OpenCV camera (y down, z forward) against OpenGL camera (y up, looks along −z): c2w_gl = c2w_cv · diag(1, −1, −1, 1)
   - World up differs: none in COLMAP, +Y in glTF and three.js, +Z in nerfstudio and Blender
   - Handedness: det = +1 is a rotation, det = −1 is a mirror and no quaternion can write it
   - SfM has no gravity: take three clicked floor points, build the normal, rotate it to +y
3. **Why video has no metres**
   - Make the room and the camera path twice as big: every pixel is identical
   - So SfM and most feed-forward models give shape and poses up to one unknown factor
   - A network that reports metres is a learned estimate, not a measurement
4. **Anchoring the scale with one known length**
   - κ = known length in metres / measured length in scene units
   - Apply it everywhere: points, camera centres, splat centres and sizes; K, images and rotations do not change
   - Measure a long thing (a door, a bed) and check against a second length; the relative error of the tape measurement is the relative error of every object you place
   - Record up axis, handedness and κ in a small sidecar file

**Derivation**

Scale cannot be seen: u = π(K(R_c X + t_c)) is unchanged when X and t_c are both multiplied by κ, because the perspective divide cancels it. This is the key derivation of Part 1.

**Named intuitions**
- `same-room-new-numbers` A change of frame renames points and moves nothing. Breaks: Handedness flips mirror the numbers, which looks like moving the room.
- `pixels-cannot-see-size` A dollhouse and a real room give the same video. Breaks: Depth sensors and known camera motion do carry size.
- `one-length-fixes-all` One measured length sets the size of everything. Breaks: It assumes the reconstruction is not warped; drift breaks that.

**Figures**
- Frames of the tools. The camera and world axes of OpenCV, OpenGL, nerfstudio, glTF drawn side by side.
- Doll room and real room. Two scenes, one identical image.

**Widgets**
1. **Load it in another tool.** The toy living room with one camera. Choose source and target convention; apply or forget each flip; the view shows upside down, behind the camera or mirrored, with the matrix and its determinant.
2. **Doll house or real room.** A scale slider resizes scene and camera path together while the rendered image stays fixed; then measure a door and watch κ turn units into metres, with a tape-error slider showing the effect on a shelf.

**Code**
- In page: World to camera and back; camera centre −Rᵀt; OpenCV to OpenGL camera-to-world, check det; Find the bug: a quaternion read as (x, y, z, w); Scale invariance: project X and κX with κ t, pixels match; Level and scale the room from three floor points and one door.
- Offline: none.
- NumPy names this lesson introduces (for `taught.ts`): `np.cross`, `np.diag`, `np.linalg.det`.

**Bug cell** `m03-quat-order`: Builds R from a (w, x, y, z) quaternion read as (x, y, z, w). The assert that a 90 degree yaw maps the x axis to −z fails.
**How this goes wrong: Upside down, mirrored or doll sized.** Symptom: The room loads on its head, furniture appears mirrored, or a shelf is as tall as the room. Cause: A convention applied twice or not at all, or scale units taken for metres. Fix: Write the source and target convention next to every transform; check det, one known point and one known length.

**In the wild (Graphics): File formats that disagree about up.** SPZ stores right-up-back (OpenGL); splat PLY files are typically right-down-front; GLB differs again. Converters exist to translate. Source: SPZ README.

**Reading the paper:** none; no single paper carries this lesson.
**How a paper writes this:** DUSt3R normalises pointmaps before comparing them (its regression loss divides by a scale factor). Decode: the network is graded on shape, not size.
**Explain it back:** Why can no amount of extra video tell you the room is 4 m wide and not 40 cm? What is the difference between rotating the scene and mirroring it?
**Practical takeaway (decision):** Settle three things before placing anything: which way is up, which handedness each tool expects, and metres per unit from a tape-measured length, checked with a second one. Refuse to place an object while scale is unconfirmed.

**Check yourself**
1. A door measures 1.30 units and is 2.00 m tall. The sofa measures 1.40 units. How long is it? (κ = 1.538 m per unit, so 2.15 m.)
2. You convert OpenCV poses for a three.js viewer and the room is upside down and behind you. What was missed? (The camera-axis flip diag(1, −1, −1, 1); and check the world up separately, because that flip changes only the camera frame.)
3. Your tape reading of the door is off by 2 percent. What happens to a 1 m shelf you place? (It is 2 cm off. Every length carries the same relative error.)

**Further reading:** [SPZ README, coordinate systems](https://github.com/nianticlabs/spz) (A short statement of which format uses which frame) · [Nerfstudio data conventions](https://docs.nerf.studio/quickstart/data_conventions.html) (Camera and world frames written out)

**To verify before writing:** see the list for this lesson in `../OUTLINE.md`.

---

## Part 2: From video to geometry

### 04 Capture path, blur, overlap, choosing frames
- **Route:** `/course/04-filming-and-picking-frames`
- **Chips:** capture path, motion blur, overlap, frame selection, coverage
- **Goal:** Plan a filming pass of a room and choose frames that give the later stages what they need.
- **Time:** about 24 minutes. Risk: Medium. Rolling shutter, HDR and capture apps stay out.
- **Opening question:** How should you film a room, and which frames should you keep?
- **Refresher:** (1) Lesson 01: depth comes from parallax, so the camera must move. (2) Lesson 03: f in pixels, depth Z in metres.
- **Builds on:** 01, 03
- **Related:** 05, 11, 15
- **Background elsewhere:** Pixels to Worlds 01.2 Calibration, color and back-projection · Pixels to Worlds 02.2 Features, homography and RANSAC
- **Four questions:** not a representation or method lesson.

**Sections**

1. **What the later stages need from your video**
   - Features to match: texture, not blank walls; avoid mirrors, glass, strong windows
   - Parallax: walk, do not only turn
   - Every surface seen from several directions; each point in at least 3 images
   - A still scene and steady light, exposure, focus and zoom
2. **Blur, in pixels**
   - Signal processing from scratch: a sharp edge is a fast change; blur averages neighbours and slows it
   - Rotation blur ≈ f · ω · t_exp; sideways blur ≈ f · v · t_exp / Z (derived from the pinhole, not quoted)
   - Turning is usually worse than walking; light indoors lengthens exposure
3. **A path through a living room and a bedroom**
   - Loops at two heights, closing on yourself; doorways between rooms walked both ways
   - Overlap of 70 percent or more is a guideline from object capture, not from rooms
   - What you do not film becomes a hole or a guess: under the bed, behind the sofa, the back of the shelf. Lesson 18 will ask about exactly those
4. **Choosing frames**
   - More frames is not better: near-duplicates cost time and add no parallax
   - Sharpness score: variance of a Laplacian (a second-difference filter), explained with a 1D picture
   - Pick the sharpest frame in each window; hold out every 8th for testing
   - Nerfstudio video processing targets 300 frames by default with sequential matching

**Derivation**

Blur length: differentiate u = f X/Z + c_x for a sideways move (gives f v / Z) and state the rotation case (f ω), each times t_exp.

**Named intuitions**
- `blur-is-travel-during-the-shutter` Blur is how far the image moves while the shutter is open. Breaks: Focus blur and rolling shutter are different effects.
- `sharp-means-fast-changes` Sharpness is how quickly brightness changes between neighbouring pixels. Breaks: Noise also changes quickly and can fool the score.
- `unseen-stays-unknown` What no frame saw, the reconstruction cannot know. Breaks: Learned models guess plausibly, which is not the same as knowing.

**Figures**
- A floor plan with a good and a bad path. The two rooms with camera positions and view wedges.
- A sharp edge, a blurred edge and their second differences. 1D curves over pixel position.

**Widgets**
1. **Blur budget.** Sliders for walking speed, turning speed, exposure, distance and focal length; a strip of shelf edges is smeared by the computed length.
2. **Paint the coverage.** Draw or pick a camera path on the floor plan; wall and furniture segments colour by how many views saw them and from how wide an angle. Holes appear under the bed.

**Code**
- In page: Blur length from the two formulas; Box-blur a 1D edge and watch the Laplacian variance fall; Find the bug: choosing frames by evenly spaced index; Pick the sharpest frame per window, then check parallax between picks; Split into train and test with every 8th frame.
- Offline: Extract frames from your own video with ffmpeg; run it and record the command (not yet run).
- NumPy names this lesson introduces (for `taught.ts`): `np.var`, `np.diff`, `np.convolve`, `np.argmax`.

**Bug cell** `m04-even-step`: Takes every nth frame and lands on a blurred one during a turn. The assert on a minimum sharpness of all picks fails.
**How this goes wrong: Holes, ghosts and floaters from capture.** Symptom: Soft patches, doubled edges, empty areas behind furniture. Cause: Motion blur, shallow focus, moved objects or changing exposure; surfaces never filmed. Fix: Lock exposure and focus, move slowly, revisit, and film the places you plan to edit.

**In the wild (Vision): A default that encodes the advice.** Nerfstudio turns a video into about 300 frames and matches them sequentially. Source: its video processing script.

**Reading the paper:** none; no single paper carries this lesson.
**How a paper writes this:** To choose: a verified line is needed. Candidate: the 3DGS test split statement (every 8th photo), though it is prose, not notation.
**Explain it back:** Why does turning fast hurt more than walking fast when you are far from things? Why can more frames make the result worse?
**Practical takeaway (decision):** Write a shot list: two loops per room at two heights, slow turns, locked exposure and focus, extra passes over the sofa, under the bed and the desk, and a short separate path kept only for testing.

**Check yourself**
1. f = 1500 px, you turn at 0.5 rad/s with a 1/60 s shutter. How many pixels of blur? (About 12.5 px: badly blurred for feature matching.)
2. Same camera, walking sideways at 0.3 m/s past a shelf 1 m away. Blur? (7.5 px; at 3 m it would be 2.5 px.)
3. The chatbot will be asked to put a carpet under the bed. What should you film? (The floor around and under the bed from low angles, otherwise that floor is a hole or a guess.)

**Further reading:** [COLMAP tutorial, capture guidelines](https://colmap.github.io/tutorial.html) (The short list of rules from the reconstruction tool) · [Apple: capturing photographs for object capture](https://developer.apple.com/documentation/realitykit/capturing-photographs-for-realitykit-object-capture) (Overlap and exposure advice (for objects, not rooms)) · [Nerfstudio: custom data](https://docs.nerf.studio/quickstart/custom_dataset.html) (From video to frames in one command)

**To verify before writing:** see the list for this lesson in `../OUTLINE.md`.

### 05 Camera poses: SfM and COLMAP, and feed-forward models
- **Route:** `/course/05-finding-the-cameras`
- **Chips:** SfM, bundle adjustment, COLMAP, transforms.json, feed-forward, licenses
- **Goal:** Get a pose for every frame, read the files that come out, and choose between optimisation and a feed-forward model.
- **Time:** about 27 minutes. Risk: High. Proposed split: 05 classical (sections 1 to 3) and 05B feed-forward (section 4). Without a new route, keep the feed-forward part to one table and one widget.
- **Opening question:** Where was the camera when each frame was taken?
- **Refresher:** (1) Lesson 03: pixels = π(K(R_c X + t_c)); poses are world-to-camera; size is unknown. (2) CV 03.1: two views of matched points give relative pose and points, up to scale. (3) Lesson 04: sharp frames with parallax.
- **Builds on:** 03, 04
- **Related:** 06, 11, 13
- **Background elsewhere:** Pixels to Worlds 03.1 Two-view geometry · Pixels to Worlds 03.2 Stereo, SfM and SLAM · Grids to Gradients 16B Gauss-Newton and Levenberg-Marquardt
- **Four questions:** Stored: per-image pose and intrinsics, and sparse points. Rendered: nothing; the check is reprojecting points. Differentiable: reprojection error, in poses, intrinsics and points. Cost: minutes to hours for optimisation, seconds on a large GPU for a network, with memory growing with frame count.

**Sections**

1. **From matches to cameras**
   - Features (a dot you can recognise again), matches, then two views fix relative motion (recap in three lines, link CV 03.1)
   - Incremental SfM: start with two, add one camera at a time, triangulate new points; global SfM solves poses together (GLOMAP, now inside COLMAP)
   - What makes it fail: textureless walls, changing light, reflections, pure rotation, weak overlap
2. **Bundle adjustment: the error that ties it together**
   - Predict where each 3D point should land, compare with where it was seen, move cameras and points until the gaps shrink
   - min Σ ρ(‖π(K(R_i X_j + t_i)) − p_ij‖²), with R_i, t_i the R_c, t_c of frame i and p_ij the seen pixel: ρ limits the pull of wrong matches
   - Non-convex, so it needs a good start; the answer is fixed only up to move, turn and resize (7 numbers)
3. **What COLMAP hands you**
   - sparse/0: cameras, images, points3D; world-to-camera, Hamilton (w, x, y, z); camera centre −R_cᵀ t_c
   - COLMAP puts the top-left pixel centre at (0.5, 0.5); this course uses (0, 0)
   - transforms.json: camera-to-world, OpenGL axes, plus a recorded applied_transform; training may re-centre and rescale again
   - Dense output and what reads which file
4. **One network call instead: feed-forward models**
   - DUSt3R: two images in, a 3D point per pixel in the first camera frame out; VGGT: many views in one pass
   - Published cost: VGGT on an H100 takes about 3 s and 21 GB for 100 frames, 9 s and 41 GB for 200
   - Table: licence, poses, metric or not, as of January 2027. Several strong checkpoints are non-commercial
   - Routes: COLMAP sparse runs without CUDA; feed-forward models are published with NVIDIA numbers

**Derivation**

Why bundle adjustment cannot fix size, position or orientation: a similarity applied to points and cameras leaves every residual unchanged (reuses lesson 03).

**Named intuitions**
- `reprojection-is-the-judge` A pose is right when the 3D points land where they were seen. Breaks: Small error with weak parallax can still hide a wrong depth.
- `every-error-pulls-a-spring` Bundle adjustment is many springs between predictions and observations. Breaks: The robust loss cuts springs that pull too hard.
- `guess-from-experience` A feed-forward model predicts geometry from what rooms usually look like. Breaks: It can be confidently wrong where training data was thin, and it does not verify itself.

**Figures**
- The pipeline and its files. Frames to matches to sparse points, with file names.
- Two routes. Optimisation loop against one forward pass.

**Widgets**
1. **Bundle adjustment you can watch.** A 2D room with a few cameras and points. Start from noisy poses, step the optimiser, watch the residual springs shorten; add one wrong match with the robust loss off and on; remove parallax and watch depth float.
2. **Which pose pipeline?.** Choose frames, texture, hardware, licence need and metric need; the table rows that survive are highlighted, each with its source.

**Code**
- In page: Reprojection error of a toy camera and points; Triangulate a point from two poses with the SVD (a black box here: it finds the best solution of a set of linear equations); Gauss-Newton on one camera position, three steps; Find the bug: t used as the camera position; Parse COLMAP images.txt and build transforms.json.
- Offline: Run COLMAP sparse on your frames (CPU or GPU); run VGGT or DA3 on an NVIDIA GPU. Neither run by us yet.
- NumPy names this lesson introduces (for `taught.ts`): `np.linalg.svd`, `np.linalg.solve`, `np.linalg.inv`.

**Bug cell** `m05-pose-direction`: Plots t as the camera position. The assert that the recovered camera centre matches the true one fails; the fix is −Rᵀt.
**How this goes wrong: A pose file read backwards.** Symptom: Cameras form a strange shape, or training gives fog. Cause: World-to-camera taken for camera-to-world, or OpenCV axes for OpenGL. Fix: Plot camera centres and view directions before training; they should trace your walking path.

**In the wild (Vision): Global SfM joined COLMAP.** COLMAP 4.0 (March 2026) merged GLOMAP as its global mapper. Source: COLMAP changelog.

**Reading the paper:** [DUSt3R (Wang et al., CVPR 2024)](https://arxiv.org/abs/2312.14132). Read: Sections 1 and 3: the pointmap and the loss. Skip: Training data and benchmark tables. Notation: Pointmap X is our per-pixel 3D point in camera 1. Key figure or equation: The loss with confidence weights (Eq. 4). Claim and evidence: One regression network can replace the chain of steps; check the benchmarks it reports and that output is up to scale.
**How a paper writes this:** DUSt3R Eq. 4: Σ C ℓ_regr − α log C. Decode: pixel errors weighted by confidence C, with a penalty so the network cannot claim no confidence everywhere. α here is a weight, not an opacity.
**Explain it back:** What does a large reprojection error tell you, and what does a small one not promise? Why do both COLMAP and most networks leave you without metres?
**Practical takeaway (decision):** Start with COLMAP sparse for a still, textured room; try a feed-forward model when frames are few or walls are blank, after checking its licence and whether its metres are real. Either way, plot the cameras.

**Check yourself**
1. Only 40 of 300 frames registered. Name two likely causes and what to look at. (Blur, blank walls, too little overlap or a turn without walking; view the unregistered frames and where the path breaks.)
2. A friend triples the scene and the camera translations. What happens to reprojection error? (Nothing: size is not observable.)
3. Your video has 2000 frames and a 24 GB GPU. Why might VGGT on all of them fail? (Memory grows with frame count (41 GB at 200 frames in the published table); subsample or use a sliding-window variant.)

**Further reading:** [COLMAP tutorial](https://colmap.github.io/tutorial.html) (The steps and their failure cases) · [DUSt3R](https://arxiv.org/abs/2312.14132) (The paper that made the pointmap idea popular)

**To verify before writing:** see the list for this lesson in `../OUTLINE.md`.

### 06 Dense depth, TSDF fusion, marching cubes, Poisson
- **Route:** `/course/06-building-a-surface`
- **Chips:** depth maps, TSDF, marching cubes, Poisson, plane fit, sampling
- **Goal:** Turn posed depth maps into one mesh, know what each method assumes, and find the floor in it.
- **Time:** about 26 minutes. Risk: Medium to high. Poisson stays a picture and one paragraph; the derivation is only the average.
- **Opening question:** How do noisy depths from many views become one surface?
- **Refresher:** (1) CV 01.2 and 08.1: a depth map plus K back-projects to a point cloud; Z is along the optical axis. (2) Lesson 05: every frame has a pose. (3) Lesson 02: a signed distance field is a function; a mesh is triangles.
- **Builds on:** 03, 05
- **Related:** 02, 12, 18
- **Background elsewhere:** Pixels to Worlds 08.1 Depth and point clouds · Pixels to Worlds 03.2 Stereo, SfM and SLAM · Grids to Gradients 12B Using the SVD
- **Four questions:** Stored: a signed distance and a weight per voxel, then vertices and faces. Rendered: triangles. Differentiable: not in the classical pipeline. Cost: voxel count, seconds to hours.

**Sections**

1. **Dense depth: a distance for every pixel**
   - Sparse points are too few for a surface
   - Multi-view stereo searches along each ray for the depth where neighbouring views agree; networks predict depth directly
   - Depth is noisy, has holes and disagrees between views
2. **Averaging in a grid: TSDF fusion**
   - Each voxel stores how far it is in front of or behind the surface, cut off at ±μ_t
   - Running average: D ← (W·D + w·d) / (W + w), W ← W + w
   - The surface is where D crosses zero; assumes known poses
   - Thin things and sharp corners thicken or round
3. **From the grid or the points to triangles**
   - Marching squares, then cubes: find sign changes, put a vertex at p0 + f0/(f0 − f1) · (p1 − p0)
   - Poisson: from oriented normals, find the inside/outside function whose gradient matches them; watertight, and it invents surface where nothing was seen
   - Sampling points from a mesh in proportion to triangle area (needed by lesson 15)
4. **Find the floor: planes**
   - A plane is nᵀX + d = 0
   - RANSAC then least squares (recap CV 02.2); floaters tilt a plain fit
   - The floor plane gives up and the support for lesson 18. An oriented box (centre, size, yaw) is the cheapest stand-in for one object
   - Routes: depth from COLMAP dense needs CUDA; Open3D fusion does not

**Derivation**

The running average is the weighted least-squares estimate of one voxel distance: minimise Σ w_k (D − d_k)².

**Named intuitions**
- `average-the-distances-not-the-points` Average signed distances in fixed places and noise cancels. Breaks: Wrong poses shift whole maps; averaging then blurs.
- `the-surface-is-the-zero-crossing` The surface sits where the sign flips. Breaks: Unobserved voxels have no sign and make holes.
- `normals-say-which-side-is-out` Oriented normals are enough to rebuild a solid. Breaks: Open surfaces and gaps get closed whether or not that is right.

**Figures**
- One ray through voxels. Signed distances and truncation along a ray.
- Three meshes of the same chair back. TSDF, Poisson, ground truth.

**Widgets**
1. **Fuse depth in 2D.** A room slice seen by moving depth cameras. Add views one at a time; voxels colour by D, the zero line appears; sliders for noise, μ_t and voxel size; a thin shelf board shows the failure. Marching squares vertices are drawn on the crossing.
2. **Find the floor.** Points of floor plus furniture plus floaters; compare least squares with RANSAC and watch the plane and the up vector tilt.

**Code**
- In page: TSDF update on a row of voxels, three noisy measurements; Marching squares on one cell; Fit a plane with a short RANSAC and an SVD; Sample points on triangles by area; Find the bug: averaging without weights or truncation.
- Offline: Open3D TSDF integration and Poisson on a real depth set (not run).
- NumPy names this lesson introduces (for `taught.ts`): `np.sign`, `np.cumsum`, `np.searchsorted`, `np.argsort`.

**Bug cell** `m06-unweighted`: Replaces the running average with D = (D + d) / 2, so the latest view dominates. The assert against the three-view mean fails.
**How this goes wrong: Bubbles, bridges and fat shelves.** Symptom: Surfaces bridge a gap under the bed, or a thin board doubles in thickness. Cause: Poisson closes unseen areas; TSDF truncation exceeds the thickness. Fix: Trim low-support faces, lower μ_t and voxel size, or keep the sparse truth and model thin objects as boxes.

**In the wild (Robotics): Real-time fusion from a depth camera.** KinectFusion tracked and fused 640 x 480 depth at 30 Hz with a TSDF. Source: the ISMAR 2011 paper.

**Reading the paper:** [Curless and Levoy, 1996](https://graphics.stanford.edu/papers/volrange/volrange.pdf). Read: The fusion section and Figure 3; Section 7 for limits. Skip: Run-length encoding and hole filling. Notation: Their D(x) and W(x) are our D and W. Key figure or equation: Figure 3: signed distances and weights along a ray. Claim and evidence: Averaging signed distances gives a good surface; the evidence is scanned statues, with thin structures as a stated weakness.
**How a paper writes this:** Curless and Levoy Eq. 1: D(x) = Σ w_i(x) d_i(x) / Σ w_i(x). Their w_i is a confidence weight, not the compositing weight of lessons 07 and 10.
**Explain it back:** Why average distances in a grid rather than merge the point clouds? What does Poisson do where you never filmed, and why can that mislead a placement check?
**Practical takeaway (decision):** For editing you need a floor, walls and a few support surfaces, not a perfect mesh: fit planes and boxes first, and build a TSDF mesh only where something must collide or drape.

**Check yourself**
1. A voxel has D = 0.02 with W = 3. A new view says d = −0.02 with w = 1. New D? ((3·0.02 − 0.02) / 4 = 0.01.)
2. Edge values f0 = 0.03 and f1 = −0.01. Where is the vertex? (Three quarters of the way from p0 to p1.)
3. Your mesh shows floor under a bed that was never filmed. Where did it come from, and do you trust it? (Poisson or hole filling closed it. Treat it as a guess.)

**Further reading:** [Curless and Levoy](https://graphics.stanford.edu/papers/volrange/volrange.pdf) (The source of TSDF fusion) · [Poisson surface reconstruction](https://hhoppe.com/poissonrecon.pdf) (Why normals are enough) · [KinectFusion](https://www.microsoft.com/en-us/research/wp-content/uploads/2016/02/ismar2011.pdf) (The same idea in real time)

**To verify before writing:** see the list for this lesson in `../OUTLINE.md`.

---

## Part 3: Learned scenes

### 07 Radiance fields and volume rendering
- **Route:** `/course/07-nerf`
- **Chips:** radiance field, transmittance, compositing weights, positional encoding, sampling
- **Goal:** See a scene as a function queried along rays, and own the weight w_i = α_i T_i that splats reuse.
- **Time:** about 25 minutes. Risk: Medium. The ODE derivation stays in CV 08A.
- **Opening question:** How can a function that you query along rays be a scene?
- **Refresher:** (1) Lesson 02: a field is a rule you query. (2) Lesson 05: each pixel of a posed frame is a known ray. (3) CV 08.2 gave the NeRF sum in one line; this lesson builds it from the picture.
- **Builds on:** 02, 05
- **Related:** 08, 10
- **Background elsewhere:** Pixels to Worlds 08.2 NeRF, splatting and feed-forward 3D · Pixels to Worlds 08A Differentiable rendering (advanced) · Pixels to Worlds 02A.1 Fourier and aliasing (advanced)
- **Four questions:** Stored: network weights, about 5 MB. Rendered: a ray march per pixel. Differentiable: the whole path from pixel error to weights. Cost: 1 to 2 days of training on a V100 and about 30 s per frame in the original.
- **New compared with the CV course:** CV 08.2 states the sum and assigns NeRF sections 3, 4, 5.1, part of 5.2 and 6.4. CV 08A derives it from the absorption ODE and has a one-ray widget and an encoding widget. New here: the weights are built from "chance the ray gets this far" with no ODE; where samples go (coarse then fine, section 5.3); positional encoding as a signal-processing picture from zero; why the geometry is noisy; the measured cost; and the same weights reused for splats. The ODE derivation is linked, not repeated.

**Sections**

1. **A scene as a question you can ask anywhere**
   - F_Θ(x, d) → (c, σ); density depends on position only, colour also on direction
   - Train by rendering pixels and comparing with photos; one network per scene
   - Conditions: still scene, known poses, steady exposure, near and far bounds
2. **One ray: how much light gets through**
   - α_i = 1 − exp(−σ_i δ_i): the share stopped by one segment
   - T_i = Π_{j<i}(1 − α_j): the chance of reaching segment i (transmittance)
   - w_i = α_i T_i and C = Σ w_i c_i; the weights plus what gets through sum to 1
3. **Detail and where to sample**
   - A plain network draws smooth things; feeding sines and cosines of rising frequency gives it fine detail, L = 10 for position and 4 for direction
   - What frequency means, with pictures
   - Coarse pass, then put fine samples where the weights are (64 plus 128)
4. **What it costs, and what it does not give**
   - 4096 rays per step, 100k to 300k steps, slow rendering
   - Noisy geometry from thresholding density, fewer views hurt, thin structures missed (mip-NeRF 360)
   - No NeRF is a voxel grid: the memory is small, the queries are the bill

**Derivation**

Two segments by hand, then the product form: w_i = α_i Π_{j<i}(1 − α_j), with α_i = 1 − exp(−σ_i δ_i). Fold: why exp (slicing a segment into many thin ones).

**Named intuitions**
- `light-survives-or-stops` A ray is a walk in which light either stops here or goes on. Breaks: Real light also scatters sideways; this model does not.
- `weights-are-where-the-pixel-came-from` The weights say which depth painted the pixel. Breaks: A smeared weight means depth is uncertain or the surface is soft.
- `detail-needs-fast-inputs` A smooth network needs fast-changing inputs to draw fine detail. Breaks: Too high a frequency gives noise between views.

**Figures**
- A ray with density, transmittance and weight curves. Three aligned plots over depth.
- With and without encoding. A 1D signal fitted by a small network both ways.

**Widgets**
1. **Push a ray through the sofa.** Drag density blobs (air, glass, sofa, wall) along one ray; bars show α, T, w and the resulting pixel swatch. Sample count slider; a thin blob can be missed.
2. **Where should samples go?.** Uniform against coarse-then-fine on the same ray with a fixed budget; error against a dense reference.

**Code**
- In page: α from density and spacing; Weights with np.cumprod and the sum-to-one check; Find the bug: transmittance that includes the current sample; Fit a 1D stripe with raw x and with sines (least squares on fixed features, not a network); Resample from the weights.
- Offline: A small PyTorch NeRF or nerfstudio nerfacto on an NVIDIA GPU (not run). A Mac route was not researched.
- NumPy names this lesson introduces (for `taught.ts`): `np.cumprod`, `np.linalg.lstsq`, `np.interp`.

**Bug cell** `m07-off-by-one`: Uses cumprod including sample i for T_i. The assert that an opaque first sample returns its own colour fails (the pixel goes dark).
**How this goes wrong: Thin things vanish.** Symptom: Chair legs and shelf edges flicker or disappear. Cause: No sample landed inside them, or the near and far bounds are wrong. Fix: More or better placed samples, tighter bounds.

**In the wild (Graphics): The same sum draws splats.** The glTF splat specification composites colour with the same front-to-back weights. Source: KHR README, Splat Composition.

**Reading the paper:** [NeRF (Mildenhall et al., ECCV 2020)](https://arxiv.org/abs/2003.08934). Read: Sections 3, 4, 5.1, 5.2 and 5.3; ablation 6.4 with Figure 4. CV 08.2 assigned all but 5.3. Skip: Related work (section 2) and dataset comparisons. Notation: Their T_i and α_i = 1 − exp(−σ_i δ_i) are ours. Key figure or equation: Figure 4: remove encoding or view dependence and the image degrades. Claim and evidence: Photorealistic new views from posed photos; evidence is held-out views on synthetic and forward-facing scenes.
**How a paper writes this:** NeRF Eq. 3: Ĉ = Σ T_i (1 − exp(−σ_i δ_i)) c_i, T_i = exp(−Σ_{j<i} σ_j δ_j). Decode: the product of (1 − α_j) written as an exponential of a sum.
**Explain it back:** Why does an opaque sofa hide the wall behind it in this formula? Why is the NeRF file small but rendering slow?
**Practical takeaway (decision):** Do not pick the original NeRF for a room you want to edit or view live. Keep its idea (weights along a ray), and reach for splats to view and for a depth or surface method to measure.

**Check yourself**
1. Two samples each with σ = 2 and δ = 0.5. What are w_1, w_2 and what gets through? (α = 0.632: w_1 = 0.632, w_2 = 0.233, through = 0.135.)
2. A pixel has two separate peaks in its weights. What might it be looking at? (A semi-transparent surface, or an edge, or a floater in front of the wall.)
3. Your NeRF renders sharp but its mesh is bumpy. Why can both be true? (Training rewards the pixel, not where exactly density sits; a threshold on density is a noisy surface.)

**Further reading:** [NeRF paper](https://arxiv.org/abs/2003.08934) (Figure 4 is worth the visit) · [mip-NeRF 360](https://arxiv.org/abs/2111.12077) (Its limitations section shows what a strong field still misses)

**To verify before writing:** see the list for this lesson in `../OUTLINE.md`.

### 08 Hash grids, tri-planes, and neural SDFs
- **Route:** `/course/08-grids-and-neural-surfaces`
- **Chips:** hash grid, tri-plane, Plenoxels, TensoRF, SDF, NeuS, VolSDF
- **Goal:** Know the two things done to NeRF, faster training by moving memory into grids and cleaner surfaces by modelling distance, and choose accordingly.
- **Time:** about 27 minutes. Risk: High: two topics. Proposed split: 08A grids (sections 1 and 2) and 08B neural surfaces (sections 3 and 4). Without a new route, cut TensoRF to two sentences and the dataset family to a note.
- **Opening question:** How do you make a field train fast, and give it a clean surface?
- **Refresher:** (1) Lesson 07: a network queried along rays, weights w_i = α_i T_i, slow to train. (2) Lesson 06: signed distance, zero crossing, marching cubes. (3) Lesson 02: memory of dense grids grows with the cube.
- **Builds on:** 06, 07
- **Related:** 12
- **Background elsewhere:** Pixels to Worlds 08.2 NeRF, splatting and feed-forward 3D · Pixels to Worlds 08A Differentiable rendering (advanced)
- **Four questions:** Stored: grid or plane features plus a small network (Instant-NGP, TensoRF), values only (Plenoxels), or a distance network (NeuS, VolSDF). Rendered: ray march. Differentiable: features, values or distance network. Cost: from minutes (grids) to half a day (neural SDF).
- **New compared with the CV course:** CV 08.2 names hash grids once; CV 08A describes them, tri-planes and sphere tracing. New here: why a lookup beats a network pass, the published time and size numbers, the SDF-to-density conversions of NeuS and VolSDF, and which methods learn from a dataset against one scene.

**Sections**

1. **Move the memory out of the network**
   - A deep network spends every query recomputing; a grid looks the answer up and interpolates
   - Plenoxels: a sparse voxel grid of density and a few view-dependent colour coefficients per voxel (spherical harmonics, explained in lesson 09), no network at all
   - The price is memory: 2.1 GB for Plenoxels in a later published comparison
2. **Squeeze the grid: hashes, planes and factors**
   - Hash grid: several resolutions, each cell hashed into a fixed table, h(x) = (⊕ x_i π_i) mod T, where π_i are large primes (not the projection π) and T is the table size, a small MLP on top; collisions are left to training
   - Tri-planes and TensoRF: describe a volume by planes and lines (a few factors)
   - Published times and sizes, with their hardware; grainy noise from collisions
3. **Store distance, get a surface**
   - A signed distance field says how far and on which side; its zero set is the surface
   - VolSDF: σ = α Ψ_β(−d); NeuS: opacity from how a sigmoid of the SDF drops between two samples
   - The eikonal loss (‖∇f‖ − 1)² keeps it an actual distance; extract with lesson 06
4. **Two different families with similar names**
   - DeepSDF and Occupancy Networks learn shapes from 3D data across a dataset; NeuS and VolSDF fit one scene from photos
   - Limits: textureless areas, no zero-thickness or open surfaces, 12 to 16 hours per scene

**Derivation**

Why NeuS weights peak at the zero crossing: along a ray entering a surface, α_i = max((Φ(f_i) − Φ(f_{i+1})) / Φ(f_i), 0) is large only where Φ drops, that is where f changes sign.

**Named intuitions**
- `look-it-up-instead-of-computing` Spend memory to save computation. Breaks: Large grids stop fitting in memory and overfit with few views.
- `collisions-are-tolerable` Points that share a table slot are rarely both important. Breaks: Fine grain noise shows where they are, mostly on surfaces.
- `distance-gives-a-surface` A distance field names exactly one surface; density does not. Breaks: An SDF cannot represent a sheet with no inside.

**Figures**
- Where the numbers live. Network, dense grid, hash table, three planes, side by side.
- Density against SDF along a ray. Curves and the weights each produces.

**Widgets**
1. **Hash table pressure.** A 2D image stored in multi-resolution hashed grids: slide the table size T and levels, see collisions and error. (CV 08A plans a similar capacity widget; this one shows the multi-level rescue, with no positional-encoding mode.)
2. **From distance to density.** A 1D ray through a sofa surface: slide the sharpness and watch VolSDF or NeuS weights narrow onto the zero crossing.

**Code**
- In page: Bilinear lookup in a grid; Hash cells into a small table and count collisions; NeuS α from SDF samples; Find the bug: an SDF with the wrong sign; Gradient length of a learned distance by finite differences.
- Offline: Instant-NGP or nerfstudio runs need an NVIDIA GPU; not run. A Mac route was not researched.
- NumPy names this lesson introduces (for `taught.ts`): `np.bitwise_xor`, `np.mod`, `np.gradient`, `np.tanh`.

**Bug cell** `m08-sdf-sign`: Uses +d where the Laplace CDF needs −d, so density is high in free air. The assert that the weight peak is at the surface fails.
**How this goes wrong: Clean render, grainy or wrong surface.** Symptom: Speckled mesh, or a missing thin panel. Cause: Hash collisions; or an SDF asked to hold an open or zero-thickness surface. Fix: Larger table or smoothing; model thin things another way.

**In the wild (Vision): Minutes instead of a day.** Instant-NGP and TensoRF made per-scene fields a minutes-long job, and TensoRF-CP fits in under 4 MB. Sources: their papers.

**Reading the paper:** [Instant-NGP (Müller et al., SIGGRAPH 2022)](https://arxiv.org/abs/2201.05989). Read: Sections 1, 3, 5.4 and 6. Skip: Section 4 (implementation) and the gigapixel and SDF applications. Notation: Their T is a table size here, not transmittance. Key figure or equation: The multiresolution hash figure. Claim and evidence: Same quality in a fraction of the time, measured on an RTX 3090, with grain from collisions stated.
**How a paper writes this:** VolSDF: σ(x) = α Ψ_β(−d(x)). Decode: density is a smoothed step of minus the distance; α here is a maximum density, not a compositing alpha.
**Explain it back:** Why does a hash grid train faster than a big network? Why can NeuS give a cleaner mesh than thresholding NeRF density?
**Practical takeaway (decision):** Need views fast: grid-based fields or, better, splats. Need a clean mesh of one object and can wait hours: a neural SDF. For a whole room with thin furniture, depth fusion plus planes is the cheaper start.

**Check yourself**
1. Two far-apart points hash to the same slot. Why does the model often survive? (Training serves the one with larger gradients (the visible one), and other levels and the MLP disambiguate.)
2. You need a surface for collision. Would you threshold NeRF density or train an SDF, and what does the second cost? (The SDF, cleaner but 12 to 16 hours on published hardware; for a floor, fit a plane instead.)
3. Is DeepSDF a way to reconstruct your living room from video? (No. It learns a family of shapes from 3D data.)

**Further reading:** [Instant-NGP](https://arxiv.org/abs/2201.05989) (The hash grid) · [NeuS](https://arxiv.org/abs/2106.10689) (Section 3.1 and Figure 2 for the SDF weights)

**To verify before writing:** see the list for this lesson in `../OUTLINE.md`.

---

## Part 4: Gaussian splatting

### 09 One Gaussian: mean, covariance, opacity, color, projection
- **Route:** `/course/09-one-splat`
- **Chips:** Gaussian, covariance, quaternion, spherical harmonics, projection
- **Goal:** Read the stored numbers of one splat and predict its ellipse and colour on screen.
- **Time:** about 28 minutes. Risk: Medium to high because of spherical harmonics. If over, cut the third widget to a static figure (still two widgets).
- **Opening question:** What is one splat, and what does it look like on screen?
- **Refresher:** (1) Lesson 02: splats are soft explicit primitives. (2) Lesson 03: rotations, (w, x, y, z), world-to-camera. (3) A symmetric matrix stretches along perpendicular axes (Grids to Gradients 11).
- **Builds on:** 02, 03
- **Related:** 07, 10, 13
- **Background elsewhere:** Pixels to Worlds 08.2 NeRF, splatting and feed-forward 3D · Pixels to Worlds 08A Differentiable rendering (advanced) · Grids to Gradients 11 Symmetric matrices · Grids to Gradients 14 The derivative is a linear map
- **Four questions:** Stored: μ (3), log scale (3), quaternion (4), opacity logit (1), colour coefficients (48 at degree 3): 59 numbers. Rendered: a 2D ellipse with a soft falloff. Differentiable: all of them. Cost: 236 bytes per splat as floats.
- **New compared with the CV course:** CV 08.2 gives one bullet. CV 08A states Σ and Σ' and plans a projected-ellipse widget. New here: the Gaussian from zero, building Σ by hand from stretch and turn, why the file stores logs and logits, spherical harmonics from a picture, where the ellipse approximation breaks, and the 0.3 px² the reference code adds.

**Sections**

1. **A soft ellipsoid**
   - 1D bell curve first, then 2D, then 3D: G(x) = exp(−½ (x−μ)ᵀ Σ⁻¹ (x−μ)), peak 1
   - Σ says how far it spreads in each direction
   - Build it as stretch then turn: Σ = R S Sᵀ Rᵀ, S = diag(s), s = standard deviations along the splat axes
2. **What the file stores and what the renderer uses**
   - The optimiser moves free numbers: ℓ = ln s, opacity logit o, unnormalised q
   - The renderer applies s = exp(ℓ), α̂ = sigmoid(o), q / ‖q‖
   - Optimising Σ directly could make an impossible shape; s and q cannot
3. **Colour that depends on where you look from**
   - Spherical harmonics: fixed bumps on the sphere, mixed with learned weights
   - Degree d needs (d+1)² weights per channel: 1, 4, 9, 16
   - rgb = 0.5 + 0.28209·SH0 for the base term; baked light, not a material, so it does not relight
4. **Projecting it onto the screen**
   - A linear map of a Gaussian is a Gaussian: Σ → A Σ Aᵀ
   - Perspective is not linear, so use its Jacobian J at the centre: Σ' = J R_c Σ R_cᵀ Jᵀ, 2 × 2
   - First-order: poor for large, near or far-off-axis splats; the reference code adds 0.3 px² to both diagonal terms

**Derivation**

(1) Σ from stretch and turn. (2) A linear map of a Gaussian gives A Σ Aᵀ, so J R_c Σ R_cᵀ Jᵀ.

**Named intuitions**
- `covariance-is-stretch-then-turn` A splat shape is a ball stretched along three axes and then turned. Breaks: Two equal scales make the axis directions arbitrary.
- `optimise-free-numbers` Train unconstrained numbers and squash them into valid ranges. Breaks: Logs and logits make steps uneven in the value you care about.
- `colour-per-direction` A splat has a small lookup from viewing direction to colour. Breaks: Sharp mirror reflections need far higher degree than is stored.
- `flatten-near-the-centre` Near its centre, perspective is almost a stretch, so an ellipsoid projects to an ellipse. Breaks: Big or close splats bend, and the ellipse is wrong.

**Figures**
- Bell curve, ellipse, ellipsoid. One idea in three dimensions.
- The 59 numbers. One row, colour dwarfing the rest.
- Spherical harmonic bumps. Degrees 0 to 2 as signed blobs on a circle.

**Widgets**
1. **Build one splat.** Sliders for the three log scales, a rotation and the opacity logit; shows the ellipsoid, R, Σ and the raw against activated values. (The flagship room in lesson 10 then lets you open real ones.)
2. **When the ellipse lies.** Points sampled from the 3D Gaussian, projected exactly, over the Jacobian ellipse. Move it close, to the edge of the frame or make it large and watch them part.
3. **Colour from where you stand.** A 2D version with circular harmonics: set a few coefficients and walk a camera around one splat.

**Code**
- In page: Quaternion to R, then Σ = R S Sᵀ Rᵀ; check symmetry and eigenvalues = s²; Activate raw values; Find the bug: scale used without exp; J by hand for one splat, checked by finite difference; Σ' and its ellipse axes.
- Offline: none.
- NumPy names this lesson introduces (for `taught.ts`): `np.log`, `np.linalg.eigh`, `np.outer`.

**Bug cell** `m09-no-exp`: Uses the stored log scale as a length. A value of −4.6 becomes a negative size, and the assert on the on-screen radius fails.
**How this goes wrong: Giant blobs or invisible splats.** Symptom: The scene is a fog of huge ellipses, or empty. Cause: Raw values used as activated ones, or a quaternion in the wrong order. Fix: Activate once at load; test with one splat whose answer you know.

**In the wild (Graphics): A format that keeps only the base colour.** The .splat format drops the higher spherical harmonics, so view-dependent colour is lost for a much smaller file. Source: antimatter15/splat converter.

**Reading the paper:** [3D Gaussian Splatting (Kerbl et al., 2023)](https://arxiv.org/abs/2308.04079). Read: Section 4. Skip: Appendix A unless you want gradients. Notation: Their W is our R_c (view rotation), their S our diag(s), their Σ' our screen covariance. Key figure or equation: Equations 5 and 6. Claim and evidence: An explicit covariance that stays valid under optimisation.
**How a paper writes this:** 3DGS Eq. 5: Σ' = J W Σ Wᵀ Jᵀ. Decode: rotate the shape into the camera, flatten with J, drop depth. Notation clash: their W is a rotation, not an image width.
**Explain it back:** Why store three scales and a quaternion and not the six numbers of Σ? Why does a splat change outline when you walk around it although it never changes in 3D?
**Practical takeaway (decision):** Treat a splat file as parameters, not geometry: activate before use, measure nothing from a single splat, and drop to lower colour degree first when you need smaller files.

**Check yourself**
1. Stored o = 0 and ℓ = −4.6. Opacity and size? (α̂ = 0.5, s ≈ 0.01 m (if the scene is in metres).)
2. A splat with s = (5, 1, 1) cm faces the camera at 2.5 m on the axis, long axis horizontal, f = 1000 px. Standard deviations on screen? (20 px by 4 px.)
3. How many colour numbers at degree 1, and what can it express? (12: a base colour plus a smooth tilt towards one direction per channel.)

**Further reading:** [3D Gaussian Splatting](https://arxiv.org/abs/2308.04079) (Section 4 is one page) · [Reference rasteriser forward.cu](https://github.com/graphdeco-inria/diff-gaussian-rasterization/blob/main/cuda_rasterizer/forward.cu) (The projection as code, including the 0.3. Non-commercial licence: read, do not copy)

**To verify before writing:** see the list for this lesson in `../OUTLINE.md`.

### 10 Tiles, sorting and alpha compositing
- **Route:** `/course/10-drawing-millions`
- **Chips:** compositing, depth sort, tiles, popping, real time
- **Goal:** Explain how one pixel gets its colour from many splats, why order matters, and what the renderer approximates to be fast.
- **Time:** about 24 minutes. Risk: Medium to high: the flagship widget is longer than an average one. Keep two widgets and time the page.
- **Opening question:** How do millions of splats become one image in real time?
- **Refresher:** (1) Lesson 09: each splat becomes a 2D ellipse with opacity falling off from its centre. (2) Lesson 07: w_i = α_i Π_{j<i}(1 − α_j).
- **Builds on:** 07, 09
- **Related:** 14, 16
- **Background elsewhere:** Pixels to Worlds 08.2 NeRF, splatting and feed-forward 3D · Pixels to Worlds 08A Differentiable rendering (advanced)
- **Four questions:** Stored: the splats, plus a sorted index rebuilt per view. Rendered: every visible splat, per tile, front to back. Differentiable: colour, opacity, position and shape receive gradients through the blend; the order itself does not. Cost: sort plus blending per pixel.
- **New compared with the CV course:** CV 08.2 says "sort per tile, blend front to back" and CV 08A composites three splats. New here: a whole room you can take apart, what breaks when the order is wrong, the global sort approximation and popping, tiles and early stop, and published speed and memory.

**Sections**

1. **One pixel, a stack of splats**
   - α_i = α̂_i · exp(−½ Δᵀ Σ'_i⁻¹ Δ), Δ = pixel minus projected centre; cut off at 3 standard deviations
   - C = Σ w_i c_i with w_i = α_i Π_{j<i}(1 − α_j), the same sum as lesson 07
   - Splats replace samples: no marching through empty space
2. **Order matters**
   - Back-to-front "over" and front-to-back weights give the same answer
   - Swap two layers and the colour changes
   - Sort key: depth of the splat centre, not per pixel, so intersecting splats are wrong and can pop when you turn
3. **Tiles make it fast**
   - 16 × 16 pixel tiles; cull what is outside the view
   - One entry per splat per tile, key = tile and depth, one radix sort on the GPU
   - Walk each tile front to back and stop when saturated
4. **What it costs**
   - Reference numbers on an RTX A6000: 134 fps and 734 MB for Mip-NeRF360 models; a workstation, not a phone
   - Popping, elongated splats and poorly observed areas are the stated limits
   - Viewing on a Mac or in a browser works without CUDA; browser viewers sort differently and approximate more

**Derivation**

Unroll "over" three times from the back and read off w_i = α_i Π_{j<i}(1 − α_j).

**Named intuitions**
- `each-layer-takes-its-share` Each splat takes a share of the light still left. Breaks: Real glass also bends light; this only adds colours.
- `order-is-part-of-the-picture` The same splats in another order are another picture. Breaks: Layers of the same colour hide the mistake.
- `sort-centres-not-pixels` One depth per splat is cheap and nearly right. Breaks: Large, crossing splats show it.
- `bin-then-blend` Give each small screen square only the splats that touch it. Breaks: A huge splat lands in every tile.

**Figures**
- A pixel stack. Three coloured layers with alphas and weights.
- Tile grid over ellipses. One splat in four tiles with four keys.

**Widgets**
1. **A room made of soft blobs (flagship).** Already built in widgets/splatRoom and shown above the skeleton. Three modes: look around, take it apart (recaps lesson 09), break the order (sorted, unsorted, frozen), with the stack under one pixel. Synthetic room, seeded, not reconstructed. Count it as long: allow about 5 minutes.
2. **Tiles and keys.** A coarse screen with a few ellipses: drag them, see which tiles each enters, the (tile, depth) keys, the sorted list and where a tile stops early. No overdraw heat map: lesson 14 owns that.

**Code**
- In page: α of one splat at one pixel; Front to back with np.cumprod against back to front "over"; Find the bug: ascending sort fed into back-to-front blending; Bin ellipses into tiles and sort by (tile, depth); A tiny NumPy splat renderer for 50 splats, drawn.
- Offline: gsplat rasterisation needs CUDA; viewers such as Spark or viser run without it (viser on a Mac inferred). Not run.
- NumPy names this lesson introduces (for `taught.ts`): `np.lexsort`, `np.argsort`, `np.add`.

**Bug cell** `m10-sort-direction`: Sorts near to far and then blends as if far to near. The assert that the sofa hides the wall fails.
**How this goes wrong: Popping and wrong layering.** Symptom: Patches flip colour as you turn; something behind shows in front. Cause: One depth per splat centre, large overlapping splats, or a stale order. Fix: Re-sort on view change, split or prune very large splats.

**In the wild (Graphics): A browser viewer that skips sorts.** antimatter15/splat sorts on the CPU and reuses the order while the view has barely turned. Source: its main.js.

**Reading the paper:** [3D Gaussian Splatting (Kerbl et al., 2023)](https://arxiv.org/abs/2308.04079). Read: Section 6 and Section 7.4. Skip: Appendix C unless you are writing a renderer. Notation: Their α-blending is our w_i sum. Key figure or equation: The tile rasteriser description. Claim and evidence: Real time at 1080p (at least 30 fps) with stated approximations.
**How a paper writes this:** KHR_gaussian_splatting, Splat Composition: the front-to-back sum of colour times alpha times the product of (1 − alpha). Decode term by term; note glTF sorts by distance to the camera, Inria by view depth.
**Explain it back:** Why does drawing order change the colour of a pixel? What does the renderer approximate to stay fast, and what do you see when it bites?
**Practical takeaway (decision):** If a viewer shows popping or see-through patches, suspect ordering and very large splats before suspecting training. Choose the viewer by the device, and test by turning slowly around furniture edges.

**Check yourself**
1. Front: red, α = 0.6. Behind: blue, α = 0.5. Black background. Pixel? And swapped? (0.6 red + 0.2 blue. Swapped: 0.5 blue + 0.3 red.)
2. Why can a viewer stop blending a tile early? (Once the remaining transmittance is near zero, nothing behind can show.)
3. Two large splats cross like an X. What will you see and why? (One is wholly in front, and they swap abruptly when their centre depths cross: popping.)

**Further reading:** [3D Gaussian Splatting](https://arxiv.org/abs/2308.04079) (Sections 6 and 7.4) · [antimatter15/splat](https://github.com/antimatter15/splat) (A whole viewer small enough to read)

**To verify before writing:** see the list for this lesson in `../OUTLINE.md`.

### 11 Initialization, loss, densify and prune, MCMC
- **Route:** `/course/11-training-splats`
- **Chips:** SfM init, L1 + D-SSIM, Adam, densify, prune, MCMC, floaters
- **Goal:** Follow a training run, know which knob changes the splat count, and plan hardware.
- **Time:** about 26 minutes. Risk: High. Keep Adam to one paragraph with a link, SSIM to two sentences. If still over, split 11 (loss and heuristics) and 11B (floaters, MCMC, hardware).
- **Opening question:** How does training decide where splats go and how many there are?
- **Refresher:** (1) Lesson 05: SfM gives poses and sparse points. (2) Lesson 10: a pixel is Σ w_i c_i, and gradients flow to every splat on the ray. (3) Lesson 09: stored parameters are ℓ, o, q.
- **Builds on:** 05, 10
- **Related:** 04, 12, 14, 15
- **Background elsewhere:** Pixels to Worlds 08.2 NeRF, splatting and feed-forward 3D · Pixels to Worlds 08A Differentiable rendering (advanced)
- **Four questions:** Stored: parameters, and in training their gradients and two Adam averages each. Rendered: one training view per step. Differentiable: the parameters; adding and removing splats is not, so rules or noise do it. Cost: 6 to 42 minutes on an A6000 in the paper; memory can pass 20 GB.
- **New compared with the CV course:** CV 08.2 says "initialise from SfM, optimise, densify and prune" in one bullet; CV 08A shows the compositing gradient. New here: the reference rules with their numbers, the MCMC alternative with a fixed budget, why floaters appear, and the hardware and licence routes.

**Sections**

1. **Start from the sparse points**
   - One splat per SfM point, size from the nearest neighbours, opacity 0.1
   - Random start also works for synthetic scenes but is weaker
   - Bad poses cannot be repaired by training
2. **Render, compare, nudge**
   - L = (1 − λ) L1 + λ L_D-SSIM, λ = 0.2; SSIM compares brightness, contrast and pattern in small windows, and L_D-SSIM = 1 − SSIM turns that into a loss
   - Adam keeps two running averages per number: memory of the recent pull and of its size
   - ∂C/∂α_i = T_i (c_i − c_behind): a splat moves towards the colour it is missing
3. **Grow and cull: the heuristics**
   - Every 100 steps from 500 to 15,000: large position gradient means something is missing
   - Small splat: clone. Large (above 1 percent of scene extent): split in two, scale ÷ 1.6
   - Prune α̂ < 0.005; reset opacity every 3,000 so useless splats must earn their place again
   - Floaters: splats in empty space that explain one view; poses, blur, moving things and thin coverage invite them
4. **A budget instead: MCMC**
   - Treat splats as samples: Adam step plus noise, damped for opaque ones
   - Dead splats are moved onto live ones rather than cloned and pruned; you set the maximum count
   - Routes: gsplat or nerfstudio on CUDA (24 GB for paper quality in the Inria code); Brush trains on a Mac with Metal. Inria code is non-commercial, gsplat Apache 2.0

**Derivation**

The gradient of the over operator with respect to one α: ∂C/∂α_i = T_i (c_i − c_behind). (Same result as CV 08A, in two lines here, because it explains densification.)

**Named intuitions**
- `the-image-error-pulls-the-splats` Every parameter moves in the direction that reduces the pixel error. Breaks: It only sees the training views.
- `gradient-signals-a-gap` A splat that keeps being pulled around is covering too much or too little. Breaks: Noise and reflections also pull.
- `count-is-a-rule-not-a-gradient` Gradients move splats but cannot create them; a rule does. Breaks: MCMC blurs the line by moving dead ones.
- `floaters-explain-one-view` A floater is a cheap way to paint one photo. Breaks: Some haze is real: dust, glass, windows.

**Figures**
- Clone and split. Two cases drawn.
- The schedule. 30,000 steps with densify window, resets and counts.

**Widgets**
1. **Train splats on a picture.** A small 2D image of the living room fitted by 2D Gaussians with NumPy-style updates in the browser: toggle heuristics or a fixed MCMC budget; watch clones, splits, prunes and moves.
2. **Why a floater pays.** Two training cameras and a top view: place a splat in mid air and see that it lowers error in one view while a third camera shows it. Add views and watch the gain vanish.

**Code**
- In page: Fit a 1D signal with a few Gaussians by gradient steps (derivative written out); One Adam step and what it stores; Find the bug: split without shrinking; Clone, split and prune rules on an array of splats; An MCMC relocation step with a cap.
- Offline: Brush on a Mac, or gsplat simple_trainer and nerfstudio splatfacto on CUDA, on your own capture. Not run.
- NumPy names this lesson introduces (for `taught.ts`): `np.add`, `np.bincount`, `np.sum`.

**Bug cell** `m11-split-no-shrink`: Splits a large splat into two of the same size. The assert that the covered area does not grow fails.
**How this goes wrong: A cloud of floaters.** Symptom: Sharp from training views, hazy blobs from elsewhere. Cause: Wrong poses, blur, moved objects, views from too narrow a range. Fix: Fix capture and poses first; then prune, cap the count or regularise.

**In the wild (Graphics): Splat training without CUDA.** Brush trains on Metal, so the Mac route can run end to end. Source: its README.

**Reading the paper:** [3DGS section 5, then 3DGS as MCMC](https://arxiv.org/abs/2404.09591). Read: 3DGS Section 5, Figure 4, Algorithm 1; MCMC Sections 3.3 and 3.4. Skip: The MCMC appendix derivation. Notation: Their opacity o is our α̂. Key figure or equation: 3DGS Figure 4: clone against split. Claim and evidence: MCMC claims less sensitivity to initialisation at similar iteration cost (80 against 76 ms at 1M).
**How a paper writes this:** 3DGS Eq. 7: L = (1 − λ) L1 + λ L_D-SSIM. Decode: mostly pixel error, a little local structure. λ here is a mixing weight.
**Explain it back:** Why can gradient descent alone not add detail where there are no splats? Why do more training views kill floaters?
**Practical takeaway (decision):** Decide the splat cap from the target device first and train to it (MCMC or a budgeted trainer). Check the licence of the trainer before writing product code. When the result is hazy, go back to capture and poses.

**Check yourself**
1. A large splat has a high position gradient. What happens in the reference method, and why not clone? (Split into two smaller ones; it is covering too much, so another large copy adds no detail.)
2. You have a Mac without CUDA and 300 frames. Which route? (COLMAP sparse for poses, Brush for training, a Mac-capable viewer.)
3. The training views look right but a blob floats over the sofa from a new angle. How is that possible? (No training view sees it as wrong.)

**Further reading:** [3D Gaussian Splatting](https://arxiv.org/abs/2308.04079) (Section 5 and Algorithm 1) · [3DGS as MCMC](https://arxiv.org/abs/2404.09591) (The budgeted view of training) · [Brush](https://github.com/ArthurBrussee/brush) (Training on a Mac)

**To verify before writing:** see the list for this lesson in `../OUTLINE.md`.

### 12 Aliasing, surfaces, and anchored, dynamic or compressed variants
- **Route:** `/course/12-fixing-the-weak-spots`
- **Chips:** aliasing, Mip-Splatting, 2DGS, SuGaR, Scaffold-GS, dynamic, compression
- **Goal:** Match each weakness of plain splatting to the variant that addresses it, and to what that variant costs.
- **Time:** about 28 minutes. Risk: Very high: four topics, one of them signal processing from zero. Proposed split: 12A aliasing and surfaces (sections 1 and 2), 12B anchored, compressed and dynamic (3 and 4). Without a new route, cut dynamic to one paragraph, Scaffold-GS to one row, and leave compression detail to lesson 13.
- **Opening question:** Where does plain splatting fail, and what does each variant fix?
- **Refresher:** (1) Lesson 09: Σ and its screen version Σ'. (2) Lesson 11: splats are fitted to the training views. (3) Lesson 06: TSDF fusion of depth gives a mesh.
- **Builds on:** 06, 10, 11
- **Related:** 13, 14, 18
- **Background elsewhere:** Pixels to Worlds 02A.1 Fourier and aliasing (advanced) · Grids to Gradients D2 Fourier as a change of basis
- **Four questions:** Each variant changes what is stored (a filter size, flat disks, anchors and small networks, motion, codebooks) and what it costs; the table in the last section answers all four per variant.
- **New compared with the CV course:** CV 08.2 and 08A do not cover any of these variants. Sampling and aliasing are covered in CV 02A.1, which is advanced and linked, not assumed.

**Sections**

1. **Zooming breaks: aliasing**
   - From zero: a pixel takes one sample; detail finer than the pixel spacing turns into false patterns
   - Zoom out: thin splats shimmer. Zoom in: gaps and needle edges, and the 0.3 dilation no longer matches
   - Mip-Splatting: never let a splat be finer than the views could see (a 3D filter, Σ + v_f I), and blur by about one pixel on screen (Σ' + v_p I), where v_f and v_p are variances, renormalising brightness
2. **Soft blobs are not surfaces**
   - Centres and depth from splats are lumpy
   - SuGaR flattens splats, samples a level set and runs Poisson; 2DGS uses flat disks with depth and normal terms, then TSDF fusion (lesson 06)
   - Published Chamfer distance on DTU (the average gap between reconstructed and true surface, lower is better; lesson 15 gives the definitions): 3DGS 1.96, SuGaR 1.33, 2DGS 0.80; opaque surfaces assumed, glass fails
3. **Fewer or smaller: anchored and compressed**
   - Scaffold-GS: anchors on a grid, small networks generate splats per view; needs good initial points, weak on blank areas
   - Compaction (fewer splats) against compression (fewer bytes per splat)
   - Ideas: prune, quantise, codebooks, predict from neighbours. File formats are lesson 13
4. **Things that move, and what to pick**
   - Dynamic splats: tracked splats or a deformation field; the strong results use many synchronised cameras, which one phone video is not
   - Decision table: problem, variant, stored, cost, maturity
   - For our rooms: still scene, so surface and size variants matter, dynamic does not

**Derivation**

Variances add under Gaussian blur: Σ → Σ + v I, with the opacity factor sqrt(|Σ| / |Σ + v I|) keeping the total the same.

**Named intuitions**
- `a-pixel-cannot-see-smaller` Detail smaller than the sample spacing shows up as something else. Breaks: Averaging inside the pixel reduces it but does not bring detail back.
- `blurring-gaussians-adds-variances` Blur a Gaussian with a Gaussian and you get a wider Gaussian: variances add. Breaks: A real pixel is a box, not a Gaussian.
- `flatten-to-find-the-surface` Make splats thin disks and they can only explain a surface. Breaks: Glass, hair and foliage are not one surface.
- `fewer-or-smaller` You can store fewer splats or fewer bytes for each. Breaks: Anchored methods move cost from storage into per-view computation.

**Figures**
- Stripes sampled too coarsely. 1D signal, samples, false wave.
- Ball, disk and surface. Cross-sections.
- Variant table. Problem to method.

**Widgets**
1. **Zoom in, zoom out.** A row of thin splats drawn on a coarse pixel grid with a zoom slider; toggle none, 3D filter, 2D filter and see shimmer and gaps change.
2. **Balls or disks.** A 2D wall seen by a few cameras: compare depth read from round splats and from flat ones, then fuse them (lesson 06) and measure the error against the true wall.

**Code**
- In page: Sample a stripe pattern too coarsely and see the false wave; Convolve two Gaussians numerically: variances add; Find the bug: widening Σ without renormalising brightness; Flatten a splat and read its normal from the smallest axis; Quantise positions to 11 bits and measure the error.
- Offline: Mip-Splatting, 2DGS and SuGaR code need CUDA and carry their own licences: check each. Not run.
- NumPy names this lesson introduces (for `taught.ts`): none beyond the baseline.

**Bug cell** `m12-no-renormalise`: Adds v_f I and keeps the same peak, so the splat gains energy and the wall brightens. The assert on constant total weight fails.
**How this goes wrong: Good at training distance, bad elsewhere.** Symptom: Shimmer when walking back, gaps or needles up close. Cause: The sampling rate at view time differs from training. Fix: Anti-aliased training, views at several distances, or limit zoom in the viewer.

**In the wild (Graphics): Same scene, far fewer bytes.** The SPZ README reports files about 10 times smaller than PLY with minimal visual difference (their claim). Lesson 13 opens the format.

**Reading the paper:** [2D Gaussian Splatting (Huang et al., SIGGRAPH 2024)](https://arxiv.org/abs/2403.17888). Read: Sections 4 and 5 and Figure 12. Skip: Section 2 (related work). Notation: Their disks have two scales; our third scale is zero. Key figure or equation: Figure 12 (to confirm when writing). Claim and evidence: Better geometry than 3DGS on DTU at similar time; the limits they state are glass, texture-biased densification and over-smoothing.
**How a paper writes this:** Mip-Splatting 3D filter, Eqs. 8 and 9. The paper prints the added variance as s/ν̂ while the official code uses s/ν̂². Teach the code form, which has the right units, and say so.
**Explain it back:** Why can a splat scene look right from where you filmed and shimmer from across the room? What is the difference between making a scene compact and compressing it?
**Practical takeaway (decision):** Pick by the complaint: shimmer on zoom, use anti-aliased training; need geometry for placement, use a surface method or plane fits; file too big, prune before you quantise. Do not pick a dynamic method for a still room.

**Check yourself**
1. A splat of standard deviation 0.3 px gets a pixel filter of variance 0.25 px². New standard deviation? (sqrt(0.09 + 0.25) ≈ 0.58 px.)
2. You need the sofa surface to drape a blanket. Plain 3DGS centres or 2DGS plus fusion, and why? (2DGS plus fusion (or a plane and box proxy): centres of soft blobs are not a surface.)
3. A method shows 850 fps dynamic splats from 27 cameras. Does that transfer to your phone video? (No; the multi-camera setup supplies the constraints a single moving camera lacks.)

**Further reading:** [Mip-Splatting](https://arxiv.org/abs/2311.16493) (The aliasing pictures) · [2D Gaussian Splatting](https://arxiv.org/abs/2403.17888) (Splats that behave like surfaces) · [Survey on 3DGS compression and compaction](https://arxiv.org/abs/2407.09510) (The map of the size variants)

**To verify before writing:** see the list for this lesson in `../OUTLINE.md`.

---

## Timeline (`/timeline`)

Filled into `src/content/timeline.ts`, one entry per work. Left out: the six entries that METHODS.md section 6 item 14 lists as checked by publisher metadata only (SIFT, bundle adjustment, Photo Tourism, PMVS, Building Rome, COLMAP). Dates are first public (arXiv first version where there is one, else publication). H: the passage was read; M: publisher metadata only.

| When | Milestone | What | Lesson | Source | Conf |
|---|---|---|---|---|---|
| 1987 | Marching cubes | A way to turn a grid of values into triangles. | 06 | https://doi.org/10.1145/37401.37422 | M |
| 1996 | Volumetric fusion of range images (Curless and Levoy) | Averaging signed distances in a grid, the TSDF idea. | 06 | https://graphics.stanford.edu/papers/volrange/volrange.pdf | H |
| 1999 | SIFT features | Points that can be found again in another photo; journal version 2004. | 05 | https://doi.org/10.1109/ICCV.1999.790410 | M |
| 2000 | Bundle adjustment surveyed (Triggs et al.) | A modern synthesis of a much older method. | 05 | https://doi.org/10.1007/3-540-44480-7_21 | M |
| 2006 | Poisson surface reconstruction | A watertight surface from oriented points. | 06 | https://hhoppe.com/poissonrecon.pdf | H |
| 2006 | Photo Tourism | Structure from motion on internet photos. | 05 | https://doi.org/10.1145/1141911.1141964 | M |
| 2007 | PMVS | Patch-based multi-view stereo. | 06 | https://doi.org/10.1109/CVPR.2007.383246 | M |
| 2009 | Building Rome in a Day | Reconstruction from very large photo collections. | 05 | https://doi.org/10.1109/ICCV.2009.5459148 | M |
| 2011 | KinectFusion | Real-time depth-camera fusion into a TSDF. | 06 | https://www.microsoft.com/en-us/research/wp-content/uploads/2016/02/ismar2011.pdf | H |
| 2013 | Voxel hashing | Large-scale TSDF by storing only occupied blocks. | 06 | https://niessnerlab.org/papers/2013/4hashing/niessner2013hashing.pdf | H |
| 2016 | COLMAP | "Structure-from-Motion Revisited", the classical tool still in use. | 05 | https://doi.org/10.1109/CVPR.2016.445 | M |
| 2018 | Occupancy Networks | Shape as a learned inside or outside function. | 08 | https://arxiv.org/abs/1812.03828 | H |
| 2019 | DeepSDF | Shape as a learned signed distance function. | 08 | https://arxiv.org/abs/1901.05103 | H |
| 2020 | NeRF | A scene as a network queried along rays. | 07 | https://arxiv.org/abs/2003.08934 | H |
| 2021 | NeuS and VolSDF | Surfaces through volume rendering of signed distance. | 08 | https://arxiv.org/abs/2106.10689 | H |
| 2021 | mip-NeRF 360 | Radiance fields for unbounded 360 degree scenes. | 07 | https://arxiv.org/abs/2111.12077 | H |
| 2021 | Plenoxels | A radiance field in a sparse voxel grid with no network. | 08 | https://arxiv.org/abs/2112.05131 | H |
| 2022 | Instant-NGP and TensoRF | Grid-based fields that train in minutes. | 08 | https://arxiv.org/abs/2201.05989 | H |
| 2023 | 3D Gaussian Splatting | Explicit soft primitives, real-time rendering. | 09 | https://arxiv.org/abs/2308.04079 | H |
| 2023 | SuGaR, Mip-Splatting, Scaffold-GS | Surfaces, anti-aliasing and anchored splats. | 12 | https://arxiv.org/abs/2311.16493 | H |
| 2023 | DUSt3R | One network predicts 3D points for an image pair. | 05 | https://arxiv.org/abs/2312.14132 | H |
| 2024 | 2DGS and 3DGS as MCMC | Flat disks for geometry; a budgeted way to train. | 12 | https://arxiv.org/abs/2403.17888 | H |
| 2024 | GLOMAP | Global structure from motion; merged into COLMAP 4.0 in 2026. | 05 | https://colmap.github.io/changelog.html | H |
| 2025 | VGGT | Cameras, depth and points for many views in one pass. | 05 | https://arxiv.org/abs/2503.11651 | H |
| 2025 | D4RT | Feed-forward 4D from one video; CVPR 2026 best paper. | 05 | https://arxiv.org/abs/2512.08924 | H |
| 2026 | Splats in glTF | KHR_gaussian_splatting: release candidate in February, since ratified. | 13 | https://github.com/KhronosGroup/glTF/blob/main/extensions/2.0/Khronos/KHR_gaussian_splatting/README.md | H |

**Corrections to the source notes, to keep:** voxel hashing is 2013, not 2015 to 2017. SuGaR, Mip-Splatting and Scaffold-GS first appeared in November 2023. The stated weakness of NeRF geometry is noise, not blur. Plenoxels has no network. DeepSDF and Occupancy Networks learn from 3D data across a dataset; NeuS and VolSDF fit one scene from photos.

**To verify before writing:** origins of photogrammetry (19th century) and of bundle adjustment (1950s): no primary source, so the timeline starts in 1987. Exact ratification date of the glTF extension. Entries marked M: re-read before describing contents.
