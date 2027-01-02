# Methods research: lessons 01 to 12 and the timeline

Checked 2027-01-02. For the outline writer.

**How to read the evidence columns**

- **Read** = what was actually opened. "full" means the passage named was read in the paper text. "meta" means only title, venue and date (arXiv abstract page or Crossref record). "search" means a web search summary only.
- **Conf** = H (primary source, passage read), M (primary source metadata, or a secondary source), L (weak; see the unverified list).
- Dates are **first public** (arXiv v1 where there is one, otherwise publication), then venue.

## 0. Corrections to the source notes

| # | Source notes say | What the sources say | Conf |
|---|---|---|---|
| 1 | "2015 to 2017: voxel hashing, large-scale TSDF" | Voxel hashing is **2013** (Nießner et al., ACM TOG, Nov 2013). | H |
| 2 | SuGaR, Mip-Splatting, 2DGS are "2024 to 2026" | First public: SuGaR **21 Nov 2023**, Mip-Splatting **27 Nov 2023** (both CVPR 2024), 2DGS **26 Mar 2024** (SIGGRAPH 2024). Scaffold-GS is also Nov 2023, 3DGS-MCMC Apr 2024. | H |
| 3 | NeRF has "blurry geometry" | The problem the later papers state is **noisy, low-fidelity** geometry from thresholding density (VolSDF abstract; NeuS: "not sufficient surface constraints"). The blur in the NeRF paper is about **images** without positional encoding (Fig. 4, "oversmoothed"). Say "noisy geometry". | H |
| 4 | Plenoxels, TensoRF, Instant-NGP "replace slow MLPs with learned feature grids" | Plenoxels has **no network**: it optimizes density and spherical-harmonic values in a sparse voxel grid directly. Instant-NGP keeps small MLPs behind a hash grid; TensoRF factorizes the grid. | H |
| 5 | DeepSDF, Occupancy Networks, NeuS, VolSDF listed together | DeepSDF and Occupancy Networks learn shape from **3D supervision across a dataset**. NeuS and VolSDF fit **one scene from posed images**. Teach them apart. | H |
| 6 | Σ₂D = J W Σ Wᵀ Jᵀ | Correct, but only as a **local affine (first-order) approximation** of perspective at the Gaussian's center. The reference rasterizer also adds 0.3 px² to both diagonal terms. | H |
| 7 | "Differentiable tile-based rasterisation, depth sorting" | One **global radix sort** keyed by tile and view depth, no per-pixel reordering, so blending is approximate and can "pop" (3DGS Sec. 6, 7.4). | H |
| 8 | Covariance Σ = R diag(s²) Rᵀ | **Correct** (3DGS Eq. 6, Σ = R S Sᵀ Rᵀ). In the code s = exp(stored value), R from a normalized quaternion. | H |
| 9 | "Real time" | Holds, with conditions: paper claims **≥30 fps at 1080p**; Table 1 reports 134 to 154 fps (30K) on an **RTX A6000**. Not a phone or browser claim. | H |

## 1. Timeline

| First public | Milestone | Venue | Source | Read | Conf |
|---|---|---|---|---|---|
| 1861 | Laussedat's first topographic surveys from photographs. The word "photogrammetry" first appears in print in 1867 (Meydenbauer, formed with Kersten) | ISPRS history papers | https://isprs-archives.copernicus.org/articles/XLIII-B2-2020/893/2020/ (Polidori 2020), https://www.isprs.org/society/history/Grimm-The-Origin-of-the-Term-Photogrammetry.pdf | abstracts; Polidori Sec. 2-4 excerpts. Histories by later authors, not the 1860s originals | H |
| Aug 1987 | Marching cubes (Lorensen, Cline) | SIGGRAPH 1987 | https://doi.org/10.1145/37401.37422 | meta | M |
| Aug 1996 | Volumetric fusion of range images, the TSDF idea (Curless, Levoy) | SIGGRAPH 1996 | https://graphics.stanford.edu/papers/volrange/volrange.pdf | full (Eqs. 1-4, Sec. 7) | H |
| Sep 1999 | SIFT (Lowe): features invariant to scale and rotation, partly to illumination and affine change; journal version 2004 | ICCV 1999; IJCV 2004 | https://www.cs.ubc.ca/~lowe/papers/iccv99.pdf , https://www.cs.ubc.ca/~lowe/papers/ijcv04.pdf | abstracts (both) | H |
| 2000 | "Bundle Adjustment: A Modern Synthesis" (Triggs, McLauchlan, Hartley, Fitzgibbon): survey; refine 3D structure and camera parameters jointly; covers robust costs, sparse Newton, gauge freedom. A survey of an older method | Vision Algorithms workshop, LNCS 2000 | https://inria.hal.science/inria-00548290 | abstract, intro opening | H |
| Jun 2006 | Poisson surface reconstruction (Kazhdan, Bolitho, Hoppe); screened version 2013 | SGP 2006; ACM TOG 2013 | https://hhoppe.com/poissonrecon.pdf , https://doi.org/10.1145/2487228.2487237 | full (Sec. 1-3, limitation); 2013 meta | H |
| Jul 2006 | Photo Tourism (Snavely, Seitz, Szeliski): viewpoints and sparse 3D from unordered photo collections | ACM TOG (SIGGRAPH) | https://phototour.cs.washington.edu/Photo_Tourism.pdf | abstract | H |
| Jun 2007 | PMVS (Furukawa, Ponce): match, expand, filter; dense oriented patches over visible surfaces; journal 2010 | CVPR 2007; TPAMI 2010 | https://www.di.ens.fr/pmvs/ , https://doi.org/10.1109/TPAMI.2009.161 | authors' software page; journal abstract via OpenAlex record. CVPR paper not opened (dates from Crossref) | H (method), M (date) |
| Sep 2009 | Building Rome in a Day (Agarwal et al.): city-scale, 150K images in under a day on 500 cores | ICCV 2009 | https://grail.cs.washington.edu/rome/rome_paper.pdf | abstract, intro | H |
| Oct 2011 | KinectFusion | ISMAR 2011 | https://www.microsoft.com/en-us/research/wp-content/uploads/2016/02/ismar2011.pdf | full (TSDF section) | H |
| Nov 2013 | Voxel hashing | ACM TOG | https://niessnerlab.org/papers/2013/4hashing/niessner2013hashing.pdf | abstract | H |
| Jun 2016 | COLMAP: "Structure-from-Motion Revisited", more robust, accurate, complete incremental SfM, released open source; MVS part at ECCV 2016 | CVPR 2016; ECCV 2016 | https://demuc.de/papers/schoenberger2016sfm.pdf , https://doi.org/10.1007/978-3-319-46487-9_31 | abstract, intro, section headings; ECCV part meta | H (SfM), M (MVS) |
| 10 Dec 2018 | Occupancy Networks | CVPR 2019 | https://arxiv.org/abs/1812.03828 | abs page, method (MISE) | H |
| 16 Jan 2019 | DeepSDF | CVPR 2019 | https://arxiv.org/abs/1901.05103 | loss section | H |
| 19 Mar 2020 | NeRF | ECCV 2020 | https://arxiv.org/abs/2003.08934 | full | H |
| 20 / 22 Jun 2021 | NeuS / VolSDF | NeurIPS 2021 (both) | https://arxiv.org/abs/2106.10689 , https://arxiv.org/abs/2106.12052 | method, limits; venue checked on proceedings page | H |
| 23 Nov 2021 | mip-NeRF 360 | CVPR 2022 | https://arxiv.org/abs/2111.12077 | limits | H |
| 9 Dec 2021 | Plenoxels | CVPR 2022 | https://arxiv.org/abs/2112.05131 | intro, limits | H |
| 16 Jan 2022 | Instant-NGP | ACM TOG (SIGGRAPH 2022) | https://arxiv.org/abs/2201.05989 | Sec. 3, 5.4, 6 | H |
| 17 Mar 2022 | TensoRF | ECCV 2022 | https://arxiv.org/abs/2203.09517 | experiments, limits | H |
| Jul 2023 (arXiv 8 Aug) | 3D Gaussian Splatting | ACM TOG 42(4) (SIGGRAPH 2023) | https://arxiv.org/abs/2308.04079 | full | H |
| 18 Aug 2023 | Dynamic 3D Gaussians | 3DV 2024 | https://arxiv.org/abs/2308.09713 | method, setup | H |
| 22 Sep 2023 | Deformable 3D Gaussians (monocular) | CVPR 2024 | https://arxiv.org/abs/2309.13101 | abstract, intro | M |
| 12 Oct 2023 | 4D Gaussian Splatting | CVPR 2024 | https://arxiv.org/abs/2310.08528 | intro, setup | H |
| 21 Nov 2023 | SuGaR | CVPR 2024 | https://arxiv.org/abs/2311.12775 | Sec. 4-5 | H |
| 22 / 28 Nov 2023 | Compression: Compact3DGS / LightGaussian | CVPR 2024 / NeurIPS 2024 | https://arxiv.org/abs/2311.13681 , https://arxiv.org/abs/2311.17245 | abstracts | H |
| 27 Nov 2023 | Mip-Splatting | CVPR 2024 | https://arxiv.org/abs/2311.16493 | Sec. 5, limits | H |
| 30 Nov 2023 | Scaffold-GS | CVPR 2024 | https://arxiv.org/abs/2312.00109 | Fig. 1, limits | H |
| 21 Dec 2023 | DUSt3R | CVPR 2024 | https://arxiv.org/abs/2312.14132 | Sec. 3 | H |
| 21 Mar 2024 | HAC compression | ECCV 2024 | https://arxiv.org/abs/2403.14530 | abstract | H |
| 26 Mar 2024 | 2D Gaussian Splatting | SIGGRAPH 2024 (conf. papers) | https://arxiv.org/abs/2403.17888 | Sec. 5-6, limits | H |
| 15 Apr 2024 | 3DGS as MCMC | NeurIPS 2024 | https://arxiv.org/abs/2404.09591 | Sec. 3, 4.2 | H |
| 14 Jun 2024 | MASt3R | ECCV 2024 | https://arxiv.org/abs/2406.09756 | metric section | H |
| 2024 | GLOMAP, global SfM (merged into COLMAP 4.0, Mar 2026) | ECCV 2024 | https://doi.org/10.1007/978-3-031-73661-2_4 , https://colmap.github.io/changelog.html | meta; changelog | H |
| 14 Mar 2025 | VGGT | CVPR 2025 | https://arxiv.org/abs/2503.11651 | Table 9, limits | H |
| Jul to Nov 2025 | π³ (17 Jul), MapAnything (16 Sep; 3DV 2026), Depth Anything 3 (13 Nov) | | https://arxiv.org/abs/2507.13347 , https://arxiv.org/abs/2509.13414 , https://arxiv.org/abs/2511.10647 | abs pages, READMEs | H |
| 9 Dec 2025 | D4RT: feed-forward 4D from one video. CVPR 2026 Best Paper | CVPR 2026 | https://arxiv.org/abs/2512.08924 , https://cvpr.thecvf.com/Conferences/2026/News/Best_Papers | abstract; award page | H |
| 14 May 2026 | VGGT-Ω | CVPR 2026 | https://arxiv.org/abs/2605.15195 | abstract, Sec. C limits | H |
| Feb 2026 / Sep 2026 | Splats in glTF: `KHR_gaussian_splatting` release candidate 3 Feb 2026; now ratified | Khronos | https://www.khronos.org/news/press/gltf-gaussian-splatting-press-release , https://github.com/KhronosGroup/glTF/blob/main/extensions/2.0/Khronos/KHR_gaussian_splatting/README.md | press release; spec README says "Ratified" | H (ratified), L (exact date) |


## 2. Per lesson

### 01 to 03 (map, representations, coordinates)
No new research facts needed beyond the timeline. Two support points:
- Axis conventions differ between formats: SPZ stores RUB (OpenGL, three.js), splat PLY is typically RDF, GLB LUF, Unity RUF. https://github.com/nianticlabs/spz (README, "Coordinate System"), H.
- SfM and most feed-forward models give geometry only **up to scale** (DUSt3R Sec. 3; VGGT normalizes scenes), H.

### 04 Filming and picking frames
No central equation in any source. **Derived** (pinhole geometry, not quoted): blur from rotation ≈ f_px · ω · t_exp pixels; from sideways motion ≈ f_px · v · t_exp / Z. Both are good widgets. Guidance is in section 4.
- Numbers: nerfstudio's video processing targets **300 frames** by default with sequential matching (`video_to_nerfstudio_dataset.py`, H). 3DGS and mip-NeRF 360 hold out every 8th image (3DGS Sec. 7, H).
- Guided reading: COLMAP tutorial, "Structure-from-Motion" capture guidelines only.

### 05 Finding the cameras
Equations and conditions:
- Projection `u ~ K (R X + t)`. Static scene, calibrated or self-calibrated pinhole plus distortion model.
- Bundle adjustment `min over {K, R_i, t_i, X_j} Σ_(i,j visible) ρ(‖π(K, R_i, t_i, X_j) − u_ij‖²)`, ρ a robust loss. Non-convex, needs a good start. Solution is defined only up to a similarity transform (7 degrees of freedom), so no metres. Standard form (equation not quoted from a paper); Triggs et al. cover robust costs and gauge freedom (their Sec. 9), M.
- DUSt3R: one network regresses a pointmap per view in view 1's frame. Loss `Σ C ℓ_regr − α log C` (Eq. 4), ℓ_regr on scale-normalized points. H.

Numbers (VGGT Table 9, **H100**, 336×518 input, feature backbone only, H):

| frames | 1 | 10 | 50 | 100 | 200 |
|---|---|---|---|---|---|
| seconds | 0.04 | 0.14 | 1.04 | 3.12 | 8.75 |
| peak GB | 1.9 | 3.6 | 11.4 | 21.2 | 40.6 |

Limits as stated:
- COLMAP: textureless areas, changing light, specularities, pure rotation, weak overlap (tutorial), H.
- VGGT: no fisheye or panorama, drops with extreme rotations, fails with substantial non-rigid motion (Limitations), H.
- VGGT-Ω: strong motion blur, abrupt field-of-view change, high distortion, unstable on office scenes with many monitors (Sec. C), H.

Tools: COLMAP is **4.2.1** (29 Sep 2026). 4.0 merged GLOMAP (global mapper) and added ALIKED and LightGlue; 4.1 added the Caspar GPU bundle adjuster. https://colmap.github.io/changelog.html , H. New BSD license, H.

Guided reading: **DUSt3R**, Sec. 1 and 3 (pointmap, loss); skip training data and benchmark tables. Alternative classical: Schönberger and Frahm, CVPR 2016, Sec. 2 (pipeline review) and Fig. 2, then Sec. 3 (challenges); skip Sec. 4 contributions. Headings checked, H.

### 06 Building a surface
- TSDF fusion (Curless and Levoy Eqs. 1-4), per voxel: `D ← (W·D + w·d) / (W + w)`, `W ← W + w`, with d the signed distance truncated to ±μ. Conditions: known poses; surface = zero crossing; μ about the sensor noise. H.
- Marching cubes edge vertex: `p = p₀ + f₀/(f₀ − f₁) · (p₁ − p₀)` when f₀, f₁ differ in sign. Linear interpolation, standard; original paper not opened, M.
- Poisson: find χ with `min ‖∇χ − V‖`, giving `Δχ = ∇·V`, V from **oriented** normals; extract an isosurface of χ. H.
- Numbers: KinectFusion tracks at 30 Hz from 640×480 depth (H). Curless and Levoy: up to 70 scans, million-polygon models in a few hours, 1996 hardware (H).
- Limits as stated: TSDF has trouble with **thin surfaces and sharp corners** (thickening, rounding) (Curless Sec. 7), H. Poisson ignores line of sight, so it can bridge gaps with no samples (the Buddha's feet, Fig. 6 discussion), H. It yields a watertight surface, including where nothing was seen.
- Guided reading: **Curless and Levoy**: Sec. 3 and Fig. 3; skip the run-length encoding and hole filling. Section numbers other than 7 not re-checked, M.

### 07 NeRF
- `F_Θ(x, d) → (c, σ)`; σ depends on x only.
- `C(r) = ∫ T(t) σ(r(t)) c(r(t), d) dt`, `T(t) = exp(−∫ σ ds)` (Eq. 1).
- `Ĉ = Σ T_i (1 − exp(−σ_i δ_i)) c_i`, `T_i = exp(−Σ_{j<i} σ_j δ_j)` (Eq. 3). It is alpha compositing with α_i = 1 − exp(−σ_i δ_i).
- Positional encoding `γ(p) = (sin 2⁰πp, cos 2⁰πp, …, sin 2^{L−1}πp, cos 2^{L−1}πp)`, L = 10 for position, 4 for direction.
- Conditions: static scene, known poses, consistent exposure, bounded near and far.
- Numbers (H): 4096 rays, 64 coarse + 128 fine samples; 100k to 300k iterations, **about 1 to 2 days on a V100**; network weights **5 MB**; about 30 s per frame on a V100 (640k to 762k rays per image, Appendix A).
- Limits: slow, per scene; quality drops with fewer views (Sec. 6.4); interpretability of the weights is named as future work (Sec. 7).
- mip-NeRF 360 (the quality bar 3DGS compares against): several hours on an accelerator; misses thin structures; degrades far from the scene center (Limitations), H. In 3DGS Table 1: 48 h, 0.06 fps, 8.6 MB (single-GPU equivalent from a 4×A100 run), H.
- Guided reading: **NeRF** Sec. 3, 4, 5.1, 5.2; ablation 6.4 with Fig. 4; skip 2 and dataset comparisons. cv-course 08.2 already assigns this, so here add Sec. 5.3 and say what is new.

### 08 Grids and neural surfaces
- Instant-NGP hash (Eq. 4): `h(x) = (⊕_i x_i π_i) mod T` per level, levels geometrically spaced; collisions are left to the gradients and the small MLP. Stated limit: grainy "microstructure" from collisions, mostly visible on SDFs (Sec. 6). H.
- NeuS (Eq. 13): `α_i = max((Φ_s(f(p_i)) − Φ_s(f(p_{i+1}))) / Φ_s(f(p_i)), 0)`, Φ_s the sigmoid with sharpness s, f the SDF. Plus eikonal loss `(‖∇f‖ − 1)²` (Eq. 16). H.
- VolSDF (Eqs. 2-3): `σ(x) = α Ψ_β(−d(x))`, Ψ_β the Laplace CDF, d the SDF. H.
- DeepSDF: clamped L1 on SDF samples (Eq. 4). H.
- Numbers (H): Instant-NGP seconds to minutes, **RTX 3090**. Plenoxels **11 min bounded, 27 min unbounded, Titan RTX**, against about 1 day for NeRF. TensoRF-VM under 10 min (fast) to about 30 min, under 75 MB; CP under 4 MB (V100). NeuS **14 to 16 h on an RTX 2080Ti** (300k iterations). VolSDF about **12 h on a V100** (DTU). 3DGS Table 1 (A6000, Mip-NeRF360 data): Instant-NGP big 7.5 min, 48 MB, PSNR 25.59; Plenoxels 26 min, 2.1 GB, PSNR 23.08.
- Limits as stated: NeuS degrades on textureless objects and uses one global s (Sec. 5). VolSDF: SDFs cannot represent zero-thickness or open surfaces; assumes homogeneous density; sampling has no correctness proof (conclusion). TensoRF: bounded scenes only. Plenoxels: artifacts, TV weight may need per-scene tuning.
- Guided reading: **Instant-NGP** Sec. 1, 3, 5.4, 6; skip 4 (implementation) and gigapixel/SDF applications. Second: NeuS Sec. 3.1 and Fig. 2; skip the proofs.

### 09 One splat
- `G(x) = exp(−½ (x−μ)ᵀ Σ⁻¹ (x−μ))` (Eq. 4; unnormalized, peak 1), multiplied by opacity α.
- `Σ = R S Sᵀ Rᵀ` (Eq. 6), S = diag(s). Stored: μ (3), s (3, log), q (4), opacity (1, logit), SH color (48 at degree 3) = **59 numbers**.
- `Σ' = J W Σ Wᵀ Jᵀ` (Eq. 5), drop the third row and column. W is the view rotation. From the reference CUDA code, with (x,y,z) the center in camera coordinates:
  `J = [[f_x/z, 0, −f_x x/z²], [0, f_y/z, −f_y y/z²]]`, then `cov[0][0] += 0.3`, `cov[1][1] += 0.3`.
  Conditions: first-order approximation at the center; poor for splats that are large on screen, near the camera or far off axis (the code clamps x/z, y/z to 1.3× the frustum). https://github.com/graphdeco-inria/diff-gaussian-rasterization/blob/main/cuda_rasterizer/forward.cu , H.
- Color: real spherical harmonics up to degree 3 (45 higher-order coefficients + 3 base). `rgb = 0.5 + 0.28209·SH0` for the base term (KHR spec), H. Color is not relightable material.
- Guided reading: **3DGS** Sec. 4 (one page); appendix A only for gradients.

### 10 Drawing millions
- `C = Σ_i c_i α_i Π_{j<i} (1 − α_j)`, `α_i = o_i · exp(−½ Δᵀ Σ'⁻¹ Δ)`, front to back (KHR spec "Splat Composition"; 3DGS Sec. 4, 6), H. Same form as NeRF's Eq. 3.
- Rasterizer (Sec. 6, H): **16×16 px tiles**; frustum cull (99% confidence ellipsoid inside); one instance per overlapped tile, key = tile id + view depth; a single GPU radix sort; per tile, walk front to back and stop when saturated. The glTF kernel uses a 3σ cut-off.
- Numbers (Table 1, **A6000**, 30K models): Mip-NeRF360 **134 fps, 734 MB**; Tanks&Temples 154 fps, 411 MB; Deep Blending 137 fps, 676 MB. Synthetic scenes 180 to 300 fps. Rasterizer needs an extra 30 to 500 MB.
- Limits (Sec. 7.4, H): popping (large Gaussians, guard band, simple visibility order), elongated or "splotchy" Gaussians, artifacts where poorly observed.
- Guided reading: **3DGS** Sec. 6 and 7.4; skip Appendix C unless building a renderer.

### 11 Training splats
- `L = (1 − λ) L1 + λ L_D-SSIM`, λ = 0.2 (Eq. 7).
- Reference defaults (paper Sec. 5 and official code, H): init from SfM points, scale = distance to nearest neighbours (paper: mean of 3), opacity 0.1; 30,000 iterations; densify every 100 from 500 to 15,000; gradient threshold 0.0002 (view-space positional gradient); small → **clone**, large (> 0.01 × scene extent) → **split** in two with scale ÷ 1.6; prune α < 0.005; reset opacity to ≤ 0.01 every 3,000.
- Random init: 100K Gaussians for synthetic scenes; 6-10K survive pruning at first, 200-500K after 30K iterations.
- MCMC (H): treat Gaussians as samples; update = Adam step + `λ_noise · ε`, ε position noise shaped by Σ and damped for opaque splats (Eqs. 7, 8); "dead" splats (o < 0.005) are **relocated** onto live ones (Eq. 9) instead of clone/split/prune; L1 penalties on opacity and on covariance eigenvalues (Eq. 10). You set the maximum count. Cost at 1M Gaussians: 80 ms vs 76 ms per iteration (Sec. 4.2).
- Numbers (Table 1, A6000): Mip-NeRF360 7K: 6 min 25 s, PSNR 25.60, 523 MB; 30K: 41 min 33 s, PSNR 27.21, 734 MB. Training memory can exceed **20 GB** in the prototype (Sec. 7.4); the official README asks for **24 GB VRAM** to reach paper quality.
- Limits: heuristics are sensitive to initialization (MCMC paper's motivation); no regularization in the original; very large scenes need a lower position learning rate (Sec. 7.4).
- Guided reading: **3DGS** Sec. 5 and Fig. 4 and Algorithm 1 (Appendix B); then MCMC Sec. 3.3-3.4; skip its appendix derivation.

### 12 Fixing the weak spots
**Aliasing: Mip-Splatting** (H)
- 3D smoothing filter: convolve each Gaussian with one sized by its highest sampling rate `ν̂ = max_n f_n / d_n` over training views that see it: `Σ → Σ + v I`, renormalized by `sqrt(|Σ| / |Σ + v I|)` (Eqs. 8-9). **Paper and code differ:** the paper prints `v = s/ν̂`; the official code adds `v = 0.2 · (d/f)² = s/ν̂²`, which is also the dimensionally consistent form. Teach the code's version and say so. https://github.com/autonomousvision/mip-splatting/blob/main/scene/gaussian_model.py , H.
- 2D Mip filter replaces the dilation: `Σ₂D → Σ₂D + s I`, with the same renormalization, s covering one pixel (Eq. 10).
- Limits: Gaussian approximates a box filter, error grows on strong zoom-out; extra training overhead (Sec. 6.4).

**Surfaces** (H)
- SuGaR: regularize splats to lie flat on the surface (density `d(p) = Σ α_g exp(−½ …)`, Eq. 1), sample a level set, run **Poisson**, optionally bind splats to mesh triangles. 15 to 45 min optimization, 5 to 10 min mesh extraction, **V100**.
- 2DGS: flat elliptical disks, ray-splat intersection, `L = L_c + α L_d + β L_n`; depth distortion `Σ_{i,j} ω_i ω_j |z_i − z_j|`, normal consistency `Σ ω_i (1 − n_iᵀ N)`; α = 1000 bounded, 100 unbounded, β = 0.05; mesh by TSDF fusion of rendered depth (links back to lesson 06).
- 2DGS Table 3 (DTU, RTX 3090): Chamfer 3DGS 1.96 (11.2 min, 113 MB); SuGaR 1.33 (about 1 h, 1247 MB); 2DGS-30k **0.80** (10.9 min, 52 MB).
- 2DGS limits: assumes opaque surfaces (glass fails); densification favours texture over geometry; regularizers can over-smooth.

**Anchored: Scaffold-GS** (H): anchors on a voxel grid from SfM points; small MLPs predict each anchor's Gaussians per view. Fig. 1 scene examples: 242 → 66 MB, 204 → 48 MB, 288 → 133 MB against 3DGS. Limit: depends heavily on initial points; weak with large textureless regions (Sec. 4.4).

**Dynamic** (H unless noted): Dynamic 3D Gaussians tracks persistent splats frame by frame (150 timesteps, 27 cameras, 2 h on a 3090, 850 fps). 4DGS adds a deformation field (82 fps at 800×800 synthetic, RTX 3090). Deformable 3DGS handles monocular video (M). A multi-camera result does not transfer to one phone video.

**Compressed** (H, each paper's own baseline): LightGaussian about 15× (782 → 45 MB example, 144 → 237 fps); Compact3DGS over 25×; HAC over 75× vs 3DGS; SPZ format about 10× smaller than PLY (README); SOG about 15-20× smaller than PLY (PlayCanvas spec). Survey separating **compression** (bytes) from **compaction** (fewer splats): https://arxiv.org/abs/2407.09510 (CGF 2025).

Guided reading: **2DGS** Sec. 4 and 5 and Fig. 12; skip Sec. 2. Or Mip-Splatting Sec. 5 with its first figure.

## 3. Feed-forward reconstruction from video, as of Jan 2027

"Metric" = outputs claimed in metres. Check each model card again before publishing. Sources are the repo READMEs and license files on the main branch.

| Model | Code / weights license | Poses | Metric? | Source | Conf |
|---|---|---|---|---|---|
| DUSt3R | CC BY-NC-SA 4.0 (non-commercial) | via alignment | No, up to scale | https://github.com/naver/dust3r | H |
| MASt3R | CC BY-NC-SA 4.0; some training sets add restrictions | via alignment | **Yes** (`..._metric` checkpoint) | https://github.com/naver/mast3r | H |
| VGGT-1B | Code commercial-friendly; original checkpoint **non-commercial**; `VGGT-1B-Commercial` allows commercial use except military, gated | Yes | No (normalized scale) | https://github.com/facebookresearch/vggt | H |
| VGGT-Ω (May 2026) | FAIR **Noncommercial** Research License, gated | Yes | No claim found (treat as not metric) | https://github.com/facebookresearch/vggt-omega | H license, M metric |
| π³ / Pi3X | Code BSD-3; weights CC BY-NC 4.0 | Yes | Pi3X: **approximate** metric; π³: no | https://github.com/yyfz/Pi3 | H |
| MapAnything | Code Apache 2.0; two weights: CC BY-NC 4.0 and **Apache 2.0** | Yes; accepts known K, poses, depth | **Yes** | https://github.com/facebookresearch/map-anything | H |
| Depth Anything 3 Small, Base | Apache 2.0 | Yes | No | https://github.com/ByteDance-Seed/Depth-Anything-3 | H |
| DA3 Large, Giant | CC BY-NC 4.0 | Yes | No | same | H |
| DA3 Nested Giant-Large | CC BY-NC 4.0 | Yes | **Yes**, metres | same | H |
| DA3 Metric-Large | Apache 2.0 | **No** (monocular) | Yes: `depth = focal_px · out / 300` | same | H |
| D4RT | paper only checked | Yes (paper) | not checked | https://arxiv.org/abs/2512.08924 | L for release |

- "Metric" from a network is a learned prior, not a measurement. Verify against one known length (lesson 03).
- For a video longer than a few hundred frames, memory is the limit: VGGT Table 9; DA3-Streaming claims under 12 GB by sliding windows (README, M); MapAnything memory-efficient mode up to 2000 views on 140 GB (README, M).
- Classical reference: the original 3DGS code license is **research / non-commercial** (Inria and MPII, LICENSE.md), H. gsplat is **Apache 2.0**, H. This matters for product work.

## 4. Capture guidance from tool docs

| Rule | Source | Read | Conf |
|---|---|---|---|
| Use textured scenes; avoid blank walls or empty desks; add objects or posters if needed | https://colmap.github.io/tutorial.html | page | H |
| Similar illumination; avoid high dynamic range (windows, against the sun) and specular surfaces | same | page | H |
| High overlap; each object seen in at least 3 images | same | page | H |
| Move, do not only rotate ("make a few steps after each shot") | same | page | H |
| From video, down-sample the frame rate; more images is not always better | same | page | H |
| Sequential matching for video, with vocabulary-tree loop detection (so revisit places) | same | page | H |
| Overlap **70% or more**; under 50% may fail | https://developer.apple.com/documentation/realitykit/capturing-photographs-for-realitykit-object-capture | page (object capture, not rooms) | H |
| Lock exposure and focus (AE/AF lock); keep zoom, shutter, ISO fixed; diffuse light; avoid reflective, transparent, single-colour objects | same | page | H |
| Keep white balance and aperture fixed; nothing moves; see every surface from several directions | https://research.google/blog/reconstructing-indoor-spaces-with-nerf/ | post | H |
| Reduce motion blur, move slowly, many viewpoints | https://docs.nerf.studio/quickstart/custom_dataset.html | page | H |
| Blur and shallow depth of field cause floaters (Polycam) | https://poly.cam/tools/gaussian-splatting | search only (site returned 403 on the help center) | L |

Loop closure as a filming habit ("end where you started") is sound SfM practice, but no tool doc read here says it in those words. The supported statement is that sequential matching uses loop detection.

## 5. Misconceptions for "How this goes wrong"

| Misconception | Symptom | Correct | Basis |
|---|---|---|---|
| PLY is a splat format / a representation | Loader shows bare points or fails | Container; the attribute schema decides | brief; KHR spec fallback (H) |
| gsplat is a file format | Confused pipeline | Training and rasterization library (Apache 2.0) | license file (H) |
| Splat centers are the surface | Wrong measurements, spiky collisions | Splats are fitted to images; thin, overlapping, semi-transparent; use 2DGS or depth fusion for geometry | SuGaR, 2DGS (H) |
| High PSNR means good geometry | Floaters visible off the capture path | 2DGS Table 3: 3DGS has high PSNR and worst Chamfer | H |
| Stored scale and opacity are usable as they are | Giant or invisible splats | Reference PLY stores log-scale, opacity logit, unnormalized quaternion (glTF stores linear values) | code, KHR spec (H) |
| SfM units are metres | Furniture placed at wrong size | Scale is arbitrary; anchor to a known length | DUSt3R, standard (H) |
| "Metric" models are measurements | Quiet scale error | Learned estimate; check it | reasoning (M) |
| Σ can be optimized directly | Invalid covariance, NaNs | Optimize s and q | 3DGS Sec. 4 (H) |
| Depth sorting is exact | Popping when the view rotates | Sorted by center depth, per tile | 3DGS Sec. 6, 7.4 (H) |
| A render at a new zoom is just a resize | Dilation or shimmering | Train/test sampling rate mismatch | Mip-Splatting (H) |
| OpenCV and OpenGL share axes | Scene upside down or behind the camera | Flip y and z; SPZ, PLY, GLB differ | SPZ README (H); cv-course 08A |
| More frames is always better | Slow SfM, blurry frames hurt | Pick sharp frames with parallax | COLMAP tutorial (H) |
| Spherical harmonics let you relight | Baked shadows move with objects | View-dependent color captured under the filmed light | KHR spec "Image State & Relighting" (H) |
| NeRF stores a voxel grid | Wrong memory intuition | Network weights, 5 MB; cost is in queries | NeRF (H) |

## 6. Unverified or weak (do not publish without checking)

1. Bundle adjustment's origins in the 1950s, and photogrammetry before 1861: no primary source opened.
2. Marching cubes case counts (256 → 14 or 15) and its ambiguity problem: original paper not opened.
3. Exact ratification date of `KHR_gaussian_splatting`: secondary sources say 3 Sep 2026; no Khronos announcement found. The press release found still says release candidate, ratification expected Q2 2026.
4. Mip-Splatting `s/ν̂` (paper) against `s/ν̂²` (code): whether the paper has an erratum was not checked.
5. Polycam and other capture-app guidance: search summaries only.
6. D4RT code and weight release, license, metric output.
7. Whether VGGT-Ω outputs metric scale (no claim seen; not searched exhaustively).
8. Venues of π³ and Depth Anything 3 (cite as arXiv 2025).
9. Section numbers for the Curless-Levoy guided reading (except Sec. 7).
10. GLOMAP's first public (preprint) date; only the ECCV 2024 publication was checked.
11. D4RT, VGGT-Ω and MapAnything numbers beyond those quoted were not extracted.
12. Blur-in-pixels formulas in lesson 04 are our derivation; "variance of Laplacian" for sharp-frame selection is common practice with no source collected.
13. Blog-level figures such as shutter 1/120 s indoors: third-party guides only, not used above.
14. The PMVS CVPR 2007 paper itself was not opened (author site refused the fetch); its abstract read is the 2010 journal version, via an index record.
