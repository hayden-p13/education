import type { Skeleton } from '../skeleton'

// Part 6 skeleton data, filled from docs/outline/parts-5-6.md (the spec). See docs/CONTENT_GUIDE.md.
export const skeletons = {
  l16: {
    title: 'Which splats are the sofa? Lifting masks and language into 3D',
    short: 'Which splats are the sofa?',
    question: 'The file holds a million splats and no word “sofa”. How do you find it?',
    chips: ['2D masks', 'lifting', 'identity labels', 'language features', 'licenses'],
    buildsOn: ['/course/05-finding-the-cameras', '/course/10-drawing-millions'],
    related: ['/course/12-fixing-the-weak-spots', '/course/13-formats-and-tools'],
    background: ['cv:/course/06-2-segment-anything', 'cv:/course/09-vision-language-models', 'la:/course/06-dot-products-and-projection'],
    sections: [
      {
        title: 'A splat scene has no objects',
        covers: ['Training optimizes color, not identity', 'Segment Anything models give 2D masks and tracks, not 3D objects'],
      },
      {
        title: 'Lift masks by voting',
        covers: ['A mask pixel votes for the splats that painted it, weighted by how much', 'Label by the largest vote and keep the share as confidence'],
      },
      {
        title: 'Three families, three costs',
        covers: ['A feature per splat, one object ID per splat, or asking a model on rendered views', 'Extra bytes per splat for each choice'],
      },
      {
        title: 'Where selections fail, and what you may ship',
        covers: [
          'Straddling splats, unfilmed backs, granularity, twin objects, glass',
          'Some reference code is non-commercial; check what a repository builds on',
        ],
      },
    ],
    figures: [
      { title: 'The reference system, first two boxes', about: 'Read-only scene and labeled objects.' },
      { title: 'One ray across the sofa edge', about: 'Vote weights split between sofa and wall.' },
    ],
    widgets: [
      { title: 'Vote it into 3D', about: 'Add camera views and a wrong mask ID; watch labels, halos and unseen splats.' },
      { title: 'Ask in features', about: 'Fixed queries over precomputed vectors with a threshold; no live text encoder.' },
    ],
    code: [
      { title: 'Compositing weights and vote accumulation' },
      { title: 'Overwriting instead of voting (bug cell)' },
      { title: 'A cosine query over object features' },
      { title: 'Offline: masks and a lifting method on your frames (not run in the page)' },
    ],
    inTheWild: [{ title: 'Ask a multimodal model about views', about: 'One research agent shows it several views and close-ups, with no stored language features for the query.' }],
    checks: [
      'A splat collects weight 0.6 for sofa and 0.5 for wall. What do you do with it?',
      'Why can the back of the sofa end up with no label at all?',
      'The app must answer “the thing I put my keys in”. Which family of methods can?',
    ],
  },
  l17: {
    title: 'From request to action: scene description, tools and grounding',
    short: 'From request to action',
    question: '“Put a blanket on the sofa.” Which sofa, which part of it, and who decides the centimetres?',
    chips: ['scene graph', 'oriented boxes', 'tool calls', 'grounding', 'ways to edit'],
    buildsOn: ['/course/03-coordinates-and-scale', '/course/06-building-a-surface', '/course/16-which-splats-are-the-sofa'],
    related: ['/course/05-finding-the-cameras'],
    background: ['cv:/course/09-vision-language-models', 'cv:/course/08-1-depth-and-point-clouds'],
    sections: [
      {
        title: 'Measure first: the object list',
        covers: ['Labels, oriented boxes, support surfaces and floor in a levelled y-up world', 'κ, metres per scene unit, from one length the user confirms'],
      },
      {
        title: 'What a vision model can and cannot judge',
        covers: ['Published spatial scores trail people', 'Geometry gives sizes; the model says which one and whether it looks right'],
      },
      {
        title: 'A few typed tools',
        covers: ['No tool takes raw coordinates', 'A valid call is not a sensible one', 'When to ask and when to just choose'],
      },
      {
        title: 'Three ways to change a scene',
        covers: ['Insert an object, optimize splats with a 2D editor, or generate a region', 'Why this course inserts: exact, consistent, easy to undo'],
      },
    ],
    figures: [
      { title: 'A room as boxes and JSON', about: 'The same scene drawn and written.' },
      { title: 'Three ways to edit', about: 'Three pipelines with their control and undo.' },
    ],
    widgets: [
      { title: 'When must it ask?', about: 'Step through a recorded tool-call transcript; add a second sofa or clear κ and it must ask.' },
      { title: 'Boxes to sentences', about: 'Drag boxes and watch on, under and near appear; break them with an L-shaped sofa.' },
    ],
    code: [
      { title: 'Boxes, relations and scale' },
      { title: 'A relation test that ignores distance (bug cell)' },
      { title: 'Validate a tool call, then resolve “the sofa”' },
      { title: 'Offline: a real strict tool-use call (needs an API key, not run in the page)' },
    ],
    inTheWild: [{ title: 'Excessive agency', about: 'Few tools, limited permissions, checked arguments, a human for high-impact actions.' }],
    checks: [
      'A door measures 1.37 units and is 2.05 m. How many units is a 0.5 m side table?',
      '“Change the sofa to green linen.” Which way of editing, and what does undo need?',
      'Name one request where asking is right and one where it is annoying.',
    ],
  },
  l18: {
    title: 'Placing an object: carpet, then shelf, then blanket',
    short: 'Placing an object',
    question: 'Carpet, shelf, blanket: all are “put this there”. Why is one easy and one hard?',
    chips: ['support surface', 'collision', 'clearance', 'draping', 'difficulty ladder'],
    buildsOn: ['/course/03-coordinates-and-scale', '/course/06-building-a-surface', '/course/17-from-request-to-action'],
    related: ['/course/12-fixing-the-weak-spots'],
    background: ['cv:/course/02-2-features-and-homography'],
    sections: [
      {
        title: 'Relations in, coordinates out',
        covers: [
          'Coordinates written by a language model collide and leave the room',
          'Reuse the fitted planes (y up), let the model pick the relation, let code solve the pose',
        ],
      },
      {
        title: 'Rigid things: carpet, then shelf',
        covers: [
          'Separating-axis overlap test and containment in a support polygon',
          'Carpet under a bed; shelf for a desk and the question to ask',
          'A walkway must stay free, and a wrong scale passes every geometric check',
        ],
      },
      {
        title: 'Soft things: the blanket',
        covers: ['Drape needs contact and folds, not one transform', 'Pre-draped meshes, a small cloth simulation, or a generated shape'],
      },
      {
        title: 'What is proven and what is not',
        covers: ['Published layout results are mostly on clean synthetic scenes', 'Draping onto furniture in a captured room was not found solved'],
      },
    ],
    figures: [
      { title: 'One axis that separates', about: 'Two turned rectangles and their projections.' },
      { title: 'The request ladder', about: 'What each rung adds and how solved it is.' },
    ],
    widgets: [
      { title: 'Place an object from a request', about: 'Built as the flagship preview on this page: carpet, shelf and throw, with rule checks, a wrong scale and the gap under a flat blanket.' },
      { title: 'Find the separating axis', about: 'Turn two rectangles and watch the four projections.' },
      { title: 'Drape it', about: 'A small cloth over boxes with stiffness, iterations and size.' },
    ],
    code: [
      { title: 'Overlap, containment and a pose search' },
      { title: 'A footprint test that forgets height (bug cell)' },
      { title: 'A hanging cloth' },
      { title: 'Offline: a collision mesh from depth fusion (not run in the page)' },
    ],
    inTheWild: [{ title: 'Relations solved by search', about: 'A published system has a language model write relations and a search satisfy them.' }],
    checks: [
      'No spot fits a 1.2 m shelf on a 1.0 m desk. What should the chatbot do?',
      'A paper reports about 82 on a collision-free score. What does that mean for your product?',
      'Why is the throw harder than the carpet even with perfect boxes?',
    ],
  },
  l19: {
    title: 'Making it belong: asset sources, occlusion, shadows, light and style',
    short: 'Making it belong',
    question: 'The carpet is the right size in the right place. Why does it still look like a sticker?',
    chips: ['asset licenses', 'occlusion', 'contact shadow', 'light', 'holes'],
    buildsOn: ['/course/10-drawing-millions', '/course/18-placing-an-object'],
    related: ['/course/12-fixing-the-weak-spots', '/course/15-is-it-any-good'],
    background: ['cv:/course/10d-3d-from-generative-priors'],
    sections: [
      {
        title: 'Library or generator',
        covers: [
          'Library licenses, some per object',
          'Generator licenses and hardware, with revenue and region limits',
          'Generators invent unseen sides and do not know real size',
        ],
      },
      {
        title: 'Meshes in a splat room',
        covers: ['One viewer merges splats with opaque meshes through the depth buffer', 'Soft edges, floaters and transparent meshes are the trouble'],
      },
      {
        title: 'Light: the cheap ladder',
        covers: ['Exposure match, contact shadow, one light, environment map, relighting', 'Splat colors have the capture light baked in'],
      },
      {
        title: 'What is still unsolved',
        covers: ['Light against material, effects on old surfaces, holes behind removed objects', 'Style is mostly asset choice and palette'],
      },
    ],
    figures: [
      { title: 'One carpet, four rungs', about: 'Toy renders as each step is added.' },
      { title: 'Choosing an asset source', about: 'A decision tree that includes the license.' },
    ],
    widgets: [
      { title: 'Make it belong', about: 'Toggle exposure match, contact shadow and a hand-set light one at a time.' },
      { title: 'Soft occlusion', about: 'Move a floater and change splat softness around a mesh.' },
      { title: 'Can I ship this asset?', about: 'Pick source, revenue and market and see the recorded license term.' },
    ],
    code: [
      { title: 'Gain in linear color, and the sRGB bug (bug cell)' },
      { title: 'A contact-shadow mask and a depth test' },
      { title: 'Filter an asset list by license' },
      { title: 'Offline: a web viewer with meshes, and a generator on a CUDA machine (not run in the page)' },
    ],
    inTheWild: [{ title: 'Ray-traced splats', about: 'Research traces secondary rays for shadows and reflections on ray-tracing GPUs.' }],
    checks: [
      'A generated chair looks great. Which two things must you check before using it?',
      'Which step of the ladder fixes “it hovers”?',
      'Why do mesh-splat edges look different from mesh-mesh edges?',
    ],
  },
  l20: {
    title: 'The chat loop: apply, render, check, undo, and what still fails',
    short: 'The chat loop',
    question: '“Make it more lively and modern.” What would it mean to have done that correctly?',
    chips: ['edit log', 'verification', 'undo', 'open-ended requests', 'limits'],
    buildsOn: ['/course/17-from-request-to-action', '/course/18-placing-an-object', '/course/19-making-it-belong'],
    related: ['/course/14-memory-and-speed', '/course/15-is-it-any-good'],
    background: ['cv:/course/09-vision-language-models'],
    sections: [
      {
        title: 'The scene never changes, the log does',
        covers: ['The view is the original minus masks plus objects', 'Undo drops entries; splat optimization needs a saved delta or snapshot'],
      },
      {
        title: 'Check before you say done',
        covers: ['Code checks first, then a vision model on a few renders, with a retry cap', 'Never run model-written code in the product'],
      },
      {
        title: 'Open-ended requests',
        covers: ['Turn a vague wish into a few separately undoable proposals', 'There is no objective success test'],
      },
      {
        title: 'The whole system, and what still fails',
        covers: ['The reference system with both tool routes', 'Build order, from manual labels upward', 'What remains unsolved'],
      },
    ],
    figures: [
      { title: 'The complete reference system', about: 'All seven boxes.' },
      { title: 'Solved, workable, open', about: 'The request ladder marked honestly.' },
    ],
    widgets: [
      { title: 'Replay the chat', about: 'Step through a recorded session and undo entries out of order.' },
      { title: 'What rules cannot see', about: 'Every placement passes the code checks; find the fault a look would catch.' },
      { title: 'Proposals board', about: 'Accept or reject proposals and watch the plan and log change.' },
    ],
    code: [
      { title: 'Replay a log and undo a group' },
      { title: 'Editing the original in place (bug cell)' },
      { title: 'A verifier with reasons and a retry cap' },
      { title: 'Offline: the loop with a real model and viewer (not run in the page)' },
    ],
    inTheWild: [{ title: 'Agents that write scene code', about: 'Research agents drive Blender, render and revise: useful in a sandbox, not a product default.' }],
    checks: [
      'Ten edits saved as full copies of a 1 million splat scene: how big, and what instead?',
      'The user removes the shelf but a plant stood on it. What must happen?',
      'A demo shows a “cozy living room” in one shot. What do you ask before believing it?',
    ],
  },
} satisfies Record<string, Skeleton>
