# Content guide

Course: "Frames to Spaces", 3D reconstruction and neural scene representations for AI engineers. `docs/BRIEF.md` fixes the lessons and routes, `docs/OUTLINE.md` is the spec and `docs/CONVENTIONS.md` fixes frames, shapes and units. The reader and the lesson rules are in the root `AGENTS.md`. Every lesson uses the upgraded lesson format below, and every lesson on a representation or method answers: what is stored, what is rendered, what is differentiable, and what does it cost?

## Folders and ownership
Each part owns only its folder. Do not edit another part's files, the shell (`src/app`), the shared components or `course.ts` unless the overseer asks.

| Part | Folder | Lessons |
|---|---|---|
| 1, What is a 3D scene? | `src/content/part1` | 01 to 03 |
| 2, From video to geometry | `src/content/part2` | 04 to 06 |
| 3, Learned scenes | `src/content/part3` | 07, 08 |
| 4, Gaussian splatting | `src/content/part4` | 09 to 12 |
| 5, Making it usable | `src/content/part5` | 13 to 15 |
| 6, The room you can talk to | `src/content/part6` | 16 to 20 |

Each part folder holds `index.ts` (route table), `skeletons.ts` (the plan of unwritten lessons), `pages/`, and later `widgets/`, `notebooks/` and `styles/`. Page files are `M<NN><CamelTitle>.tsx`. Glossary terms go in `src/content/glossary/lessons/m<NN>.ts` (export `terms`), intuitions in `src/content/intuitions/lessons/m<NN>.tsx` (export `intuitions`), thumbnails beside them in `m<NN>Pictures.tsx`. Both folders are read automatically, so there is no list to edit. Timeline entries go in `src/content/timeline.ts`.

## Skeleton pages (outline phase)
An unwritten lesson is drawn from data only. Edit the entry in `part<N>/skeletons.ts`; no component changes.

```ts
l09: {
  title: 'One Gaussian: mean, covariance, opacity, color, projection',
  short: 'One splat',                       // optional sidebar label
  question: 'What is one splat, and what does it look like on screen?',
  chips: ['covariance', 'projection'],
  buildsOn: ['/course/08-grids-and-neural-surfaces'], // earlier lessons only
  related: [],                              // optional, earlier or later
  background: ['cv:/course/08-2-neural-3d'],          // keys in otherCourses.ts
  sections: [{ title: 'A splat is handful of numbers', covers: ['...'] }], // H3s, mini TOC and search
  figures: [{ title: '...', about: '...' }],
  widgets: [{ title: '...', about: '...' }],
  code: [{ title: '...' }],
  inTheWild: [{ title: '...' }],
  checks: ['A question the lesson lets you answer?'],
},
```
All values are plain strings (no JSX or TeX). The `buildsOn` links in place today are a placeholder chain, each lesson on the one before; set the real ones with the outline. A link to another course needs a key in `OTHER_COURSE_PAGES` (`src/content/otherCourses.ts`), and a test checks the route exists there.

**Writing a lesson.** Replace the page file, delete `status: 'skeleton'` from its entry in `index.ts`, and make `sections` titles match the `<H3>` texts (or write `headings: heads(...)` in the entry after the spread). The finished-lesson tests then apply. Add `upgraded: true` to the entry once the page has `<PyStep>` cells. Keep `path` first in each entry.

## Anatomy of a page
- The page file under `part<N>/pages/` has a **default export**. The shell renders the breadcrumb, title block (title, reading time, chips, question, "Builds on" and "Related"), the body, "Background in other courses", "Mark as done" and previous/next. **Do not repeat those in the page.** The body starts with the refresher, then the first `<H3>`.
- **`prereqs` ("Builds on")** list only what a lesson truly needs and always point at earlier lessons (a test enforces it).
- **One sitting per lesson**, 20 to 30 minutes. Reading time is computed at build time by `scripts/readingTime.ts`; `scripts/readingTime.test.ts` fails a lesson over 35 minutes.
- `src/content/elements.test.ts` enforces on every finished page: one refresher before the first section, 3 to 5 sections, 1 or 2 derivations, 2 to 4 widgets (imported from a `widgets/` folder), 1 to 3 "How this goes wrong" boxes, at least one In the wild, runnable Python, one Further reading with at most three links, at most one paper guide, a practical takeaway and one `<Checks>` block with three questions.
- Import shared pieces from `'../../../components'`.
- Wrap the page in `<div className="mNN">`. Part CSS goes in `part<N>/styles/`, imported by the page, every rule scoped under that class. Use only token variables, never literal colors.
- The slug starts with a digit. An id may too (`3d-gaussians`): use `getElementById` or an attribute selector, never `querySelector('#3d-...')`. Never start a CSS class or a JavaScript name with a digit.

## Lesson elements and glossary
- **Lesson components** (`src/components/Lesson.tsx`): `<Refresher>`, `<GoesWrong title symptom cause fix>`, `<FurtherReading items={[{ title, href, why }]}>` (at most three), `<ReadingPaper paper href read skip notation keyFigure claims>`, `<Term id>` (links a term's first use to `/glossary#id`, with the definition as a tooltip).
- **Glossary.** A term is `{ id, term, aka?, def, where }`: `id` kebab-case, `def` one or two plain sentences, `where` the defining lesson and H3 (`/course/09-one-splat#...`). Every term is linked with `<Term id>` somewhere (a test checks it).
- **Outline components** `<Planned>`, `<Covers>`, `<Questions>` are for skeleton pages only. None may remain in a finished page.

## Components (finished pages)
| Component | Props |
|---|---|
| `<H3 id?>` | h3 with a hover "#" link. `id` defaults to `slugify(text)` |
| `<Code lang file>{String.raw`...`}</Code>` | `lang`: python, bash, text |
| `<Note kind label>` | `kind`: key (default), warn, mac, question. `label` has sensible defaults. Put `<p>`/`<ul>` inside. `question` is a "predict first" prompt |
| `<InTheWild title field draft label>` | callout for a real application. `title` is the headline, `field` the area ("Search", "Vision", "LLMs", "Robotics", "Graphics"), `draft` shows a dashed frame and a "Draft" badge. Children are prose and optionally a small `<Fig>` |
| `<Walk><Walk.Step>..</Walk.Step></Walk>` | numbered steps (wrap in an `<h4>Walkthrough</h4>` yourself) |
| `<Fig caption wide controls readout ref id>` | figure frame with horizontal scroll. `wide` makes the svg min 680px. `controls`/`readout` go above/below the drawing |
| `<Checks title?>` + `<Check q>` | `q` is the question (string or JSX), children are the answer in `<p>` |
| `<TryIt label?>` | children are `<li>` items |
| `<Controls anim label showBack speeds>` | Play/Pause, Step, Reset, optional Back and speed select. Children = extra inputs |
| `<Readout ref live>` | monospace readout box |
| `<Table label?>` | wraps `<thead>`/`<tbody>`; `className="num"` on numeric `<td>` |
| `<M>{String.raw`...`}</M>` | inline KaTeX math (TeX source as a string child) |
| `<Math label?>{String.raw`...`}</Math>` | display KaTeX math, centered, scrolls sideways; `label` is a right-aligned tag such as `"(1)"` |
| `<Slider label min max step value onChange format? unit?>` | labelled range input with a mono value and `aria-valuetext` |
| `<Toggle label checked onChange>` | labelled checkbox |
| `<Select label value options onChange>` | labelled select; `options` is values or `{ value, label }[]` |
| `useSweep({ from, to, steps, value, setValue, intervalMs?, autoplay?, onFrame? })` | parameter sweep on top of `useAnimation`; returns the `AnimationApi` for `<Controls>` |
| `<Widget title id?>` | framed interactive block, renders `data-widget` |
| `<Chip>` | inline chip |
| `<RawSvg markup>` | trusted raw SVG string, rendered verbatim |
| `useUid()` | page-unique id prefix for SVG marker ids |
| `svg` | `S, R, T, L, wipe, defs, restart, pct` helpers for imperative drawing |

Plain CSS classes also available in JSX: `.timeline`, `.flow` (`span.st`, `span.ar`), `.two > .card`, `.ladder > .rung`, `.refs`, `.foot`, `.tag`, `.tbl`, and all SVG classes `.s-box .s-panel .s-acc .s-accf .s-heat .s-heatf .s-ok .s-okf .s-mute .s-waste .s-pend .s-line .s-lineacc .s-lineheat .s-grid .s-dash .s-none .ah .ah-acc .ah-heat .t .t-s .t-b .t-h .t-acc .t-heat .t-on .mid .end .slide`.

## Headings (search and mini TOC)
`headings` in `index.ts` lists the page's h3s: `heads("Text one", "Text two")`. `heads` comes from `src/content/slug.ts` and uses `slugify`, and `<H3>` uses the same function, so ids match as long as the text is identical. For duplicate or very long texts give an explicit id on both sides: `heads(["my-id", "Text"])` and `<H3 id="my-id">`. Keep the list in page order and update it when you add or remove h3s. `src/content/headings.test.tsx` renders every page and fails if the rendered h3 ids differ from `headings`, so it catches drift.

## Code blocks
Use a `String.raw` template so backslashes stay literal. Only two things need escaping inside the template: a backtick (`\``) and the sequence `${` (write `\${`). Start with a newline right after the opening backtick (it is trimmed). `{}` and `<` are safe inside the template.

## Static SVG: JSX or RawSvg?
- **Small or regular figures** (a grid, a few arrows): write JSX. Convert `class` to `className`, `stroke-width`-style attributes to camelCase, numeric attributes to `{n}`, `marker-end="url(#a)"` to `markerEnd={`url(#${id})`}`. Use `useUid()` for marker ids. Use arrays to generate repeated lines.
- **Large hand-drawn diagrams**: paste the markup into a `String.raw` constant and render `<RawSvg markup={...} />` inside `<Fig>`. It is verbatim. Do not put untrusted input in it.
- Both go inside `<Fig caption={...}>`. The `<svg>` must keep `role="img"` and its `aria-label`.

## Animation mechanics (useAnimation)
1. `const svgRef = useRef<SVGSVGElement>(null)`; render `<svg ref={svgRef} viewBox=... role="img" aria-label=... />` (empty).
2. Call `useAnimation({ steps, onFrame, intervalMs, hold?, initialSpeed?, initial?, autoplay? })`. `steps` is the index of the last frame (frames are `0..steps`). `onFrame(t, steps)` draws frame `t` into the svg using `svg.wipe/R/T/L/defs` and may return an HTML string for the readout.
3. Render `<Fig ref={anim.ref} controls={<Controls anim={anim} speeds={[1,2,4]}>extra inputs</Controls>} readout={<Readout ref={anim.readout} />} caption=...>`. `anim.ref` makes it autoplay only while 30% visible, pause when off screen, and never autoplay with reduced motion (it then rests on the finished frame).
4. If a checkbox or select changes what is drawn or the frame count, keep it in React state and call `refresh` from an effect (`const { refresh } = anim; useEffect(() => refresh(), [dep, refresh])`).
5. No `document.getElementById`, no globals, no timers of your own.
6. Widgets with sliders and no frame sequence: keep inputs in React state and redraw in a `useEffect`, or build the svg declaratively. Wrap in `<Widget title>`.

The hook returns `ref, readout, t, steps, playing, speed, setSpeed, play, pause, toggle, step, back, reset, goto, redraw, refresh`.

## Widgets
Contract: every interactive is a `<Widget title>` or a `<Fig>` driven by `useAnimation` (sequence) or `useSweep` (parameter) plus `<Controls>`. Play, Step, Reset and reduced motion then behave the same everywhere.
- Never use your own timers, globals or `document.getElementById`.
- Draw in an SVG using tokens and svg classes, never literal colors.
- Put shared math in a small `.ts` module with its own tests, following `docs/CONVENTIONS.md`.
- Use a seeded generator for random data so the drawing is deterministic.
- The widget must fit at 400px wide: use a `viewBox` that scales, or `<Fig wide>`.
- Sweep widgets use `useSweep`, which defaults to `autoplay: false`, so a page never moves parameters on its own.

## Python code
- NumPy first. Code in `<PyStep>` runs in the page with NumPy only; show PyTorch or library code (gsplat, COLMAP) in `<Code>` and say what was and was not run.
- Make it self-contained: synthesize data with a seeded `np.random.default_rng(0)`; do not read files you do not ship.
- Record in `src/components/py/taught.ts` which NumPy names each lesson introduces.

## Links
Internal links use `<Link to="/course/09-one-splat">` from `react-router-dom`, optionally with a `#h3-id`. Sibling courses are plain `<a href={otherCourseHref('cv:/course/08-2-neural-3d')}>`, never `<Link>`. Recap in a few lines and link; never repeat a lesson of another course.

## JSX gotchas
`class` is `className`, `for` is `htmlFor`. Literal `{`, `}`, `<`, `>` in text: write `{'{'}`, `{'}'}`, `&lt;`, `&gt;` (or `{'<'}`). Use `{" "}` for significant whitespace at line ends. Put fragments `<>..</>` in `caption`/`q` props when they contain markup.

## Math
Use `<M>` (inline) and `<Math>` (display). The TeX is a `String.raw` template string, so a backslash is literal; only a backtick and `${` need escaping.

```tsx
<p>The map sends the basis to the columns: <M>{String.raw`A\mathbf{e}_1 = \mathbf{a}_1`}</M>.</p>
<Math label="(1)">{String.raw`\mathbf{y} = A\,\mathbf{x}`}</Math>
```
- Transpose is `^\top`, equality up to scale is `\simeq`, vectors are `\mathbf{x}`. Matrices use `bmatrix`, multi-line equations use `aligned`.
- Symbols must match `docs/CONVENTIONS.md`.
- Bad TeX renders as a red `code.katex-error` and fails the heading test, so run it.
- KaTeX inherits the text color in both themes; do not set colors.

## Writing rules
Plain, active voice. No em-dash asides. No filler. Picture before formula. Web-verify every current fact against a primary source and record the source.

## Checks before reporting
- `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`.
- `npx vitest run src/content -t "/course/09"` runs only one route's heading test.
- For a base-path preview, set `VITE_BASE=/education/3d-scenes/` on both `npm run build` and `npx vite preview`.
- Headless checks: `scripts/headless/README.md`.

## Upgraded lesson format
The intuition-first format, taken from `linear-algebra`, where the user approved it (the root `AGENTS.md` points there). Every lesson of this course is written in it. The user's rule: **intuition is the backbone**; numbers, code and formulas only serve it. A near-beginner should finish each section able to explain the idea in plain words and redraw its picture.

### What an upgraded lesson has
- **Named intuitions**, as many as the lesson needs (6 to 8 in the linear algebra pilot), each in a `<KeyIdea>` box with a "Where the picture breaks" footer. Sections build out from them.
- **Every section runs picture → words → formula → code.** A widget, figure or hand example you can see; the idea in plain words; the formula, immediately **read in words** ("In words: Ax is a mix of A's columns, weighted by x"); then a stepped notebook cell that checks it.
- **Colour-coded symbols**: the same colour for a symbol in figures, prose, equations, notebook drawings and widgets (see below).
- **All code is stepped `<PyStep>` notebooks** on data from the running example (a living room and a bedroom filmed on a phone: camera poses, points, splats, masks), each with a "Guess first" prompt, at least one bug cell tied to a "How this goes wrong" box, and arrays drawn, not just printed. A widget follows a cell where natural (`useNotebookValue`).
- Derivations in "Show the algebra" folds, two `<ExplainBack>` prompts, one verified `<PaperWrites>` line near the end, and `<CanSay>` ("You can now say", one claim per key idea) before `<Checks>`.
- Everything a finished lesson already had stays: refresher, opening question, In the wild, Reading the paper, How this goes wrong, practical takeaway, further reading, Builds on and Related, glossary links, three checks. Keep H3 texts stable once other pages link to them. When you rewrite prose, carry over every `<Term id>` first-use link of the old page (compare the sets with `grep -o 'Term id="[a-z0-9-]*"'` before and after); `glossary.test.ts` only catches a term that no page links.
- Reading time at most 35 minutes, target 20 to 30. Each `PyStep` costs 1 minute; fold contents count as prose. Measure a page while you write: `node --experimental-strip-types --input-type=module -e "import { estimatePage } from './scripts/readingTime.ts'; console.log(estimatePage(process.argv[1]))" src/content/<area>/pages/<Page>.tsx` (the rounding moves in whole minutes, so leave a margin of about 100 words below the next minute). Cut repetition and "read the output" paragraphs (the cell shows the output) before cutting intuition; split the lesson if it still does not fit.

### Marks vocabulary
A small, fixed set. All come from `../../../components`.

| Mark | Use |
|---|---|
| `<Term id>` | A defined word, at its first use (links to the glossary). |
| `<b>` bold | The key claim of a paragraph, at most one per paragraph. Reading only the bold should summarize the lesson. |
| `<Hi>…</Hi>` | Highlighter for a rare "aha" line (1 to 3 per lesson, never whole paragraphs). |
| `<KeyIdea id breaks>` | A named intuition. `id` must exist in the intuitions registry (one box per entry, on that entry's lesson); the box title is the registry name; `breaks` is the "Where the picture breaks" footer. Anchor `idea-<id>`; listed in the margin mini-map; visible in skim mode. Body: 1 to 3 sentences with one `<b>`. |
| `<GoesWrong title symptom cause fix>` | Warning box for pitfalls ("How this goes wrong"). |
| `<Algebra title kind?>` | "Show the algebra" fold for a derivation (`kind="derivation"`, which counts as the lesson's derivation) or a long side note. Closed by default; opens for a URL hash inside it and when printing. |
| `<ExplainBack prompt>model answer</ExplainBack>` | "Explain it in two sentences", then a model answer a beginner could have written. Two per lesson. |
| `<PaperWrites paper href tex where>decoding</PaperWrites>` | One real line of paper notation (quote verified on the web), its citation, and a symbol-by-symbol decoding in the lesson's notation, flagging notation clashes. One per lesson. |
| `<CanSay><li>…</li></CanSay>` | "You can now say", before `<Checks>`. One per lesson. |
| `<Sym c="a">u</Sym>` | A colour-coded name in prose (bold-ish weight, so colour is never the only cue). |

Keep `<Note label="Practical takeaway">` and `<Note kind="question" label="Predict first">`; `<Note kind="key">` is not used on upgraded pages (a `KeyIdea` replaces it).

### Colour-coded symbols
Five hues, tokens `--sym-a` to `--sym-e` (a = accent teal, b = pink, c = green, d = violet, e = amber; contrast is checked by `scripts/tokens.test.ts`). In TeX use `\ca{…}` to `\ce{…}`; in prose `<Sym c="a">`; in notebook steps `colors: { a1: 'a' }`; in SVG `.s-sym-a` (stroke), `.f-sym-a` (fill), `.t-sym-a` (text). Colour only the recurring named symbols of the central formulas. The course-wide meaning of each hue is set in `docs/CONVENTIONS.md`.

### Named intuitions registry
- One file per lesson: `src/content/intuitions/lessons/mNN.tsx` (exports `intuitions`) and `mNNPictures.tsx` (thumbnails). `index.ts` reads the folder.
- Entry: `{ id, name, lesson, summary, builds?, Picture? }`. `id` kebab-case and unique; `summary` one or two plain sentences (no TeX, markup or em dashes); `builds` lists ids from the same or an earlier lesson only (no forward links, no cycles); `Picture` a small SVG (viewBox about 160 by 100, `role="img"` and `aria-label`, `className="idea-svg"`, tokens and `.sym-*` classes only, labels never clipped: a centered caption of n characters is about 5n units wide, so keep its center at least 3n units from either edge). Colours keep their meaning here too: a second answer that is not the fit (the median beside the mean, a noise curve) is neutral, not another symbol colour.
- The Intuitions page (`/intuitions`: cards plus a map of which idea builds on which, one column per lesson), ⌘K search and `intuitions.test.tsx` all read the registry; the test also checks that every entry is used by exactly one `<KeyIdea>` on its lesson page.
- Link to an idea with `<Link to="/intuitions#three-faces">` or to its box with `<Link to="/course/09-one-splat#idea-three-faces">`.

### Navigation (nothing to write)
- The margin mini-map lists the page's `[data-key-idea]` boxes under "On this page" (from 1280px wide; narrower screens get a "Key ideas on this page" fold under the title block).
- Skim mode (switch next to the reading time, `localStorage['3d-scenes-skim-mode']`) keeps only `h3`, `.keyidea`, `.fig`, `[data-widget]`, `.check` and `.cansay` among the children of the page's single wrapper `<div className="mNN">`. Keep that structure; a wrapper element that contains one of those stays visible whole.

### Runnable notebooks
Code runs in the page (Pyodide with NumPy, self-hosted, loaded on the first Run). Lesson code lives in a data module; the page places steps in the prose.

```ts
// src/content/part1/notebooks/m01.ts
import { notebook } from '../../../components/py/notebook'
export const spanNb = notebook({
  id: 'm01-span', title: 'Is the target in the plane?', lesson: '/course/09-one-splat',
  steps: [
    { id: 'arrows', title: 'Points seen by two cameras', code: String.raw`import numpy as np ...`,
      show: ['a1', 'a2'], as: { A: 'warp' }, colors: { a1: 'a', a2: 'b' }, expect: ['coefficients [ 1.5 -0.5]'] },
    { id: 'bug', title: 'Find the bug', code: String.raw`...`, bug: { error: 'ValueError', hint: 'Read the shapes', fix: String.raw`...` } },
  ],
})
```
```tsx
<PyStep nb={spanNb} id="arrows"><p>Guess first: is b_out in the plane?</p></PyStep>
```
- **Steps tell a story** with titles like "Step: a food blob in pixels". Give each independent story its own notebook (07 has four: boxes, depth, robust, cond), so running a late step does not first run unrelated cells, and a bug step only blocks its own story. Steps of one notebook share one Python namespace and may be spread through a section; running step k first runs earlier steps that have not run. A page may use several notebooks. No hard line limit: clear structure, not brevity.
- **Predict first.** `PyStep` children are the "Guess first" prompt; the run confirms or surprises.
- **Recognizable data.** Shelf counting, fall detection, food portion estimation, pixels, images, embeddings. Seeded random data only where randomness is the point.
- **Arrays drawn.** By default a step draws the variables it assigned: a 1-D length 2 is an arrow in one shared plane, length 3 a 3-D sketch, longer a strip of cells; a 2-D array is a coloured grid; `uint8` `(H, W, 3)` is an image; scalars are chips. `show` picks the variables (`[]` for none); `as` hints: `arrow`, `arrow3`, `vector`, `grid`, `heatmap`, `columns` (columns as arrows), `warp` (2x2: grid plus the warped unit square), `image`; `colors` takes slots `a` to `e`.
- **Bug cells.** At least one per lesson, placed right after the "How this goes wrong" box it illustrates: `bug: { error, hint, fix }`. The cell must raise `error`; a silent bug raises through an `assert` against a hand-predicted answer. "Show the fix" loads `fix`, which must run clean. A bug step may sit anywhere in a notebook: when a later step runs its earlier steps first, an unfixed bug step is skipped (`planRun` in `stepStatus.ts`). So later steps must not rely on names that only the bug step defines.
- **Only taught tools.** A notebook may use the baseline NumPy in `src/components/py/taught.ts` plus the names its own lesson and earlier lessons introduce; add a name to the lesson that first teaches it. Explain a black-box name in one plain sentence at first use. No `torch`, `cv2`, `scipy`, `matplotlib` (Pyodide has NumPy only); mention such libraries in prose.
- **Missing routine? Build it from taught pieces when that teaches the idea.** Lessons 05A and 05B need null spaces before the SVD exists, so they write a short `rref` and `null_basis` (special solutions) from lesson 04's elimination: the helper is the intuition ("a null vector is a column dependency"). Membership in a column space is `matrix_rank([A | b]) == matrix_rank(A)`; splitting a vector into two complementary subspaces is `solve` on the two bases side by side ("a basis is a recipe"). Reach for an untaught black box (`lstsq`, `svd`, `pinv`) only when no such route exists, and then explain it in one sentence.
- **Silent numeric drift needs a threshold bug cell.** A bug that only shows after many float32 updates (a rotation that stops being orthogonal) is a cell that loops, then `assert`s a defect threshold taken from a measured run (08 asserts 6.0e-04 after 10,000 updates; leave a margin, Pyodide and desktop NumPy differ in the last digits), and a fix that repairs it (QR every 100 steps).
- **Hand over what is not yet taught.** When an idea needs an object a later lesson teaches (09's diagonalizing basis, eigenvectors in 10A), give the learner the object as data, say once where its name and recipe come, and keep the word out of widgets and prose.
- **Tolerances.** Any helper that decides "zero or not" on float data takes a `tol` argument, and the lesson says where the tolerance comes from (the gap or plateau, never the default).
- **Stable output.** `expect` lists substrings of printed output. Print shapes and rounded numbers. The browser Python is 32-bit, so integer arrays are `int32`; never put timings in `expect`.
- **Widgets that follow a cell.** `useNotebookValue(nb, 'A')` gives the latest JS value of a Python variable (undefined before any run). Give the widget an optional `follow={{ nb, name }}` prop (see `NbSync` in `part1/widgets/m02/MatrixViews.tsx`) so it still works on its own. Ignore values of the wrong shape, and clamp or snap followed values to the widget's slider ranges so an edited cell never draws off the canvas. Put the cell's "edit me" line and the widget next to each other, and say in the Guess-first prompt that the widget follows. Every run republishes all variables of a notebook, so a widget that follows several variables (06's ProjectionPlayground follows `a` and `b` in line mode and `report` in plane mode) must react only to a value that changed: its `NbFollow` (`part2/widgets/m06/NbFollow.tsx`) compares the entries with the last ones it reported. Without that, the last follower in render order wins after every run. Check each follow with `interact.mjs` in a config whose earlier runs touched the other followed variables.
- Reading time counts each `PyStep` as one code block and its children as prose. Static `<Code>` blocks stay valid for lessons not yet upgraded.

### Upgraded marker and tests
- Add `upgraded: true` to the lesson's entry in `src/content/<area>/index.ts`. `elements.test.ts` requires the marker exactly on pages that contain `<PyStep`, and the build counts it into `dist/meta.json` for the home page's "Upgraded U / M" line.
- A page with `<PyStep` must also have: at least 3 `<KeyIdea>` and one with `breaks=`, exactly one `<CanSay>` before `<Checks>`, at least one `<ExplainBack>` (the format asks for two), exactly one `<PaperWrites>`, at least one `<Hi>`, and no `<Note kind="key">`. Derivations may be `<h4>Derivation: …</h4>` or `<Algebra kind="derivation">`.
- `src/content/notebooks.test.ts` runs every notebook in Node Pyodide: steps print their `expect` strings, bug steps raise `bug.error` and their fix runs, only taught names are used.
- `intuitions.test.tsx` checks the registry (ids, summaries, builds order, pictures, one `KeyIdea` per entry).
