import type { Skeleton } from '../skeleton'

// Part 4 skeleton data, filled from docs/outline/parts-1-4.md. No component needs editing. See docs/CONTENT_GUIDE.md.
export const skeletons = {
  l09: {
    title: "One Gaussian: mean, covariance, opacity, color, projection",
    short: "One splat",
    question: "What is one splat, and what does it look like on screen?",
    chips: ["Gaussian", "covariance", "quaternion", "spherical harmonics", "projection"],
    buildsOn: ["/course/02-five-ways-to-store-a-scene", "/course/03-coordinates-and-scale"],
    related: ["/course/07-nerf", "/course/10-drawing-millions", "/course/13-formats-and-tools"],
    background: ["cv:/course/08-2-neural-3d", "cv:/course/08a-differentiable-rendering", "la:/course/11-symmetric-matrices", "la:/course/14-derivative-is-linear"],
    sections: [
      { title: "A soft ellipsoid", covers: ["1D bell curve first, then 2D, then 3D: G(x) = exp(−½ (x−μ)ᵀ Σ⁻¹ (x−μ)), peak 1", "Σ says how far it spreads in each direction", "Build it as stretch then turn: Σ = R S Sᵀ Rᵀ, S = diag(s), s = standard deviations along the splat axes"] },
      { title: "What the file stores and what the renderer uses", covers: ["The optimiser moves free numbers: ℓ = ln s, opacity logit o, unnormalised q", "The renderer applies s = exp(ℓ), α̂ = sigmoid(o), q / ‖q‖", "Optimising Σ directly could make an impossible shape; s and q cannot"] },
      { title: "Colour that depends on where you look from", covers: ["Spherical harmonics: fixed bumps on the sphere, mixed with learned weights", "Degree d needs (d+1)² weights per channel: 1, 4, 9, 16", "rgb = 0.5 + 0.28209·SH0 for the base term; baked light, not a material, so it does not relight"] },
      { title: "Projecting it onto the screen", covers: ["A linear map of a Gaussian is a Gaussian: Σ → A Σ Aᵀ", "Perspective is not linear, so use its Jacobian J at the centre: Σ' = J R_c Σ R_cᵀ Jᵀ, 2 × 2", "First-order: poor for large, near or far-off-axis splats; the reference code adds 0.3 px² to both diagonal terms"] },
    ],
    figures: [
      { title: "Bell curve, ellipse, ellipsoid", about: "One idea in three dimensions." },
      { title: "The 59 numbers", about: "One row, colour dwarfing the rest." },
      { title: "Spherical harmonic bumps", about: "Degrees 0 to 2 as signed blobs on a circle." },
    ],
    widgets: [
      { title: "Build one splat", about: "Sliders for the three log scales, a rotation and the opacity logit; shows the ellipsoid, R, Σ and the raw against activated values. (The flagship room in lesson 10 then lets you open real ones.)" },
      { title: "When the ellipse lies", about: "Points sampled from the 3D Gaussian, projected exactly, over the Jacobian ellipse. Move it close, to the edge of the frame or make it large and watch them part." },
      { title: "Colour from where you stand", about: "A 2D version with circular harmonics: set a few coefficients and walk a camera around one splat." },
    ],
    code: [
      { title: "Quaternion to R, then Σ = R S Sᵀ Rᵀ; check symmetry and eigenvalues = s²" },
      { title: "Activate raw values" },
      { title: "Find the bug: scale used without exp" },
      { title: "J by hand for one splat, checked by finite difference" },
      { title: "Σ' and its ellipse axes" },
    ],
    inTheWild: [
      { title: "A format that keeps only the base colour", about: "The .splat format drops the higher spherical harmonics, so view-dependent colour is lost for a much smaller file. Source: antimatter15/splat converter." },
    ],
    checks: [
      "Stored o = 0 and ℓ = −4.6. Opacity and size?",
      "A splat with s = (5, 1, 1) cm faces the camera at 2.5 m on the axis, long axis horizontal, f = 1000 px. Standard deviations on screen?",
      "How many colour numbers at degree 1, and what can it express?",
    ],
  },
  l10: {
    title: "Tiles, sorting and alpha compositing",
    short: "Drawing millions",
    question: "How do millions of splats become one image in real time?",
    chips: ["compositing", "depth sort", "tiles", "popping", "real time"],
    buildsOn: ["/course/07-nerf", "/course/09-one-splat"],
    related: ["/course/14-memory-and-speed", "/course/16-which-splats-are-the-sofa"],
    background: ["cv:/course/08-2-neural-3d", "cv:/course/08a-differentiable-rendering"],
    sections: [
      { title: "One pixel, a stack of splats", covers: ["α_i = α̂_i · exp(−½ Δᵀ Σ'_i⁻¹ Δ), Δ = pixel minus projected centre; cut off at 3 standard deviations", "C = Σ w_i c_i with w_i = α_i Π_{j<i}(1 − α_j), the same sum as lesson 07", "Splats replace samples: no marching through empty space"] },
      { title: "Order matters", covers: ["Back-to-front \"over\" and front-to-back weights give the same answer", "Swap two layers and the colour changes", "Sort key: depth of the splat centre, not per pixel, so intersecting splats are wrong and can pop when you turn"] },
      { title: "Tiles make it fast", covers: ["16 × 16 pixel tiles; cull what is outside the view", "One entry per splat per tile, key = tile and depth, one radix sort on the GPU", "Walk each tile front to back and stop when saturated"] },
      { title: "What it costs", covers: ["Reference numbers on an RTX A6000: 134 fps and 734 MB for Mip-NeRF360 models; a workstation, not a phone", "Popping, elongated splats and poorly observed areas are the stated limits", "Viewing on a Mac or in a browser works without CUDA; browser viewers sort differently and approximate more"] },
    ],
    figures: [
      { title: "A pixel stack", about: "Three coloured layers with alphas and weights." },
      { title: "Tile grid over ellipses", about: "One splat in four tiles with four keys." },
    ],
    widgets: [
      { title: "A room made of soft blobs (flagship)", about: "Already built in widgets/splatRoom and shown above the skeleton. Three modes: look around, take it apart (recaps lesson 09), break the order (sorted, unsorted, frozen), with the stack under one pixel. Synthetic room, seeded, not reconstructed. Count it as long: allow about 5 minutes." },
      { title: "Tiles and keys", about: "A coarse screen with a few ellipses: drag them, see which tiles each enters, the (tile, depth) keys, the sorted list and where a tile stops early. No overdraw heat map: lesson 14 owns that." },
    ],
    code: [
      { title: "α of one splat at one pixel" },
      { title: "Front to back with np.cumprod against back to front \"over\"" },
      { title: "Find the bug: ascending sort fed into back-to-front blending" },
      { title: "Bin ellipses into tiles and sort by (tile, depth)" },
      { title: "A tiny NumPy splat renderer for 50 splats, drawn" },
    ],
    inTheWild: [
      { title: "A browser viewer that skips sorts", about: "antimatter15/splat sorts on the CPU and reuses the order while the view has barely turned. Source: its main.js." },
    ],
    checks: [
      "Front: red, α = 0.6. Behind: blue, α = 0.5. Black background. Pixel? And swapped?",
      "Why can a viewer stop blending a tile early?",
      "Two large splats cross like an X. What will you see and why?",
    ],
  },
  l11: {
    title: "Initialization, loss, densify and prune, MCMC",
    short: "Training splats",
    question: "How does training decide where splats go and how many there are?",
    chips: ["SfM init", "L1 + D-SSIM", "Adam", "densify", "prune", "MCMC", "floaters"],
    buildsOn: ["/course/05-finding-the-cameras", "/course/10-drawing-millions"],
    related: ["/course/04-filming-and-picking-frames", "/course/12-fixing-the-weak-spots", "/course/14-memory-and-speed", "/course/15-is-it-any-good"],
    background: ["cv:/course/08-2-neural-3d", "cv:/course/08a-differentiable-rendering"],
    sections: [
      { title: "Start from the sparse points", covers: ["One splat per SfM point, size from the nearest neighbours, opacity 0.1", "Random start also works for synthetic scenes but is weaker", "Bad poses cannot be repaired by training"] },
      { title: "Render, compare, nudge", covers: ["L = (1 − λ) L1 + λ L_D-SSIM, λ = 0.2; SSIM compares brightness, contrast and pattern in small windows, used here as 1 − SSIM", "Adam keeps two running averages per number: memory of the recent pull and of its size", "∂C/∂α_i = T_i (c_i − c_behind): a splat moves towards the colour it is missing"] },
      { title: "Grow and cull: the heuristics", covers: ["Every 100 steps from 500 to 15,000: large position gradient means something is missing", "Small splat: clone. Large (above 1 percent of scene extent): split in two, scale ÷ 1.6", "Prune α̂ < 0.005; reset opacity every 3,000 so useless splats must earn their place again", "Floaters: splats in empty space that explain one view; poses, blur, moving things and thin coverage invite them"] },
      { title: "A budget instead: MCMC", covers: ["Treat splats as samples: Adam step plus noise, damped for opaque ones", "Dead splats are moved onto live ones rather than cloned and pruned; you set the maximum count", "Routes: gsplat or nerfstudio on CUDA (24 GB for paper quality in the Inria code); Brush trains on a Mac with Metal. Inria code is non-commercial, gsplat Apache 2.0"] },
    ],
    figures: [
      { title: "Clone and split", about: "Two cases drawn." },
      { title: "The schedule", about: "30,000 steps with densify window, resets and counts." },
    ],
    widgets: [
      { title: "Train splats on a picture", about: "A small 2D image of the living room fitted by 2D Gaussians with NumPy-style updates in the browser: toggle heuristics or a fixed MCMC budget; watch clones, splits, prunes and moves." },
      { title: "Why a floater pays", about: "Two training cameras and a top view: place a splat in mid air and see that it lowers error in one view while a third camera shows it. Add views and watch the gain vanish." },
    ],
    code: [
      { title: "Fit a 1D signal with a few Gaussians by gradient steps (derivative written out)" },
      { title: "One Adam step and what it stores" },
      { title: "Find the bug: split without shrinking" },
      { title: "Clone, split and prune rules on an array of splats" },
      { title: "An MCMC relocation step with a cap" },
    ],
    inTheWild: [
      { title: "Splat training without CUDA", about: "Brush trains on Metal, so the Mac route can run end to end. Source: its README." },
    ],
    checks: [
      "A large splat has a high position gradient. What happens in the reference method, and why not clone?",
      "You have a Mac without CUDA and 300 frames. Which route?",
      "The training views look right but a blob floats over the sofa from a new angle. How is that possible?",
    ],
  },
  l12: {
    title: "Aliasing, surfaces, and anchored, dynamic or compressed variants",
    short: "Fixing the weak spots",
    question: "Where does plain splatting fail, and what does each variant fix?",
    chips: ["aliasing", "Mip-Splatting", "2DGS", "SuGaR", "Scaffold-GS", "dynamic", "compression"],
    buildsOn: ["/course/06-building-a-surface", "/course/10-drawing-millions", "/course/11-training-splats"],
    related: ["/course/13-formats-and-tools", "/course/14-memory-and-speed", "/course/18-placing-an-object"],
    background: ["cv:/course/02a-1-fourier-and-aliasing", "la:/deep/fourier"],
    sections: [
      { title: "Zooming breaks: aliasing", covers: ["From zero: a pixel takes one sample; detail finer than the pixel spacing turns into false patterns", "Zoom out: thin splats shimmer. Zoom in: gaps and needle edges, and the 0.3 dilation no longer matches", "Mip-Splatting: never let a splat be finer than the views could see (a 3D filter, Σ + v_f I), and blur by about one pixel on screen (Σ' + v_p I), renormalising brightness"] },
      { title: "Soft blobs are not surfaces", covers: ["Centres and depth from splats are lumpy", "SuGaR flattens splats, samples a level set and runs Poisson; 2DGS uses flat disks with depth and normal terms, then TSDF fusion (lesson 06)", "Published Chamfer distance on DTU (average gap between surfaces, lower is better): 3DGS 1.96, SuGaR 1.33, 2DGS 0.80; opaque surfaces assumed, glass fails"] },
      { title: "Fewer or smaller: anchored and compressed", covers: ["Scaffold-GS: anchors on a grid, small networks generate splats per view; needs good initial points, weak on blank areas", "Compaction (fewer splats) against compression (fewer bytes per splat)", "Ideas: prune, quantise, codebooks, predict from neighbours. File formats are lesson 13"] },
      { title: "Things that move, and what to pick", covers: ["Dynamic splats: tracked splats or a deformation field; the strong results use many synchronised cameras, which one phone video is not", "Decision table: problem, variant, stored, cost, maturity", "For our rooms: still scene, so surface and size variants matter, dynamic does not"] },
    ],
    figures: [
      { title: "Stripes sampled too coarsely", about: "1D signal, samples, false wave." },
      { title: "Ball, disk and surface", about: "Cross-sections." },
      { title: "Variant table", about: "Problem to method." },
    ],
    widgets: [
      { title: "Zoom in, zoom out", about: "A row of thin splats drawn on a coarse pixel grid with a zoom slider; toggle none, 3D filter, 2D filter and see shimmer and gaps change." },
      { title: "Balls or disks", about: "A 2D wall seen by a few cameras: compare depth read from round splats and from flat ones, then fuse them (lesson 06) and measure the error against the true wall." },
    ],
    code: [
      { title: "Sample a stripe pattern too coarsely and see the false wave" },
      { title: "Convolve two Gaussians numerically: variances add" },
      { title: "Find the bug: widening Σ without renormalising brightness" },
      { title: "Flatten a splat and read its normal from the smallest axis" },
      { title: "Quantise positions to 11 bits and measure the error" },
    ],
    inTheWild: [
      { title: "Same scene, far fewer bytes", about: "The SPZ README reports files about 10 times smaller than PLY with minimal visual difference (their claim). Lesson 13 opens the format." },
    ],
    checks: [
      "A splat of standard deviation 0.3 px gets a pixel filter of variance 0.25 px². New standard deviation?",
      "You need the sofa surface to drape a blanket. Plain 3DGS centres or 2DGS plus fusion, and why?",
      "A method shows 850 fps dynamic splats from 27 cameras. Does that transfer to your phone video?",
    ],
  },
} satisfies Record<string, Skeleton>
