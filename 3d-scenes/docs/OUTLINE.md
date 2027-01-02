# Outline: Frames to Spaces

Twenty lessons in six parts on 3D reconstruction and neural scene representations for AI engineers: how a scene is stored, rebuilt, rendered and shipped, from classical geometry through NeRF to Gaussian splatting, and then how to edit one by chatting with it. Engineering first, with enough theory to say why each method works. Every lesson ends in a decision.

**Detailed spec:** [parts 1 to 4 and the timeline](outline/parts-1-4.md) · [parts 5 and 6](outline/parts-5-6.md). Notation: [CONVENTIONS.md](CONVENTIONS.md), which overrides both. Facts and their confidence: `research/`. Lesson entries live only in the two part files.

## Running example
You film a living room and a bedroom on a phone, rebuild them, then ask for changes: a carpet under the bed, a multi-level shelf for the desk, a throw blanket on the sofa, "make it more lively and modern". Every demo scene in the pages is synthetic and says so.

## Reference architecture
Introduced in lesson 01, built up in lessons 16 to 20. Engineering judgment, not a published system.

1. **Original scene:** the splat file, read-only.
2. **Object list:** labeled objects with measured boxes, support surfaces, floor (y up) and `κ`, metres per scene unit.
3. **Language model:** picks objects and relations through a few typed tools. It writes no coordinates.
4. **Geometry code:** turns a relation into position, yaw and size.
5. **Inserted objects:** separate meshes with their own transforms.
6. **Render and check:** code checks first, then a vision model on a few renders.
7. **Edit history:** a log. The view is the original replayed through it; undo drops entries.

## Lessons
Minutes are estimates from planned word, widget and cell counts (words / 200 + 2.5 per widget + 1 per cell), not measurements. Target 20 to 30, hard limit 35. Lessons 10 and 18 carry a flagship widget that is longer than average: allow about 2 to 3 minutes more.

| # | Route | Question | Min | Builds on |
|---|---|---|---|---|
| 01 | `/course/01-from-video-to-room` | How does a phone video become a room you can ask to change? | 20 | none |
| 02 | `/course/02-five-ways-to-store-a-scene` | What does each representation keep, and what does it throw away? | 23 | 01 |
| 03 | `/course/03-coordinates-and-scale` | Why does a correct reconstruction load upside down or the wrong size? | 25 | 01 |
| 04 | `/course/04-filming-and-picking-frames` | How should you film a room, and which frames should you keep? | 24 | 01, 03 |
| 05 | `/course/05-finding-the-cameras` | Where was the camera when each frame was taken? | 27 | 03, 04 |
| 06 | `/course/06-building-a-surface` | How do noisy depths from many views become one surface? | 26 | 03, 05 |
| 07 | `/course/07-nerf` | How can a function that you query along rays be a scene? | 25 | 02, 05 |
| 08 | `/course/08-grids-and-neural-surfaces` | How do you make a field train fast, and give it a clean surface? | 27 | 06, 07 |
| 09 | `/course/09-one-splat` | What is one splat, and what does it look like on screen? | 28 | 02, 03 |
| 10 | `/course/10-drawing-millions` | How do millions of splats become one image in real time? | 24 | 07, 09 |
| 11 | `/course/11-training-splats` | How does training decide where splats go and how many there are? | 26 | 05, 10 |
| 12 | `/course/12-fixing-the-weak-spots` | Where does plain splatting fail, and what does each variant fix? | 28 | 06, 10, 11 |
| 13 | `/course/13-formats-and-tools` | Your splat loads upside down, half the size and oddly colored elsewhere. Which of these is the file’s fault? | 27 | 03, 09 |
| 14 | `/course/14-memory-and-speed` | Your room runs smoothly on a laptop. Will it run on the phone your customer holds? | 22 | 10, 11, 13 |
| 15 | `/course/15-is-it-any-good` | Your splat scores well, yet a blob floats over the sofa when you step aside. How can both be true? | 25 | 06, 11 |
| 16 | `/course/16-which-splats-are-the-sofa` | The file holds a million splats and no word “sofa”. How do you find it? | 25 | 05, 10 |
| 17 | `/course/17-from-request-to-action` | “Put a blanket on the sofa.” Which sofa, which part of it, and who decides the centimetres? | 25 | 03, 06, 16 |
| 18 | `/course/18-placing-an-object` | Carpet, shelf, blanket: all are “put this there”. Why is one easy and one hard? | 31 | 03, 06, 17 |
| 19 | `/course/19-making-it-belong` | The carpet is the right size in the right place. Why does it still look like a sticker? | 30 | 10, 18 |
| 20 | `/course/20-the-chat-loop` | “Make it more lively and modern.” What would it mean to have done that correctly? | 27 | 17, 18, 19 |

## Proposed splits
**All of these are proposals.** The course and the skeletons keep 20 routes. Taking a split also changes the route list in `BRIEF.md`, `registry.test.ts` and the "twenty lessons" text.

| Lesson | Proposal | Recommendation |
|---|---|---|
| 08 | Faster grids (sections 1, 2) / neural surfaces (sections 3, 4) | **Split.** Two topics with different goals. |
| 12 | Aliasing and surfaces (sections 1, 2) / compact, anchored and dynamic variants (3, 4) | **Split.** Four topics, one of them signal processing from zero. |
| 18 | Rigid objects: carpet and shelf (sections 1, 2) / soft objects: the blanket (3, 4) | **Split.** 31 minutes plus a long flagship widget, and three problems of very different difficulty. |
| 05 | Classical SfM (sections 1 to 3) / feed-forward models (4) | Decide after timing a draft. |
| 11 | Loss and heuristics / floaters, MCMC and hardware | Decide after timing a draft. |
| 13 | Inside the file (sections 1, 2, 4) / smaller files and tools (3, 5) | Decide after timing a draft. |
| 19 | Where objects come from (section 1) / making them belong (2 to 4) | Decide after timing a draft. |

## To verify before writing
Nothing here may be stated as fact in a lesson until resolved.

### 01 The map
- The NeRF abstract wording used for PaperWrites (the notation itself is recorded as read).
- How many splats a phone-filmed room typically has: only Mip-NeRF360 scene counts are recorded (room 1.6 M). Do not generalise.

### 02 Five ways to store a scene
- The DeepSDF loss symbols against the paper (Eq. 4 recorded, symbols to copy exactly).
- The PCD tutorial URL.

### 03 Frames and scale
- OpenCV camera axis sentence and glTF camera −Z from primary pages (recorded at medium confidence).
- Blender and Unity rows if named (medium). Unreal +Y right is low: leave it out.
- The exact DUSt3R normalisation formula for PaperWrites.
- The nerfstudio docs URL.

### 04 Filming and frames
- "Variance of Laplacian" has no collected source: present it as common practice or find one.
- Any shutter speed recommendation (blog level only): give the formula, not a number.
- The loop-closure habit is sound practice but no tool doc states it: say only that sequential matching uses loop detection.
- Shallow focus and blur causing floaters (Polycam, low confidence).
- PaperWrites line.

### 05 Finding the cameras
- Every licence and model row again against model cards at writing time.
- COLMAP paper section numbers if it is offered as an alternative reading (low).
- Which feed-forward models run on Apple silicon: not researched.
- COLMAP runtime on a Mac for a 300 frame room: not measured.

### 06 Building a surface
- Section numbers of Curless and Levoy other than 7.
- Marching cubes case counts and ambiguity (original paper not opened): draw squares, do not state counts.
- A Mac route for dense depth (feed-forward or monocular model on Apple silicon): not researched.
- The exact Curless equation text for PaperWrites.

### 07 NeRF
- Section 5.3 number and content against the paper before assigning it.
- PyTorch or nerfstudio on Apple silicon.

### 08 Grids and neural surfaces
- Eq. numbers 13 and 16 of NeuS and 2 to 3 of VolSDF when quoting (recorded as read).
- Whether any hash-grid training library runs on a Mac.
- The XOR-and-prime hash symbols for PaperWrites if switched to Instant-NGP.

### 09 One splat
- The opacity-above-1 exceptions belong to lesson 13, not here.
- Section number of the covariance text in the 3DGS paper as cited.

### 10 Drawing millions
- KHR composition formula text, copied exactly for PaperWrites.
- Table 1 digits against the paper.

### 11 Training splats
- Brush features and memory needs on a Mac for a room: not measured.
- The MCMC noise term symbols before writing them out.
- The exact schedule defaults against the current code.

### 12 Fixing the weak spots
- Whether the Mip-Splatting paper has an erratum for s/ν̂.
- 2DGS Figure 12 content and the paper section numbers.
- Licences of Mip-Splatting, 2DGS, SuGaR and Scaffold-GS code: not recorded.
- SPZ size claim is the authors' own: label it so.

### 13 Formats and tools
- Ratification date of the extension.
- The KHR attribute sentence to quote, copied exactly.
- OpenCV camera axes and glTF camera −Z sentences; Blender and Unreal conventions if named.
- Brush browser support today; viser on Mac and its splat limits.
- SOG and SPZ size claims are vendor claims: label them so.

### 14 Memory and speed
- Table 1 digits and the device budget numbers (read through a summarizer).
- Table 1 headings and what its memory column counts.
- Any phone FPS figure: none was found. Measure or omit.

### 15 Is it any good?
- Nerfbusters section and figure numbers (abstract only so far).
- Chamfer and F-score formulas from the papers' raw text; Tanks and Temples thresholds.
- Background leakage cause and fixes (no source read); floaters from wrong poses, motion and exposure (plausible only).
- `sliding_window_view` availability in the shipped Pyodide.

### 16 Which splats are the sofa?
- SAM-family masks on Apple silicon; hardware needs and license of FlashSplat's code.
- Dependency trees and submodules of SAGA and Gaussian Grouping.
- FlashSplat's objective, for PaperWrites and the notation map (only searched, not fully read).
- Browser click-to-segment needs WebGPU and self-hosted weights: plan precomputed masks.

### 17 From request to action
- VLM spatial scores newer than GPT-5 and Gemini 2.5 Pro (check the EASI leaderboard).
- OWASP: read the page itself, and whether a newer edition renumbers it.
- ConceptGraphs' notation for PaperWrites.

### 18 Placing an object
- Position-based dynamics and XPBD papers (not fetched).
- Unit of LayoutVLM's scores (per object or per scene) and its notation.
- Whether any newer system drapes onto captured furniture.

### 19 Making it belong
- TRELLIS.2 inference and export without the NVIDIA dependencies; dependency trees of TRELLIS and SAM 3D Objects; SAM 3D hardware.
- Commercial terms of hosted generation APIs (not researched: do not name them).
- Spark with transparent meshes and shadows on or from splats; shadow catching over splats in three.js (untested).
- ComGS beyond the abstract, before a paper guide or PaperWrites.

### 20 The chat loop
- OWASP page itself and any newer edition.
- 3DE-Agent beyond abstract and search.
- Any claim that a product or paper does all four requests.

### Timeline
- Left off the page until their contents are re-read: SIFT, bundle adjustment, Photo Tourism, PMVS, Building Rome and COLMAP (checked by publisher metadata only).
- Origins of photogrammetry and of bundle adjustment: no primary source, so the page starts in 1987.
- Exact ratification date of the glTF splat extension.
