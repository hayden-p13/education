# Frames to Spaces

A web course on 3D reconstruction and neural scene representations for AI engineers: how scenes are stored, rebuilt, rendered and shipped, from classical geometry through NeRF to 3D Gaussian splatting, and then how to edit one by chatting with it. Twenty lessons in six parts, with a glossary, an intuitions page and a timeline. Vite + React + TypeScript, React Router, plain CSS tokens ("Daylight" light theme by default and a "Neon" dark theme). The app shell comes from `linear-algebra`.

Status: skeleton. All 20 lesson pages show their title, question and plan; none is written. `docs/BRIEF.md` is the brief, `docs/OUTLINE.md` the spec, `docs/CONVENTIONS.md` the notation and `docs/CONTENT_GUIDE.md` explains how to write a page.

## Run
```bash
npm ci
npm run dev        # http://localhost:5173
npm run typecheck  # tsc -b
npm run lint       # oxlint
npm test           # vitest
npm run build      # typecheck + production build into dist/
npx vite preview --port 4323
```
Progress, the theme, the sidebar state and skim mode are stored in `localStorage` under `3d-scenes-*` keys (`3d-scenes-progress-v1`, `3d-scenes-theme`, `3d-scenes-sidebar-collapsed`, `3d-scenes-skim-mode`). The app works without it. Press Cmd/Ctrl+K to search.

## Layout
`src/app` shell, router, search, progress, and the glossary, intuitions and timeline pages. `src/components` shared lesson components, KaTeX `M`/`Math`, the widget kit, runnable Python cells (`py/`) and `SkeletonPage`. `src/content/part1` to `part6` route tables, skeleton data and pages; `course.ts` titles and parts; `otherCourses.ts` links to sibling courses; `glossary`, `intuitions` and `timeline.ts` reference data. `vendor/pyodide` holds the NumPy wheel for the in-page Python.

## Deploy
Built as part of the `education` monorepo: the root `scripts/build-site.mjs` builds it with `VITE_BASE=/education/3d-scenes/` once its status in `courses.json` is `live`. `scripts/postbuild.mjs` writes `meta.json`, `404.html` and one copy of `index.html` per route. Skeletons count as lessons in `meta.json` but never as upgraded, and the learner cannot mark them done. `vercel.json` and `public/_redirects` handle the fallback on other hosts.
