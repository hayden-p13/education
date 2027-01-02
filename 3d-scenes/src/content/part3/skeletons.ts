import type { Skeleton } from '../skeleton'

// Part 3 skeleton data, filled from docs/outline/parts-1-4.md. No component needs editing. See docs/CONTENT_GUIDE.md.
export const skeletons = {
  l07: {
    title: "Radiance fields and volume rendering",
    short: "NeRF",
    question: "How can a function that you query along rays be a scene?",
    chips: ["radiance field", "transmittance", "compositing weights", "positional encoding", "sampling"],
    buildsOn: ["/course/02-five-ways-to-store-a-scene", "/course/05-finding-the-cameras"],
    related: ["/course/08-grids-and-neural-surfaces", "/course/10-drawing-millions"],
    background: ["cv:/course/08-2-neural-3d", "cv:/course/08a-differentiable-rendering", "cv:/course/02a-1-fourier-and-aliasing"],
    sections: [
      { title: "A scene as a question you can ask anywhere", covers: ["F_Θ(x, d) → (c, σ); density depends on position only, colour also on direction", "Train by rendering pixels and comparing with photos; one network per scene", "Conditions: still scene, known poses, steady exposure, near and far bounds"] },
      { title: "One ray: how much light gets through", covers: ["α_i = 1 − exp(−σ_i δ_i): the share stopped by one segment", "T_i = Π_{j<i}(1 − α_j): the chance of reaching segment i (transmittance)", "w_i = α_i T_i and C = Σ w_i c_i; the weights plus what gets through sum to 1"] },
      { title: "Detail and where to sample", covers: ["A plain network draws smooth things; feeding sines and cosines of rising frequency gives it fine detail, L = 10 for position and 4 for direction", "What frequency means, with pictures", "Coarse pass, then put fine samples where the weights are (64 plus 128)"] },
      { title: "What it costs, and what it does not give", covers: ["4096 rays per step, 100k to 300k steps, slow rendering", "Noisy geometry from thresholding density, fewer views hurt, thin structures missed (mip-NeRF 360)", "No NeRF is a voxel grid: the memory is small, the queries are the bill"] },
    ],
    figures: [
      { title: "A ray with density, transmittance and weight curves", about: "Three aligned plots over depth." },
      { title: "With and without encoding", about: "A 1D signal fitted by a small network both ways." },
    ],
    widgets: [
      { title: "Push a ray through the sofa", about: "Drag density blobs (air, glass, sofa, wall) along one ray; bars show α, T, w and the resulting pixel swatch. Sample count slider; a thin blob can be missed." },
      { title: "Where should samples go?", about: "Uniform against coarse-then-fine on the same ray with a fixed budget; error against a dense reference." },
    ],
    code: [
      { title: "α from density and spacing" },
      { title: "Weights with np.cumprod and the sum-to-one check" },
      { title: "Find the bug: transmittance that includes the current sample" },
      { title: "Fit a 1D stripe with raw x and with sines (least squares on fixed features, not a network)" },
      { title: "Resample from the weights" },
    ],
    inTheWild: [
      { title: "The same sum draws splats", about: "The glTF splat specification composites colour with the same front-to-back weights. Source: KHR README, Splat Composition." },
    ],
    checks: [
      "Two samples each with σ = 2 and δ = 0.5. What are w_1, w_2 and what gets through?",
      "A pixel has two separate peaks in its weights. What might it be looking at?",
      "Your NeRF renders sharp but its mesh is bumpy. Why can both be true?",
    ],
  },
  l08: {
    title: "Hash grids, tri-planes, and neural SDFs",
    short: "Grids and neural surfaces",
    question: "How do you make a field train fast, and give it a clean surface?",
    chips: ["hash grid", "tri-plane", "Plenoxels", "TensoRF", "SDF", "NeuS", "VolSDF"],
    buildsOn: ["/course/06-building-a-surface", "/course/07-nerf"],
    related: ["/course/12-fixing-the-weak-spots"],
    background: ["cv:/course/08-2-neural-3d", "cv:/course/08a-differentiable-rendering"],
    sections: [
      { title: "Move the memory out of the network", covers: ["A deep network spends every query recomputing; a grid looks the answer up and interpolates", "Plenoxels: a sparse voxel grid of density and a few view-dependent colour coefficients (lesson 09), no network at all", "The price is memory: 2.1 GB for Plenoxels in a later published comparison"] },
      { title: "Squeeze the grid: hashes, planes and factors", covers: ["Hash grid: several resolutions, each cell hashed into a fixed table, h(x) = (⊕ x_i π_i) mod T with large primes π_i and table size T, a small MLP on top; collisions are left to training", "Tri-planes and TensoRF: describe a volume by planes and lines (a few factors)", "Published times and sizes, with their hardware; grainy noise from collisions"] },
      { title: "Store distance, get a surface", covers: ["A signed distance field says how far and on which side; its zero set is the surface", "VolSDF: σ = α Ψ_β(−d); NeuS: opacity from how a sigmoid of the SDF drops between two samples", "The eikonal loss (‖∇f‖ − 1)² keeps it an actual distance; extract with lesson 06"] },
      { title: "Two different families with similar names", covers: ["DeepSDF and Occupancy Networks learn shapes from 3D data across a dataset; NeuS and VolSDF fit one scene from photos", "Limits: textureless areas, no zero-thickness or open surfaces, 12 to 16 hours per scene"] },
    ],
    figures: [
      { title: "Where the numbers live", about: "Network, dense grid, hash table, three planes, side by side." },
      { title: "Density against SDF along a ray", about: "Curves and the weights each produces." },
    ],
    widgets: [
      { title: "Hash table pressure", about: "A 2D image stored in multi-resolution hashed grids: slide the table size T and levels, see collisions and error. (CV 08A plans a similar capacity widget; this one shows the multi-level rescue, with no positional-encoding mode.)" },
      { title: "From distance to density", about: "A 1D ray through a sofa surface: slide the sharpness and watch VolSDF or NeuS weights narrow onto the zero crossing." },
    ],
    code: [
      { title: "Bilinear lookup in a grid" },
      { title: "Hash cells into a small table and count collisions" },
      { title: "NeuS α from SDF samples" },
      { title: "Find the bug: an SDF with the wrong sign" },
      { title: "Gradient length of a learned distance by finite differences" },
    ],
    inTheWild: [
      { title: "Minutes instead of a day", about: "Instant-NGP and TensoRF made per-scene fields a minutes-long job, and TensoRF-CP fits in under 4 MB. Sources: their papers." },
    ],
    checks: [
      "Two far-apart points hash to the same slot. Why does the model often survive?",
      "You need a surface for collision. Would you threshold NeRF density or train an SDF, and what does the second cost?",
      "Is DeepSDF a way to reconstruct your living room from video?",
    ],
  },
} satisfies Record<string, Skeleton>
