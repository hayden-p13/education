# Headless checks

Adapted from `linear-algebra/scripts/headless`. They launch Chrome with `--headless=new` and a throwaway profile; never point them at a real browser profile.

```sh
VITE_BASE=/education/cv-course/ npm run build
VITE_BASE=/education/cv-course/ npx vite preview --port 4321

# every route x light/dark x 1400/400px: console errors, overflow, top bar fit, screenshots
node scripts/headless/layout.mjs http://localhost:4321/education/cv-course <outDir> /snowman /snowman/02-spotting-edges
# lesson 02 with mouse, touch and keys, plus the header switch
node scripts/headless/snowman.mjs http://localhost:4321/education/cv-course <outDir>
```

lesson01.mjs, lesson03.mjs, lesson04.mjs and lesson05.mjs play the other lessons (usage is at the top of each file). To keep a run short, set `ONLY=light_400` (or another theme and width) for layout, snowman, lesson01 and lesson03.

Put `<outDir>` in a scratch folder outside the repo.
