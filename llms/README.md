# Tokens to Agents

LLMs and language (folder and slug `llms`). So far it holds the Ms. Snowman beginner track: twelve short lessons for readers who do not program. Lessons 01 to 05 are written; 06 to 12 are stubs marked "Coming soon". Where the data in lessons 2 and 3 comes from, and its licenses, is recorded in `docs/SNOWMAN_OUTLINE.md`. The full course is outlined in `docs/OUTLINE.md`, the track in `docs/SNOWMAN_OUTLINE.md`.

```sh
npm ci
npm run dev
npm run typecheck && npm run lint && npm test && npm run build
VITE_BASE=/education/llms/ npm run build && npx vite preview --base /education/llms/ --port 4322
```

Storage keys: `llms-theme`, `llms-sidebar-collapsed`, `llms-snowman-progress-v1`.

`src/track/` is the shared Ms. Snowman framework, copied unchanged from the machine learning course (`ml-dl`); see its README.

Headless checks: `node scripts/headless/check.mjs <base url> <output folder>` (its own Chrome, never a personal browser).
