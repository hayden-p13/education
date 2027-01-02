// Pages of sibling courses that lessons here link to for background. Keys are "cv:<route>" (cv-course, Pixels to
// Worlds) or "la:<route>" (linear-algebra, Grids to Gradients). otherCourses.test.ts checks every route exists.
export const OTHER_COURSE_PAGES: Record<string, string> = {
  'cv:/course/01-1-the-camera-model': 'Pixels to Worlds 01.1 The camera model',
  'cv:/course/01-2-calibration-and-back-projection': 'Pixels to Worlds 01.2 Calibration, color and back-projection',
  'cv:/course/02-2-features-and-homography': 'Pixels to Worlds 02.2 Features, homography and RANSAC',
  'cv:/course/03-1-two-view-geometry': 'Pixels to Worlds 03.1 Two-view geometry',
  'cv:/course/03-2-stereo-sfm-and-slam': 'Pixels to Worlds 03.2 Stereo, SfM and SLAM',
  'cv:/course/06-2-segment-anything': 'Pixels to Worlds 06.2 Segment Anything and measurement',
  'cv:/course/08-1-depth-and-point-clouds': 'Pixels to Worlds 08.1 Depth and point clouds',
  'cv:/course/08-2-neural-3d': 'Pixels to Worlds 08.2 NeRF, splatting and feed-forward 3D',
  'cv:/course/08a-differentiable-rendering': 'Pixels to Worlds 08A Differentiable rendering (advanced)',
  'cv:/course/09-vision-language-models': 'Pixels to Worlds 09 Vision-language models',
  'cv:/course/10d-3d-from-generative-priors': 'Pixels to Worlds 10D 3D from generative priors (advanced)',
  'cv:/course/11-shipping-vision': 'Pixels to Worlds 11 Shipping vision',
  'la:/course/06-dot-products-and-projection': 'Grids to Gradients 06 Dot products and projection',
  'la:/course/08-orthogonal-matrices': 'Grids to Gradients 08 Orthogonal matrices',
  'la:/course/09-change-of-basis': 'Grids to Gradients 09 Change of basis',
  'la:/course/11-symmetric-matrices': 'Grids to Gradients 11 Symmetric matrices',
  'la:/deep/camera-matrix': 'Grids to Gradients D1 The camera matrix',
  'cv:/course/02a-1-fourier-and-aliasing': 'Pixels to Worlds 02A.1 Fourier and aliasing (advanced)',
  'la:/course/12b-using-the-svd': 'Grids to Gradients 12B Using the SVD',
  'la:/course/14-derivative-is-linear': 'Grids to Gradients 14 The derivative is a linear map',
  'la:/course/16b-gauss-newton-and-lm': 'Grids to Gradients 16B Gauss-Newton and Levenberg-Marquardt',
  'la:/deep/fourier': 'Grids to Gradients D2 Fourier as a change of basis',
}

const FOLDER: Record<string, string> = { cv: 'cv-course', la: 'linear-algebra' }

/** Link to a sibling course page (courses deploy side by side under one base). */
export function otherCourseHref(key: string): string {
  const at = key.indexOf(':')
  return `${import.meta.env.BASE_URL}../${FOLDER[key.slice(0, at)]}${key.slice(at + 1)}`
}
