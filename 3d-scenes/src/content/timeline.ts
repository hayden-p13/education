// Milestones shown on /timeline, oldest first. Taken from docs/research/METHODS.md section 1 (dates are first public).
// Entries that section 6 lists as unverified are left out.
export type Milestone = {
  /** "2020" or "1980s" */
  when: string
  title: string
  what: string
  /** primary source */
  href?: string
  /** lesson that explains it */
  lesson?: string
}

export const MILESTONES: Milestone[] = [
  { when: '1861', title: 'First surveys from photographs', what: 'Laussedat maps from photographs, an early start of what became photogrammetry.', href: 'https://isprs-archives.copernicus.org/articles/XLIII-B2-2020/893/2020/', lesson: '/course/05-finding-the-cameras' },
  { when: 'Aug 1987', title: 'Marching cubes', what: 'Turns a grid of values into triangles, still how a surface is pulled from a field.', href: 'https://doi.org/10.1145/37401.37422', lesson: '/course/06-building-a-surface' },
  { when: 'Aug 1996', title: 'Volumetric fusion of range images', what: 'Curless and Levoy average signed distances in a grid, the TSDF idea behind depth fusion.', href: 'https://graphics.stanford.edu/papers/volrange/volrange.pdf', lesson: '/course/06-building-a-surface' },
  { when: 'Sep 1999', title: 'SIFT', what: 'Keypoints that can be matched again after changes of scale and rotation.', href: 'https://www.cs.ubc.ca/~lowe/papers/iccv99.pdf', lesson: '/course/05-finding-the-cameras' },
  { when: '2000', title: 'Bundle Adjustment: A Modern Synthesis', what: 'A survey of how to refine cameras and 3D points together, written for computer vision.', href: 'https://inria.hal.science/inria-00548290', lesson: '/course/05-finding-the-cameras' },
  { when: 'Jun 2006', title: 'Poisson surface reconstruction', what: 'Builds a watertight surface from points with normals.', href: 'https://hhoppe.com/poissonrecon.pdf', lesson: '/course/06-building-a-surface' },
  { when: 'Jul 2006', title: 'Photo Tourism', what: 'Recovered viewpoints and sparse 3D points from unordered photo collections, including internet photos.', href: 'https://phototour.cs.washington.edu/Photo_Tourism.pdf', lesson: '/course/05-finding-the-cameras' },
  { when: 'Jun 2007', title: 'PMVS', what: 'Dense multi-view stereo that covers visible surfaces with small oriented patches.', href: 'https://www.di.ens.fr/pmvs/', lesson: '/course/06-building-a-surface' },
  { when: 'Sep 2009', title: 'Building Rome in a Day', what: 'Ran reconstruction in parallel at city scale, on 150 thousand images in under a day.', href: 'https://grail.cs.washington.edu/rome/rome_paper.pdf', lesson: '/course/05-finding-the-cameras' },
  { when: 'Oct 2011', title: 'KinectFusion', what: 'Fused depth-camera frames into one surface in real time.', href: 'https://www.microsoft.com/en-us/research/wp-content/uploads/2016/02/ismar2011.pdf', lesson: '/course/06-building-a-surface' },
  { when: 'Nov 2013', title: 'Voxel hashing', what: 'Made large scenes fit by storing only the occupied blocks of the grid.', href: 'https://niessnerlab.org/papers/2013/4hashing/niessner2013hashing.pdf', lesson: '/course/06-building-a-surface' },
  { when: 'Jun 2016', title: 'COLMAP', what: 'A more robust incremental structure from motion, released as open source.', href: 'https://demuc.de/papers/schoenberger2016sfm.pdf', lesson: '/course/05-finding-the-cameras' },
  { when: 'Dec 2018', title: 'Occupancy Networks', what: 'Stored a shape as a learned inside or outside function.', href: 'https://arxiv.org/abs/1812.03828', lesson: '/course/08-grids-and-neural-surfaces' },
  { when: 'Jan 2019', title: 'DeepSDF', what: 'Stored a family of shapes as a learned signed distance function.', href: 'https://arxiv.org/abs/1901.05103', lesson: '/course/08-grids-and-neural-surfaces' },
  { when: 'Mar 2020', title: 'NeRF', what: 'A scene as a network queried along rays, giving new views from posed photos.', href: 'https://arxiv.org/abs/2003.08934', lesson: '/course/07-nerf' },
  { when: 'Jun 2021', title: 'NeuS', what: 'Got cleaner surfaces by volume rendering a signed distance.', href: 'https://arxiv.org/abs/2106.10689', lesson: '/course/08-grids-and-neural-surfaces' },
  { when: 'Jun 2021', title: 'VolSDF', what: 'Another way to turn a signed distance into density for rendering.', href: 'https://arxiv.org/abs/2106.12052', lesson: '/course/08-grids-and-neural-surfaces' },
  { when: 'Nov 2021', title: 'mip-NeRF 360', what: 'Extended radiance fields to unbounded 360 degree scenes.', href: 'https://arxiv.org/abs/2111.12077', lesson: '/course/07-nerf' },
  { when: 'Dec 2021', title: 'Plenoxels', what: 'Showed a radiance field can live in a sparse voxel grid with no network.', href: 'https://arxiv.org/abs/2112.05131', lesson: '/course/08-grids-and-neural-surfaces' },
  { when: 'Jan 2022', title: 'Instant-NGP', what: 'Hash grids cut per-scene training to minutes.', href: 'https://arxiv.org/abs/2201.05989', lesson: '/course/08-grids-and-neural-surfaces' },
  { when: 'Mar 2022', title: 'TensoRF', what: 'Stored a field as a few planes and lines, small and fast to train.', href: 'https://arxiv.org/abs/2203.09517', lesson: '/course/08-grids-and-neural-surfaces' },
  { when: 'Aug 2023', title: '3D Gaussian Splatting', what: 'Explicit soft primitives that train fast and render in real time.', href: 'https://arxiv.org/abs/2308.04079', lesson: '/course/09-one-splat' },
  { when: 'Nov 2023', title: 'SuGaR', what: 'Flattens splats to pull a mesh out of them.', href: 'https://arxiv.org/abs/2311.12775', lesson: '/course/12-fixing-the-weak-spots' },
  { when: 'Nov 2023', title: 'Mip-Splatting', what: 'Reduces the shimmer and gaps that appear when you zoom.', href: 'https://arxiv.org/abs/2311.16493', lesson: '/course/12-fixing-the-weak-spots' },
  { when: 'Nov 2023', title: 'Scaffold-GS', what: 'Generates splats from anchor points to store less.', href: 'https://arxiv.org/abs/2312.00109', lesson: '/course/12-fixing-the-weak-spots' },
  { when: 'Dec 2023', title: 'DUSt3R', what: 'One network predicts 3D points for an image pair without known cameras.', href: 'https://arxiv.org/abs/2312.14132', lesson: '/course/05-finding-the-cameras' },
  { when: 'Mar 2024', title: '2D Gaussian Splatting', what: 'Flat disks in place of soft balls, for better geometry.', href: 'https://arxiv.org/abs/2403.17888', lesson: '/course/12-fixing-the-weak-spots' },
  { when: 'Apr 2024', title: '3DGS as MCMC', what: 'Trains to a splat budget you choose.', href: 'https://arxiv.org/abs/2404.09591', lesson: '/course/11-training-splats' },
  { when: '2024', title: 'GLOMAP', what: 'Global structure from motion, merged into COLMAP 4.0 in March 2026.', href: 'https://colmap.github.io/changelog.html', lesson: '/course/05-finding-the-cameras' },
  { when: 'Mar 2025', title: 'VGGT', what: 'Cameras, depth and points for many views in one forward pass.', href: 'https://arxiv.org/abs/2503.11651', lesson: '/course/05-finding-the-cameras' },
  { when: 'Dec 2025', title: 'D4RT', what: 'Feed-forward reconstruction of a moving scene from one video; a CVPR 2026 best paper.', href: 'https://arxiv.org/abs/2512.08924', lesson: '/course/05-finding-the-cameras' },
  { when: 'Feb 2026', title: 'Splats in glTF', what: 'KHR_gaussian_splatting gives splats a standard home; a release candidate in February, now marked ratified.', href: 'https://github.com/KhronosGroup/glTF/blob/main/extensions/2.0/Khronos/KHR_gaussian_splatting/README.md', lesson: '/course/13-formats-and-tools' },
]
