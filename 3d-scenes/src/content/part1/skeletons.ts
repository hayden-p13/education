import type { Skeleton } from '../skeleton'

// Part 1 skeleton data, filled from docs/outline/parts-1-4.md. No component needs editing. See docs/CONTENT_GUIDE.md.
export const skeletons = {
  l01: {
    title: "The map: from a phone video to a room you can edit",
    short: "The map",
    question: "How does a phone video become a room you can ask to change?",
    chips: ["pipeline", "representation", "splat", "four requests"],
    buildsOn: [],
    related: ["/course/05-finding-the-cameras", "/course/17-from-request-to-action"],
    background: ["cv:/course/01-1-the-camera-model", "cv:/course/08-2-neural-3d"],
    sections: [
      { title: "A video is not a room", covers: ["One pixel is a direction, not a place: every point along the ray lands on it", "A second view from a different position pins the distance: near things shift more than far ones (parallax)", "A video is many such views. A camera that only turns gives no parallax"] },
      { title: "The chain from frames to an editable room", covers: ["Frames, then camera poses, then a scene representation, then viewing, then objects, then edits", "What each stage stores and hands on; where each lesson sits", "Two terms. A representation is the kind of data that stands for the scene. A splat is one soft, coloured, see-through ellipsoid, and a splat scene is a few hundred thousand to millions of them"] },
      { title: "Four requests, four difficulties", covers: ["A japandi carpet under the bed; a multi-level shelf for the desk; a throw blanket on the sofa; \"make it more lively and modern\"", "What each needs that a reconstruction does not give: a floor, a bounded support, a soft surface, an intent", "The reference architecture in one picture: original scene (read only), object list, language model, geometry code, inserted objects, render and check, edit history"] },
      { title: "Two layers: rebuilding and editing", covers: ["Reconstruction optimises appearance from images; it does not know what a sofa is", "Editing adds identity, scale and rules on top (lessons 16 to 20)", "Two hardware routes: a Mac without CUDA, or an NVIDIA machine. Which stages differ"] },
    ],
    figures: [
      { title: "The chain, drawn once", about: "Video, poses, representation, viewer, objects, edits, with the file between each pair and the lesson number." },
      { title: "Reference architecture", about: "Seven boxes, redrawn with more lit in lessons 16 to 20. The original scene is marked read only." },
      { title: "The request ladder", about: "Four requests as four rungs, each with the new capability it needs." },
    ],
    widgets: [
      { title: "Walk past it (parallax)", about: "Top view of a camera, a near chair and a far wall, with the camera image below. Modes: walk sideways and turn on the spot. Dragging the camera shows near and far shift differently, or not at all, which one picture cannot." },
      { title: "Follow one request", about: "Pick one of the four requests and step through the architecture; each step shows the data that box reads and writes, from a hand-written example labelled as such." },
    ],
    code: [
      { title: "One ray, many points: project points at three depths through one camera and get the same pixel" },
      { title: "Move the camera 10 cm and measure the pixel shift of a 1 m and a 5 m point" },
      { title: "Find the bug: a turning camera used to estimate depth" },
      { title: "The object list of a toy room as a Python dict: what an editor needs that pixels do not give" },
    ],
    inTheWild: [
      { title: "Rooms from photos, shipped", about: "Google has described an indoor pipeline: capture, recover poses, train one neural model per venue. Same chain as this course. (The CV course 08.2 covers it; one line and a link here.) Source: research.google/blog/reconstructing-indoor-spaces-with-nerf." },
    ],
    checks: [
      "You film by standing in the doorway and turning. What will go wrong, and what do you do instead?",
      "A camera with f = 1500 px steps 10 cm sideways. How far does a point 1 m away shift, and a wall 5 m away?",
      "Which of the four requests needs a soft surface, and why is that harder than the carpet?",
    ],
  },
  l02: {
    title: "One object stored five ways: points, mesh, voxels, field, splats",
    short: "Five ways to store a scene",
    question: "What does each representation keep, and what does it throw away?",
    chips: ["point cloud", "mesh", "voxels", "implicit field", "splats", "PLY"],
    buildsOn: ["/course/01-from-video-to-room"],
    related: ["/course/06-building-a-surface", "/course/13-formats-and-tools"],
    background: ["cv:/course/08-1-depth-and-point-clouds", "cv:/course/08-2-neural-3d"],
    sections: [
      { title: "Points and meshes", covers: ["Point cloud: positions with colour or normals, no connectivity", "Mesh: vertices, faces, UVs, materials; has a surface, supports texture and collision", "Rendered by drawing points or rasterising triangles; differentiable with care at silhouettes"] },
      { title: "Voxels: a grid that stores every cell", covers: ["Occupancy or signed distance per cell; dense grids, sparse grids, octrees", "Memory grows with the cube of resolution, a surface only with the square", "Easy to edit and to change topology"] },
      { title: "Fields: a function you query", covers: ["Implicit field: ask at any point and get a number (distance, occupancy, density)", "Compact and resolution-free to store; costs a query for every sample", "The surface must be extracted (lesson 06) or ray marched (lesson 07)"] },
      { title: "Splats, and what files are", covers: ["Gaussian splats: explicit soft primitives; no faces, centres are not a surface", "The table: stored, rendered, differentiable, cost, for all five", "PLY is a file container, not a representation: a cloud, a mesh and a splat scene can all be a .ply", "gsplat is a training and rasterisation library, not a format"] },
    ],
    figures: [
      { title: "One mug, five ways", about: "The same object drawn as points, mesh, voxel grid, field slice and splats, same colours." },
      { title: "The four-questions table", about: "Five rows." },
    ],
    widgets: [
      { title: "One shape, five ways", about: "A 2D outline of a mug shown as points, polyline mesh, pixels-as-voxels, signed distance field and soft blobs. One resolution slider drives all five; the readout shows numbers stored and error. Zooming shows which ones stay sharp." },
      { title: "Ask it something", about: "The same five, with three questions: is this point inside, where does this ray hit, move this part. Each representation answers, fails or needs a conversion first." },
    ],
    code: [
      { title: "A circle as points, as a polyline, as an occupancy grid and as a signed distance function, drawn" },
      { title: "Count stored numbers as resolution doubles: the cubic law in 3D" },
      { title: "Write a tiny ASCII PLY header for a cloud and for a mesh; same extension, different elements" },
      { title: "Find the bug: splat centres treated as the surface" },
    ],
    inTheWild: [
      { title: "Splats that still open in old viewers", about: "The ratified glTF splat extension falls back to a point cloud in viewers that do not know it. Same data, a poorer representation. Source: KHR_gaussian_splatting README." },
    ],
    checks: [
      "You halve the voxel size of a dense grid. What happens to memory, and to a mesh of the same surface?",
      "Someone sends scene.ply. Name two things it could be and how you tell.",
      "Why is \"gsplat file\" not a thing?",
    ],
  },
  l03: {
    title: "Frames, axis conventions and real-world scale",
    short: "Frames and scale",
    question: "Why does a correct reconstruction load upside down or the wrong size?",
    chips: ["world and camera frames", "up axis", "handedness", "quaternions", "metres per unit"],
    buildsOn: ["/course/01-from-video-to-room"],
    related: ["/course/02-five-ways-to-store-a-scene", "/course/05-finding-the-cameras", "/course/13-formats-and-tools", "/course/18-placing-an-object"],
    background: ["cv:/course/01-1-the-camera-model", "la:/course/08-orthogonal-matrices", "la:/course/09-change-of-basis"],
    sections: [
      { title: "Two frames: the room and the camera", covers: ["The world frame stays put; the camera frame moves with the phone. Same point, two sets of numbers", "World-to-camera against camera-to-world; the camera centre is −R_cᵀ t_c, not t_c", "Quaternions as four numbers for a rotation; order is (w, x, y, z) here and (x, y, z, w) in glTF"] },
      { title: "Which way is up: conventions and flips", covers: ["OpenCV camera (y down, z forward) against OpenGL camera (y up, looks along −z): c2w_gl = c2w_cv · diag(1, −1, −1, 1)", "World up differs: none in COLMAP, +Y in glTF and three.js, +Z in nerfstudio and Blender", "Handedness: det = +1 is a rotation, det = −1 is a mirror and no quaternion can write it", "SfM has no gravity: take three clicked floor points, build the normal, rotate it to +y"] },
      { title: "Why video has no metres", covers: ["Make the room and the camera path twice as big: every pixel is identical", "So SfM and most feed-forward models give shape and poses up to one unknown factor", "A network that reports metres is a learned estimate, not a measurement"] },
      { title: "Anchoring the scale with one known length", covers: ["κ = known length in metres / measured length in scene units", "Apply it everywhere: points, camera centres, splat centres and sizes; K, images and rotations do not change", "Measure a long thing (a door, a bed) and check against a second length; the relative error of the tape measurement is the relative error of every object you place", "Record up axis, handedness and κ in a small sidecar file"] },
    ],
    figures: [
      { title: "Frames of the tools", about: "The camera and world axes of OpenCV, OpenGL, nerfstudio, glTF drawn side by side." },
      { title: "Doll room and real room", about: "Two scenes, one identical image." },
    ],
    widgets: [
      { title: "Load it in another tool", about: "The toy living room with one camera. Choose source and target convention; apply or forget each flip; the view shows upside down, behind the camera or mirrored, with the matrix and its determinant." },
      { title: "Doll house or real room", about: "A scale slider resizes scene and camera path together while the rendered image stays fixed; then measure a door and watch κ turn units into metres, with a tape-error slider showing the effect on a shelf." },
    ],
    code: [
      { title: "World to camera and back; camera centre −Rᵀt" },
      { title: "OpenCV to OpenGL camera-to-world, check det" },
      { title: "Find the bug: a quaternion read as (x, y, z, w)" },
      { title: "Scale invariance: project X and κX with κ t, pixels match" },
      { title: "Level and scale the room from three floor points and one door" },
    ],
    inTheWild: [
      { title: "File formats that disagree about up", about: "SPZ stores right-up-back (OpenGL); splat PLY files are typically right-down-front; GLB differs again. Converters exist to translate. Source: SPZ README." },
    ],
    checks: [
      "A door measures 1.30 units and is 2.00 m tall. The sofa measures 1.40 units. How long is it?",
      "You convert OpenCV poses for a three.js viewer and the room is upside down and behind you. What was missed?",
      "Your tape reading of the door is off by 2 percent. What happens to a 1 m shelf you place?",
    ],
  },
} satisfies Record<string, Skeleton>
