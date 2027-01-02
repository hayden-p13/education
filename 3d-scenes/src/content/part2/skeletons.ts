import type { Skeleton } from '../skeleton'

// Part 2 skeleton data, filled from docs/outline/parts-1-4.md. No component needs editing. See docs/CONTENT_GUIDE.md.
export const skeletons = {
  l04: {
    title: "Capture path, blur, overlap, choosing frames",
    short: "Filming and frames",
    question: "How should you film a room, and which frames should you keep?",
    chips: ["capture path", "motion blur", "overlap", "frame selection", "coverage"],
    buildsOn: ["/course/01-from-video-to-room", "/course/03-coordinates-and-scale"],
    related: ["/course/05-finding-the-cameras", "/course/11-training-splats", "/course/15-is-it-any-good"],
    background: ["cv:/course/01-2-calibration-and-back-projection", "cv:/course/02-2-features-and-homography"],
    sections: [
      { title: "What the later stages need from your video", covers: ["Features to match: texture, not blank walls; avoid mirrors, glass, strong windows", "Parallax: walk, do not only turn", "Every surface seen from several directions; each point in at least 3 images", "A still scene and steady light, exposure, focus and zoom"] },
      { title: "Blur, in pixels", covers: ["Signal processing from scratch: a sharp edge is a fast change; blur averages neighbours and slows it", "Rotation blur ≈ f · ω · t_exp; sideways blur ≈ f · v · t_exp / Z (derived from the pinhole, not quoted)", "Turning is usually worse than walking; light indoors lengthens exposure"] },
      { title: "A path through a living room and a bedroom", covers: ["Loops at two heights, closing on yourself; doorways between rooms walked both ways", "Overlap of 70 percent or more is a guideline from object capture, not from rooms", "What you do not film becomes a hole or a guess: under the bed, behind the sofa, the back of the shelf. Lesson 18 will ask about exactly those"] },
      { title: "Choosing frames", covers: ["More frames is not better: near-duplicates cost time and add no parallax", "Sharpness score: variance of a Laplacian (a second-difference filter), explained with a 1D picture", "Pick the sharpest frame in each window; hold out every 8th for testing", "Nerfstudio video processing targets 300 frames by default with sequential matching"] },
    ],
    figures: [
      { title: "A floor plan with a good and a bad path", about: "The two rooms with camera positions and view wedges." },
      { title: "A sharp edge, a blurred edge and their second differences", about: "1D curves over pixel position." },
    ],
    widgets: [
      { title: "Blur budget", about: "Sliders for walking speed, turning speed, exposure, distance and focal length; a strip of shelf edges is smeared by the computed length." },
      { title: "Paint the coverage", about: "Draw or pick a camera path on the floor plan; wall and furniture segments colour by how many views saw them and from how wide an angle. Holes appear under the bed." },
    ],
    code: [
      { title: "Blur length from the two formulas" },
      { title: "Box-blur a 1D edge and watch the Laplacian variance fall" },
      { title: "Find the bug: choosing frames by evenly spaced index" },
      { title: "Pick the sharpest frame per window, then check parallax between picks" },
      { title: "Split into train and test with every 8th frame" },
    ],
    inTheWild: [
      { title: "A default that encodes the advice", about: "Nerfstudio turns a video into about 300 frames and matches them sequentially. Source: its video processing script." },
    ],
    checks: [
      "f = 1500 px, you turn at 0.5 rad/s with a 1/60 s shutter. How many pixels of blur?",
      "Same camera, walking sideways at 0.3 m/s past a shelf 1 m away. Blur?",
      "The chatbot will be asked to put a carpet under the bed. What should you film?",
    ],
  },
  l05: {
    title: "Camera poses: SfM and COLMAP, and feed-forward models",
    short: "Finding the cameras",
    question: "Where was the camera when each frame was taken?",
    chips: ["SfM", "bundle adjustment", "COLMAP", "transforms.json", "feed-forward", "licenses"],
    buildsOn: ["/course/03-coordinates-and-scale", "/course/04-filming-and-picking-frames"],
    related: ["/course/06-building-a-surface", "/course/11-training-splats", "/course/13-formats-and-tools"],
    background: ["cv:/course/03-1-two-view-geometry", "cv:/course/03-2-stereo-sfm-and-slam", "la:/course/16b-gauss-newton-and-lm"],
    sections: [
      { title: "From matches to cameras", covers: ["Features (a dot you can recognise again), matches, then two views fix relative motion (recap in three lines, link CV 03.1)", "Incremental SfM: start with two, add one camera at a time, triangulate new points; global SfM solves poses together (GLOMAP, now inside COLMAP)", "What makes it fail: textureless walls, changing light, reflections, pure rotation, weak overlap"] },
      { title: "Bundle adjustment: the error that ties it together", covers: ["Predict where each 3D point should land, compare with where it was seen, move cameras and points until the gaps shrink", "min Σ ρ(‖π(K(R_i X_j + t_i)) − p_ij‖²), with R_i, t_i the pose of frame i: ρ limits the pull of wrong matches", "Non-convex, so it needs a good start; the answer is fixed only up to move, turn and resize (7 numbers)"] },
      { title: "What COLMAP hands you", covers: ["sparse/0: cameras, images, points3D; world-to-camera, Hamilton (w, x, y, z); camera centre −R_cᵀ t_c", "COLMAP puts the top-left pixel centre at (0.5, 0.5); this course uses (0, 0)", "transforms.json: camera-to-world, OpenGL axes, plus a recorded applied_transform; training may re-centre and rescale again", "Dense output and what reads which file"] },
      { title: "One network call instead: feed-forward models", covers: ["DUSt3R: two images in, a 3D point per pixel in the first camera frame out; VGGT: many views in one pass", "Published cost: VGGT on an H100 takes about 3 s and 21 GB for 100 frames, 9 s and 41 GB for 200", "Table: licence, poses, metric or not, as of January 2027. Several strong checkpoints are non-commercial", "Routes: COLMAP sparse runs without CUDA; feed-forward models are published with NVIDIA numbers"] },
    ],
    figures: [
      { title: "The pipeline and its files", about: "Frames to matches to sparse points, with file names." },
      { title: "Two routes", about: "Optimisation loop against one forward pass." },
    ],
    widgets: [
      { title: "Bundle adjustment you can watch", about: "A 2D room with a few cameras and points. Start from noisy poses, step the optimiser, watch the residual springs shorten; add one wrong match with the robust loss off and on; remove parallax and watch depth float." },
      { title: "Which pose pipeline?", about: "Choose frames, texture, hardware, licence need and metric need; the table rows that survive are highlighted, each with its source." },
    ],
    code: [
      { title: "Reprojection error of a toy camera and points" },
      { title: "Triangulate a point from two poses with the SVD (a black box here: it finds the best solution of a set of linear equations)" },
      { title: "Gauss-Newton on one camera position, three steps" },
      { title: "Find the bug: t used as the camera position" },
      { title: "Parse COLMAP images.txt and build transforms.json" },
    ],
    inTheWild: [
      { title: "Global SfM joined COLMAP", about: "COLMAP 4.0 (March 2026) merged GLOMAP as its global mapper. Source: COLMAP changelog." },
    ],
    checks: [
      "Only 40 of 300 frames registered. Name two likely causes and what to look at.",
      "A friend triples the scene and the camera translations. What happens to reprojection error?",
      "Your video has 2000 frames and a 24 GB GPU. Why might VGGT on all of them fail?",
    ],
  },
  l06: {
    title: "Dense depth, TSDF fusion, marching cubes, Poisson",
    short: "Building a surface",
    question: "How do noisy depths from many views become one surface?",
    chips: ["depth maps", "TSDF", "marching cubes", "Poisson", "plane fit", "sampling"],
    buildsOn: ["/course/03-coordinates-and-scale", "/course/05-finding-the-cameras"],
    related: ["/course/02-five-ways-to-store-a-scene", "/course/12-fixing-the-weak-spots", "/course/18-placing-an-object"],
    background: ["cv:/course/08-1-depth-and-point-clouds", "cv:/course/03-2-stereo-sfm-and-slam", "la:/course/12b-using-the-svd"],
    sections: [
      { title: "Dense depth: a distance for every pixel", covers: ["Sparse points are too few for a surface", "Multi-view stereo searches along each ray for the depth where neighbouring views agree; networks predict depth directly", "Depth is noisy, has holes and disagrees between views"] },
      { title: "Averaging in a grid: TSDF fusion", covers: ["Each voxel stores how far it is in front of or behind the surface, cut off at ±μ_t", "Running average: D ← (W·D + w·d) / (W + w), W ← W + w", "The surface is where D crosses zero; assumes known poses", "Thin things and sharp corners thicken or round"] },
      { title: "From the grid or the points to triangles", covers: ["Marching squares, then cubes: find sign changes, put a vertex at p0 + f0/(f0 − f1) · (p1 − p0)", "Poisson: from oriented normals, find the inside/outside function whose gradient matches them; watertight, and it invents surface where nothing was seen", "Sampling points from a mesh in proportion to triangle area (needed by lesson 15)"] },
      { title: "Find the floor: planes", covers: ["A plane is nᵀX + d = 0", "RANSAC then least squares (recap CV 02.2); floaters tilt a plain fit", "The floor plane gives up and the support for lesson 18. An oriented box (centre, size, yaw) is the cheapest stand-in for one object", "Routes: depth from COLMAP dense needs CUDA; Open3D fusion does not"] },
    ],
    figures: [
      { title: "One ray through voxels", about: "Signed distances and truncation along a ray." },
      { title: "Three meshes of the same chair back", about: "TSDF, Poisson, ground truth." },
    ],
    widgets: [
      { title: "Fuse depth in 2D", about: "A room slice seen by moving depth cameras. Add views one at a time; voxels colour by D, the zero line appears; sliders for noise, μ_t and voxel size; a thin shelf board shows the failure. Marching squares vertices are drawn on the crossing." },
      { title: "Find the floor", about: "Points of floor plus furniture plus floaters; compare least squares with RANSAC and watch the plane and the up vector tilt." },
    ],
    code: [
      { title: "TSDF update on a row of voxels, three noisy measurements" },
      { title: "Marching squares on one cell" },
      { title: "Fit a plane with a short RANSAC and an SVD" },
      { title: "Sample points on triangles by area" },
      { title: "Find the bug: averaging without weights or truncation" },
    ],
    inTheWild: [
      { title: "Real-time fusion from a depth camera", about: "KinectFusion tracked and fused 640 x 480 depth at 30 Hz with a TSDF. Source: the ISMAR 2011 paper." },
    ],
    checks: [
      "A voxel has D = 0.02 with W = 3. A new view says d = −0.02 with w = 1. New D?",
      "Edge values f0 = 0.03 and f1 = −0.01. Where is the vertex?",
      "Your mesh shows floor under a bed that was never filmed. Where did it come from, and do you trust it?",
    ],
  },
} satisfies Record<string, Skeleton>
