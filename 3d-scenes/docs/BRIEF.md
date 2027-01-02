# 3D scenes: course brief

Working name: **Frames to Spaces**. Folder, slug and branch: `3d-scenes`. Status: outline and skeleton stage; no lesson prose until the user has reviewed them.

## What it is

3D reconstruction and neural scene representations for AI engineers: how scenes are stored, rebuilt, rendered and shipped, from classical geometry through NeRF to 3D Gaussian splatting, and then how to edit one by chatting with it. Engineering first, with enough theory to explain why each method works.

**Running example, used in every lesson:** you film a living room and a bedroom on a phone, rebuild them, then ask for changes: a carpet under the bed, a multi-level shelf on the desk, a throw blanket on the sofa, "make it more lively and modern".

**Four questions every lesson on a representation or method answers:** what is stored, what is rendered, what is differentiable, and what does it cost?

Two clarifications to teach early: PLY is a file container, not a representation. gsplat is a library for training and rasterizing splats, not a format. The representation families are point clouds, meshes, voxels, implicit fields and Gaussian splats.

The reader and the lesson rules are in the root `AGENTS.md` (the full-course reader, not the Ms. Snowman one). Use the upgraded lesson format in `linear-algebra/docs/CONTENT_GUIDE.md`.

## Lessons (routes are fixed; titles may improve)

| # | Route `/course/...` | Lesson |
|---|---|---|
| **1** | | **What is a 3D scene?** |
| 01 | `01-from-video-to-room` | The map: from a phone video to a room you can edit |
| 02 | `02-five-ways-to-store-a-scene` | One object stored five ways: points, mesh, voxels, field, splats |
| 03 | `03-coordinates-and-scale` | Frames, axis conventions and real-world scale |
| **2** | | **From video to geometry** |
| 04 | `04-filming-and-picking-frames` | Capture path, blur, overlap, choosing frames |
| 05 | `05-finding-the-cameras` | Camera poses: SfM and COLMAP, and feed-forward models |
| 06 | `06-building-a-surface` | Dense depth, TSDF fusion, marching cubes, Poisson |
| **3** | | **Learned scenes** |
| 07 | `07-nerf` | Radiance fields and volume rendering |
| 08 | `08-grids-and-neural-surfaces` | Hash grids, tri-planes, and neural SDFs |
| **4** | | **Gaussian splatting** |
| 09 | `09-one-splat` | One Gaussian: mean, covariance, opacity, color, projection |
| 10 | `10-drawing-millions` | Tiles, sorting and alpha compositing |
| 11 | `11-training-splats` | Initialization, loss, densify and prune, MCMC |
| 12 | `12-fixing-the-weak-spots` | Aliasing, surfaces, and anchored, dynamic or compressed variants |
| **5** | | **Making it usable** |
| 13 | `13-formats-and-tools` | 3DGS PLY schema, .splat, compressed formats, glTF, the tool chain |
| 14 | `14-memory-and-speed` | Memory, sorting cost, file size, real-time budgets |
| 15 | `15-is-it-any-good` | PSNR, SSIM, LPIPS, Chamfer, F-score, and failure modes |
| **6** | | **The room you can talk to** |
| 16 | `16-which-splats-are-the-sofa` | Lifting 2D masks and language into 3D; selecting an object |
| 17 | `17-from-request-to-action` | A scene description, tools for the chatbot, grounding a request |
| 18 | `18-placing-an-object` | Support surfaces, scale, collisions: carpet, then shelf, then blanket |
| 19 | `19-making-it-belong` | Library against generated objects, light, shadows, occlusion, style |
| 20 | `20-the-chat-loop` | Apply, render, check, undo; open-ended requests; what still fails |

Reference page `/timeline`: milestones from photogrammetry to today. Glossary at `/glossary`.

## Overlap with other courses

`cv-course` teaches cameras (01.1, 01.2), two-view geometry (03.1), stereo, SfM and SLAM (03.2), depth and point clouds (08.1), a compressed NeRF and splatting lesson (08.2), and advanced lessons 08A and 10D. Link to them for background. Recap in a few lines, never repeat a lesson. Lessons 07 to 11 here go deeper than 08.2 and must say what is new. `linear-algebra` covers symmetric matrices, orthogonal matrices, change of basis and the camera matrix.

## Ground rules for everyone working here

- Web-verify every current fact (papers, dates, versions, licenses, tool features, benchmark numbers) against a primary source, and record the source. Mark what you couldn't verify. Search queries contain nothing about the user or the project.
- Headless Chrome only, never the user's real browser. Use course-named profile folders (`3d-...`). Stop only processes you started. Delete only things you created.
- Never commit or push. Work only in this worktree. Shared files outside `3d-scenes/` are read only.
- Nothing personal about the user in any file.
