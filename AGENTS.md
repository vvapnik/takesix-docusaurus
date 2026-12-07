# AGENTS.md

Notes for AI coding agents working in this repository. This project is developed with the help of [Claude Code](https://claude.com/claude-code) (Anthropic). Commits are authored and reviewed by the maintainer.

- `@takesix/docusaurus`: `src/TakeSix.tsx` (MDX component) and `src/remark.ts` (```takesix code blocks), compiled by `build.mjs` to ES modules in `dist/`; React, Docusaurus and `@takesix/*` stay external.
- SSR: the server renders only the empty box. Anything that touches the browser lives inside `BrowserOnly` and the lazy import of `@takesix/react`.
- `example/` is a Docusaurus site that uses the packed package: `npm run build && npm pack`, then in `example/` `npm install --no-save ../takesix-docusaurus-*.tgz && npx docusaurus build`.
- Checks before handing work back: `npm run typecheck`, `npm test`, `npm run build`, the example build.
- Commits follow Conventional Commits, in English.
