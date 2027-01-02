# Research notes, part 6: "The room you can talk to" (lessons 16 to 20)

Researched 2027-01-02. For the outline writer.

**How to read the tables.** "Read" says how far the source was checked: **abs** = abstract only; **pdf** = abstract plus targeted text search of the paper (not a full read); **file** = license or README text; **docs** = documentation page (via a summarizing fetch); **search** = search-result excerpt only. Confidence is about the claim as written. Engineering judgment is marked **[J]** and is not a published result. Unverified items are in the last section.

## 0. Five lessons in one screen

1. A splat scene has no objects. "The sofa" must be added: a label or feature per Gaussian, derived from 2D masks seen in many views.
2. Give the language model a measured object list, not pixels alone. Let it choose *relations*; let geometry code compute *numbers*.
3. For a small team, insert separate assets with a transform. Optimizing the splats with a 2D editor is for appearance changes and is harder to control and undo.
4. Difficulty depends on physics and ambiguity: carpet < shelf < blanket < "more lively".
5. The original scene stays immutable. Every change is an entry in an edit log; every change is rendered and checked before it is reported as done.

## 1. Lesson 16: selecting objects in a splat scene

### Methods

| Method | Stores per Gaussian (extra) | Published cost | Main failure modes | Source, read | Conf. |
|---|---|---|---|---|---|
| SAM / SAM 2 (2D only) | nothing | SAM 2 tracks masks through video with streaming memory | 2D only; no 3D consistency by itself | [SAM](https://arxiv.org/abs/2304.02643), [SAM 2](https://arxiv.org/abs/2408.00714), abs | high |
| SAM 3 (2D) | nothing | Takes short noun phrases or exemplar images; returns all matching instances with IDs, in images and video | 2D only | [SAM 3](https://arxiv.org/abs/2511.16719), abs | high |
| FlashSplat (solve labels) | just a label | About 30 s, closed-form/linear-programming assignment from 2D masks; no feature training | Only as good as the given masks and their cross-view IDs | [paper](https://arxiv.org/abs/2409.08270), pdf | high |
| Gaussian Grouping (identity vector) | 16-D identity encoding | Trained jointly with reconstruction, supervised by SAM masks plus a 3D regularizer | Needs masks with consistent IDs across views | [paper](https://arxiv.org/abs/2312.00732), pdf | high |
| SAGA (affinity features) | 32-D affinity feature | 10,000 training iterations; a prompt query takes 4 ms | Hard to segment objects absent from SAM masks, worst for small ones | [paper](https://arxiv.org/abs/2312.00860), pdf | high |
| GARField (hierarchy, NeRF not splats) | feature field, 256-D output, not per point | 3 to 10 min mask preprocessing + ~20 min training on RTX 4090 | Cannot recover a group the 2D masks never contain | [paper](https://arxiv.org/abs/2401.09419), pdf | high |
| LangSplat (language) | 3-D latent per SAM level (3 levels); scene-specific autoencoder back to CLIP | Raw 512-D CLIP would need over 35x the memory of SH-free color | Per-scene autoencoder; inherits CLIP and SAM errors | [paper](https://arxiv.org/abs/2312.16084), pdf; level count cross-checked in [OpenGaussian](https://arxiv.org/abs/2406.02058) | high |
| LangSplatV2 | sparse coefficients over a global codebook | 476 FPS feature render, 385 FPS 3D text query (A100 class, as reported) | Same sources of error | [paper](https://arxiv.org/abs/2507.07136), abs | high |
| Feature 3DGS | arbitrary-size feature (paper renders 128-D, half of SAM's 256) | 6.8 FPS, 14.6 with speed-up module (their Replica table) | Large memory per point | [paper](https://arxiv.org/abs/2312.03203), pdf | medium |
| OpenGaussian | 6-D instance feature, then two-level codebook; CLIP linked per instance | ~50 min (LERF), ~15 min (ScanNet) per scene, V100 | Point-level accuracy depends on mask to point association | [paper](https://arxiv.org/abs/2406.02058), pdf | high |
| LERF (NeRF ancestor) | CLIP field | Real-time relevancy maps | Fuzzy object boundaries (criticism from LangSplat) | [paper](https://arxiv.org/abs/2303.09553), abs | high |
| REALM (MLLM agent, no per-point language features needed for the query) | builds on 3DGS segmentation | Asks an MLLM about several global views, then close-ups | Sensitive to viewpoint choice (their motivation) | [paper](https://arxiv.org/abs/2510.16410), abs | high |

Why methods differ **[J]**: (a) distil a feature per Gaussian, then threshold or cluster (flexible, heavy, fuzzy edges); (b) assign a hard object ID (cheap, easy to edit, one granularity); (c) render views and ask a 2D model, then lift only the answer (no training, latency per query).

Memory arithmetic for the widget (own calculation, not from a paper): a standard 3DGS Gaussian with degree-3 SH is 59 floats = 236 bytes. Adding 16 floats is +27%, 32 is +54%, 9 (3x3) is +15%, one 2-byte object ID is under 1%.

Failure modes to teach **[J]**, consistent with the above: splats that straddle two objects (a Gaussian half on the sofa, half on the wall) leave halos after removal; the back and underside of objects were never filmed; "the sofa" vs "the cushion on the sofa" (granularity); two identical chairs; thin, glossy or transparent things; floaters inside the selection box.

**Licensing trap.** The original [3DGS code license](https://github.com/graphdeco-inria/gaussian-splatting/blob/main/LICENSE.md) allows non-commercial use only, and [LangSplat's](https://github.com/minghanqin/LangSplat/blob/main/LICENSE.md) is that same license (file, high). A repo that says Apache ([SAGA](https://github.com/Jumpat/SegAnyGAussians), [Gaussian Grouping](https://github.com/lkeab/gaussian-grouping)) may still build on Inria's code (SAGA's README says its install follows 3DGS): check submodules. [gsplat](https://github.com/nerfstudio-project/gsplat) is Apache 2.0. SAM and SAM 2 are Apache 2.0; SAM 3 uses the custom [SAM License](https://github.com/facebookresearch/sam3/blob/main/LICENSE): royalty-free, worldwide, with redistribution, trade-control and prohibited-use terms (file, high; not legal advice).

## 2. Lesson 17: scene description and grounding

### Representations

| Form | What it is | Source, read | Conf. |
|---|---|---|---|
| 3D scene graph from 2D foundation models | objects as nodes, relations as edges; avoids per-point features | [ConceptGraphs](https://arxiv.org/abs/2309.16650), pdf. On Replica rooms, human raters: node label precision 0.71, edge precision 0.88 | high |
| Structured language from geometry | walls, doors, windows, oriented boxes as text commands | [SceneScript](https://arxiv.org/abs/2403.13064), [SpatialLM](https://arxiv.org/abs/2506.07491), abs. SpatialLM is trained on synthetic point clouds | high |
| Rendered views to a vision-language model (VLM) | screenshots, optionally with marks | [REALM](https://arxiv.org/abs/2510.16410), [LayoutVLM](https://arxiv.org/abs/2412.02193), abs | high |

### How well do models judge 3D?

| Claim | Source, read | Conf. |
|---|---|---|
| VSI-Bench (questions over indoor videos): humans average 79%, best 2024 model 33 points lower; humans 94 to 100% on configuration tasks, which models find hard | [Thinking in Space](https://arxiv.org/abs/2412.14171), pdf | high |
| In that paper, models' "cognitive maps" place adjacent objects reasonably (64%) and degrade with distance | same, pdf | high |
| A 2025 holistic study: GPT-5 strongest but still well short of humans; VSI-Bench average GPT-5 55.0, Gemini 2.5 Pro 53.6. Viewpoint-taking is a persistent weakness | [EASI](https://arxiv.org/abs/2508.13142), pdf | high for those models; newer models unchecked |
| Training on 3D-derived spatial data improves metric answers | [SpatialVLM](https://arxiv.org/abs/2401.12168), [SpatialRGPT](https://arxiv.org/abs/2406.01584), abs | high |

Design consequence **[J]**: sizes and positions come from the reconstruction (boxes, planes), not from the VLM's eyes. Use the VLM for "which one is the sofa" and "does this look right". A starting scene JSON: `{id, label, aliases, centroid, oriented_box(size, yaw), support_surfaces[], on/under relations, confidence, editable}`, plus room floor, walls, up axis and metres-per-unit.

## 3. Lessons 17 and 19: three ways to edit

| | (a) Insert a separate object | (b) Optimize splats with a 2D editor | (c) Generate or regenerate a region |
|---|---|---|---|
| Published examples | [Holodeck](https://arxiv.org/abs/2312.09067) (assets in synthetic rooms), [FreeInsert](https://arxiv.org/abs/2505.01322) (generate then place in 3DGS) | [Instruct-NeRF2NeRF](https://arxiv.org/abs/2303.12789), [GaussianEditor (Chen)](https://arxiv.org/abs/2311.14521), [GaussianEditor (Wang)](https://arxiv.org/abs/2311.16037), [GaussCtrl](https://arxiv.org/abs/2403.08733), [DGE](https://arxiv.org/abs/2404.18929) | [InFusion](https://arxiv.org/abs/2404.11613), [AuraFusion360](https://arxiv.org/abs/2502.05176), [TRELLIS](https://arxiv.org/abs/2412.01506) local editing, [RealmDreamer](https://arxiv.org/abs/2404.07199) |
| View consistency | By construction: one 3D object | Main problem: the 2D editor edits each view differently. Fixes: iterate dataset updates, depth conditioning + cross-view attention, multi-view-consistent editing first | New content must be consistent across all views; 360-degree scenes are still hard |
| Time (as published) | Place: instant. Generating the asset is extra | Instruct-NeRF2NeRF ~1 h (Titan RTX); GaussianEditor 5 to 10 min; GaussCtrl ~9 min (RTX A5000); DGE minutes, under 2 min for a short run | Inpainting in GaussianEditor: within 5 min |
| Control | Exact: move, scale, swap | Text prompt, region mask; cannot do large spatial moves (stated limitation of Instruct-NeRF2NeRF) | Reference image or mask; content is sampled |
| Undo | Delete one entry | Needs a snapshot or a per-Gaussian delta | Same as (b) |
| Failure modes **[J]**, except where a paper is cited | Looks pasted on; wrong scale; floats or intersects | Blur, color drift, edit fails or leaks outside the region; quality bounded by the 2D editor (DGE, GaussCtrl say so) | Blurry or invented content; seams; does not match the real room |

Read: pdf for the times and limitations of Instruct-NeRF2NeRF, GaussianEditor (Chen), GaussCtrl and DGE; abs for the rest. Confidence high for times as reported; they are not comparable across hardware and scene size.

Agent-style editing exists as research: [3DE-Agent](https://arxiv.org/abs/2612.10959) (Dec 2026; abs + pdf search) runs a plan, execute, verify loop over a Gaussian scene with generation and transform tools and renders several views to check; it states that it depends on a proprietary VLM. Very new, not independently reproduced.

## 4. Lesson 18: layout and placement

| Approach | Result | Source, read | Conf. |
|---|---|---|---|
| LLM writes coordinates directly | Plausible layouts, but collisions and out-of-bounds placements | [LayoutGPT](https://arxiv.org/abs/2305.15393), abs; criticism in [LayoutVLM](https://arxiv.org/abs/2412.02193) | high |
| LLM writes relations ("near", "align", "face to"), search solves them, collisions and walls as hard constraints | Human raters preferred results over a procedural baseline | [Holodeck](https://arxiv.org/abs/2312.09067), pdf | high |
| LLM writes a layout program, gradient optimizer solves it | Beat compared baselines in their tests | [Open-universe layouts](https://arxiv.org/abs/2403.09675), abs | high |
| VLM gives rough poses and relations, differentiable optimization refines | LayoutVLM averages: collision-free 81.8, in-boundary 94.9. LayoutGPT: 83.8 and 24.2. So "optimize" mostly fixed boundary violations, and collisions are still not zero | LayoutVLM Table 2, pdf | high (their benchmark) |
| VLM + fine mesh geometry + constraint solving + visual pruning | Places on specific surfaces (a particular shelf board), not just boxes; latency is a stated limitation | [FirePlace](https://arxiv.org/abs/2503.04919), pdf | high |
| LLM writes Blender code, renders, critiques, revises | Works in Blender scenes | [SceneCraft](https://arxiv.org/abs/2403.01248), [3D-GPT](https://arxiv.org/abs/2310.12945), abs | high |

Note: these are mostly clean synthetic scenes with known meshes. A reconstructed room is noisier **[J]**.

Metric scale: a monocular video reconstruction has arbitrary scale. Models that predict metric geometry exist: [Depth Pro](https://arxiv.org/abs/2410.02073), [MoGe-2](https://arxiv.org/abs/2507.02546), [MapAnything](https://arxiv.org/abs/2509.13414) (abs, high). **[J]** Still let the user confirm one known length (a door, the bed width); it is cheap and catches errors that ruin every placement.

Placement recipe **[J]**: fit floor and table planes (RANSAC) → up vector → candidate free area on the support surface → language model picks the relation → code solves position and yaw → check overlap of oriented boxes and containment in the support polygon → render.

### Carpet, shelf, blanket **[J]**

| | Carpet under the bed | Shelf on the desk | Throw on the sofa |
|---|---|---|---|
| Geometry | Flat, rigid | Rigid 3D | Thin, deformable |
| Support | Floor plane | Desk top (a bounded polygon with clutter) | Several sofa surfaces at once |
| Needs | size, yaw, position; a few mm above floor to avoid z-fighting | footprint fits, no overlap with monitor or lamp, dimensions plausible | a draped shape: contact, folds, no interpenetration |
| Trap | floor under the bed was barely filmed: holes and floaters; bed splats must occlude the carpet | "for the desk" may mean on it or on the wall above: ask | collision surface from splats is noisy |

Blanket options **[J]**: (1) author or buy a few pre-draped meshes and fit one; (2) build a collision mesh of the sofa (depth fusion) and run a small position-based cloth simulation on a grid, then freeze it; (3) generate a draped shape from an edited image. Start with (2) for teaching, (1) for shipping. Published splat cloth work such as [PGC](https://arxiv.org/abs/2503.20779) (garments, mesh + Gaussians) and [PhysGaussian](https://arxiv.org/abs/2311.12198) (MPM physics directly on Gaussians) shows simulation is possible, but none read here drapes a new blanket onto furniture in a captured room (abs, high for what they do; the gap claim is from one search).

## 5. Lesson 19: where the object comes from

### Asset libraries

| Library | License | Source, read | Conf. |
|---|---|---|---|
| Poly Haven | CC0 assets; its public API has separate terms | [license](https://polyhaven.com/license), docs | high |
| Amazon Berkeley Objects | CC BY 4.0 (attribute); household products | [dataset page](https://amazon-berkeley-objects.s3.amazonaws.com/index.html), file | high |
| Objaverse 1.0 | Per object: about 721K CC BY, but also about 77K NonCommercial, plus SA and CC0. Filter by metadata | [dataset card](https://huggingface.co/datasets/allenai/objaverse), file | high |

### Generators

| Model | Released | Output | License / commercial | Read | Conf. |
|---|---|---|---|---|---|
| [TRELLIS](https://github.com/microsoft/TRELLIS) | code, weights; image and text variants | mesh, 3D Gaussians (PLY), radiance field | MIT for the repo; check renderer dependencies; ≥16 GB NVIDIA GPU | file | high |
| [TRELLIS.2](https://github.com/microsoft/TRELLIS.2) | code, 4B weights, training code | mesh with PBR materials | MIT, **but** it uses [nvdiffrast](https://github.com/NVlabs/nvdiffrast/blob/main/LICENSE.txt) and [nvdiffrec](https://github.com/NVlabs/nvdiffrec/blob/main/LICENSE.txt), whose license files limit use to non-commercial; ≥24 GB | file | high for the files; whether a product path can avoid them is unchecked |
| [SAM 3D Objects](https://github.com/facebookresearch/sam-3d-objects) | code, weights | shape, texture and pose from one image + mask; exports splats | SAM License | file, pdf | high |
| [TripoSG](https://github.com/VAST-AI-Research/TripoSG), [TripoSR](https://github.com/VAST-AI-Research/TripoSR) | code | mesh | MIT (license file) | file | high |
| [Stable Fast 3D](https://github.com/Stability-AI/stable-fast-3d), [SPAR3D](https://github.com/Stability-AI/stable-point-aware-3d) | code, weights | mesh | Stability Community License: free commercial use under US $1M annual revenue, registration required | file | high |
| [Hunyuan3D 2.1](https://github.com/Tencent-Hunyuan/Hunyuan3D-2.1) | weights, training code | mesh with PBR; 29 GB VRAM for shape + texture | Tencent community license: **excludes EU, UK, South Korea**, including use of outputs there; separate license above 1M monthly users | file | high |

SAM 3D's stated limits: coarse shape resolution (thin structures suffer); predicts one object at a time with no reasoning about contact or interpenetration (pdf, high). **[J]** Generators invent unseen sides and do not know real size: always rescale to a stated dimension, and prefer library assets with true dimensions for furniture.

### Mixing meshes and splats

| Claim | Source, read | Conf. |
|---|---|---|
| Spark (three.js, MIT) renders splats with ordinary meshes, merging with opaque geometry through the Z buffer; multiple splat objects sort together; sort order can lag a frame | [system design](https://sparkjs.dev/docs/system-design/), docs; [repo](https://github.com/sparkjsdev/spark), file (README showed version 2.5.0) | high |
| Ray tracing Gaussians gives shadows and reflections as secondary rays, on ray-tracing GPU hardware | [3DGRT](https://arxiv.org/abs/2407.07090), abs | high |
| glTF `KHR_gaussian_splatting` is "Complete, Ratified" | [extension README](https://github.com/KhronosGroup/glTF/tree/main/extensions/2.0/Khronos/KHR_gaussian_splatting), file | high |

**[J]** Splats have no hard surface: mesh-behind-splat occlusion is soft, fuzzy splats bleed over object edges and floaters can veil an inserted object. Transparent meshes are the awkward case. Keeping inserted objects as meshes is simpler than converting them to splats.

## 6. Lesson 19: making it belong

| Topic | Published | Source, read | Conf. |
|---|---|---|---|
| Baked light | 3DGS colors hold lighting and shadows, so composing objects looks inconsistent | [ComGS](https://arxiv.org/abs/2510.07729), abs | high |
| Estimate light from a photo | Inpaint a chrome ball with a diffusion model; slow as published (~30 min/image on RTX 3090 Ti at their settings), assumes orthographic ball | [DiffusionLight](https://arxiv.org/abs/2312.09168), pdf | high |
| Estimate light for insertion | Local environment map at the placement point, ~36 s edit, ~28 FPS | ComGS, abs | high |
| | Environment map from diffusion, calibrated against shading and shadows in the scene; mesh insertion with composited shadows; new benchmark | [LightHarmony3D](https://arxiv.org/abs/2603.29209), abs | high |
| Relight the splats | Add normals, material and light per Gaussian | [Relightable 3D Gaussians](https://arxiv.org/abs/2311.16043), abs | high |
| | Rescale SH by environment-map ratios; under 1 s; limited to radially symmetric BRDF approximation and low-frequency SH | [TranSplat](https://arxiv.org/abs/2503.22676), abs | high |
| | Let a diffusion model correct lighting of an inserted splat object | [D3DR](https://arxiv.org/abs/2503.06740), abs | high |
| | Video diffusion for inverse and forward rendering (images, not a splat edit) | [DiffusionRenderer](https://arxiv.org/abs/2501.18590), abs | high |
| Filling holes | Depth completion to initialize new Gaussians | [InFusion](https://arxiv.org/abs/2404.11613), abs | high |
| | 360-degree removal: unseen-region masks, view consistency still the difficulty | [AuraFusion360](https://arxiv.org/abs/2502.05176), [Inpaint360GS](https://arxiv.org/abs/2511.06457), abs | high |
| | Reconstruction-style 2D inpainters are more 3D-consistent than generative ones; remove before inpainting; training from scratch beat fine-tuning | [benchmark 2605.30987](https://arxiv.org/abs/2605.30987), abs | high for their test |

Cheap ladder **[J]**: (1) match exposure and white balance; (2) a soft contact-shadow decal on the support plane (biggest visual gain per effort); (3) one estimated dominant light plus ambient for the mesh, shadow-catcher plane; (4) environment map; (5) relight or optimize splats. Style ("japandi") is mostly asset choice and a palette, not rendering.

Unsolved: separating light from material in an ordinary phone capture; the new object changing the light on the old scene (bounce, reflections in mirrors and TV screens); removing an object's baked shadow with it; believable content where the camera never looked.

## 7. Lesson 20: the chat loop

Facts:

| Claim | Source, read | Conf. |
|---|---|---|
| Strict tool use guarantees tool inputs match the JSON Schema and the tool name is valid (when the stop reason is tool use). It does not promise the values are sensible (that last part **[J]**) | [Claude docs](https://platform.claude.com/docs/en/agents-and-tools/tool-use/strict-tool-use), docs | high |
| "Excessive agency": limit tools and permissions, validate arguments, enforce rules downstream rather than trusting the model, ask a human for high-impact actions, log | [OWASP LLM06:2025](https://genai.owasp.org/llmrisk/llm06:2025-excessive-agency/), search | medium |
| Plan, execute, verify with multi-view renders | [3DE-Agent](https://arxiv.org/abs/2612.10959), [SceneCraft](https://arxiv.org/abs/2403.01248) | high as design pattern |

Design **[J]**:

- **Tools, few and typed:** `find_objects(query)`, `describe_scene()`, `ask_user(question, options)`, `propose_assets(category, style, max_size)`, `place(asset_id, support_id, relation)`, `move/scale(edit_id)`, `remove(object_id)`, `render(view)`, `undo(n)`. No tool accepts raw coordinates unless the user drags.
- **Never execute model-written code** in the product. Code-writing agents (Blender scripts) are fine in research sandboxes; for a product use a fixed command set with range checks. Treat labels and asset metadata as untrusted text (an asset description can carry instructions).
- **Check in two stages:** deterministic first (overlap, support, inside room, size range, visible from the user's camera), then a VLM on 2 to 4 renders. Cap retries, then report failure honestly.
- **Ask** when two objects match, when "on" vs "above" changes the result, when scale is unconfirmed, or before removing something. **Do not ask** for exact centimetres; choose and offer adjustment.
- **Edit log:** original splat file is read-only. Log entries: `{id, op, params, asset, transform, removed_mask, parent_request}`. Render = base minus masks plus objects. Undo = drop entries. One chat request = one group. Splat-optimizing edits must store a delta or snapshot (1M Gaussians x 236 B = 236 MB uncompressed, own arithmetic).
- **Open-ended requests** ("more lively and modern"): turn into 3 to 5 concrete, separately undoable proposals (plant, art, lamp, rug color), preview, let the user pick. There is no objective test for success.

## 8. Reference architecture **[J]**

**Simplest version that would work first**

1. Video → poses (COLMAP or a feed-forward model) → 3DGS (gsplat). Scene is now read-only.
2. One-time setup: fit floor and main surfaces; user confirms one length; label 5 to 10 objects (text-prompted masks in some frames, lifted by FlashSplat-style assignment, or even hand-drawn boxes). Save `scene.json`.
3. Assets: a curated folder of 30 CC0/CC BY meshes with true dimensions and support type. No generator.
4. Renderer: browser, Spark + three.js; meshes for inserted objects; contact-shadow decal.
5. Language model with strict tools; deterministic placement solver; edit log with undo.
6. No object removal, no relighting, no splat optimization.

Add later, in order: VLM render check → automatic object labeling → removal with hole filling → generated assets → light estimation → 2D-editor splat optimization for "change the sofa fabric".

**Difficulty ladder**

| Level | Request | New capability needed |
|---|---|---|
| 1 | japandi carpet under the bed | floor plane, bed box, flat asset, occlusion |
| 2 | multi-level shelf for the desk | bounded support surface, collision with clutter, scale, a clarifying question |
| 3 | cozy throw on the sofa | sofa collision geometry, draping, contact shading |
| 4 | make it more lively and modern | interpreting intent, many coordinated edits, possibly recoloring, previews and taste |

## 9. What can run in a browser page without a discrete GPU or API key

All **[J]** feasibility estimates, not built or measured, except as noted.

| Demo (lesson) | How | Honest limit |
|---|---|---|
| Lift masks to points (16) | Toy scene of a few thousand 2D/3D Gaussians with precomputed masks; vote labels, show halos and mixed splats | toy data |
| Feature similarity query (16) | Precomputed per-object vectors; fixed list of queries | no live text encoder |
| Click-to-segment (16) | SAM-family in browser exists with transformers.js ([demo](https://huggingface.co/spaces/webml-community/segment-anything-webgpu), search, medium); the demo code seen requires WebGPU | needs WebGPU and a model download, which conflicts with the site's no-external-requests rule unless weights are self-hosted; precompute instead |
| Scene JSON + grounding (17) | Editable object list; scripted request to tool-call transcripts | no real model; say it is recorded |
| Placement solver (18) | 2D floor plan with drag, relations, collision and support checks | fully real |
| Cloth draping (18) | Small position-based cloth over boxes on canvas, CPU | boxes, not splats |
| Contact shadow, exposure match, occlusion (19) | three.js meshes over a small splat scene or a rendered backdrop; Spark needs WebGL, integrated graphics should do for small scenes (unmeasured) | light chosen by slider, not estimated |
| Splat region recolor/hide (19, 20) | Spark [SplatEdit](https://sparkjs.dev/docs/splat-editing/): SDF shapes changing color, opacity, displacement (docs, high) | shape-based, not semantic |
| Edit log, undo, verifier (20) | Pure JS state machine replaying a recorded chat | fully real |

Not possible live: training splats, diffusion editing, 3D generation, light estimation by diffusion, a real LLM. Show precomputed before/after and say so.

## 10. Unverified or thin (resolve before publishing)

- Frontier VLM spatial scores for models newer than GPT-5 / Gemini 2.5 Pro (late 2025 onward). Two searches found no VSI-Bench numbers. Check the EASI leaderboard.
- Hunyuan3D 3.x being API-only: secondary sources only, and they conflict on details.
- Commercial terms of hosted 3D generation APIs (Meshy, Tripo, Rodin and similar): not researched.
- Whether TRELLIS.2 inference/export can run without the non-commercial NVIDIA dependencies; whether NVIDIA offers other terms. The full dependency trees of TRELLIS, SAM 3D Objects and SAGA / Gaussian Grouping submodules were not audited.
- Poly Haven API terms (only the asset license was read). ShadowMaterial-style shadow catching over splats was not tested.
- SAM 3D Objects hardware requirement and speed: not checked.
- Spark behaviour with transparent meshes, and splats casting or receiving shadows: not checked.
- Phone AR metric scale (ARKit/ARCore, LiDAR) accuracy: not researched.
- Position-based dynamics / XPBD papers for the cloth demo: background knowledge, not fetched.
- No published end-to-end system read here does all four example requests on a phone-captured room; this is from a few searches, not a survey.
- OWASP: search excerpt only; a 2026 edition (listed as LLM03:2026) appeared in results but was not read.
