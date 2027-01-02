# Headless checks

Dependency-free headless Chrome checks. They launch Chrome with `--headless=new`, a throwaway `3d-chrome-profile-*` folder (removed on exit) and a free debugging port; never point them at a real browser profile.

```sh
# preview the base-path build first
VITE_BASE=/education/3d-scenes/ npm run build
VITE_BASE=/education/3d-scenes/ npx vite preview --port 4323

# layout: every route x light/dark x 1400/400px; console errors, overflow, clipped SVG text, KaTeX errors, external requests, screenshots
node scripts/headless/layout.mjs http://localhost:4323/education/3d-scenes <outDir> / /course/01-from-video-to-room /glossary /timeline

# the splat room on lesson 10: three modes by mouse and touch, both themes, 1400/400px; GPU pixels against the CPU math, frame times
node scripts/headless/splat.mjs http://localhost:4323/education/3d-scenes <outDir>

# interaction (once lessons have notebook cells): dependency runs, bug cells and fixes, widgets following cells
node scripts/headless/interact.mjs http://localhost:4323/education/3d-scenes <outDir> <config.json>
```

The config format is described at the top of `interact.mjs`. Put `<outDir>` in a scratch folder outside the repo.
