# Repository Notes

## Project Direction

- This repo is intended to become a JavaScript/Three.js skateboarding platformer.
- Core loop: choose a character, skate, and optional gadgets; ride skateparks; perform skate tricks; earn points.
- The game must be playable on desktop keyboard controls and mobile/touch controls from the start.
- Keep gameplay logic testable outside Three.js rendering code where practical.

## Current State

- Vite/JavaScript/Three.js prototype exists with Vitest unit tests and Playwright browser smoke tests.
- No lint, format, typecheck, CI, or deploy command is configured yet.

## Stack

- Vite is the browser app bundler/dev server.
- Plain JavaScript is used; do not add TypeScript unless explicitly requested.
- Three.js is used for rendering.
- Vitest covers testable gameplay/state logic.
- Playwright covers browser smoke tests for desktop and mobile-sized controls.

## Commands

- Install dependencies: `npm install`.
- Start dev server: `npm run dev`.
- Build production bundle: `npm run build`.
- Run unit tests: `npm run test:unit`.
- Run browser smoke tests: `npm run test:e2e`.
- Run all tests: `npm test`.
- Playwright is configured to use system Chrome with `channel: 'chrome'`; do not run `npx playwright install chromium` for this repo.

## Architecture Guidance

- Route keyboard and touch input through one shared action layer instead of separate gameplay paths.
- Keep rendering, input handling, game state, scoring, and level data in separate modules.
- Avoid hard-coding one level, character, board, or gadget into the engine; keep them data-driven where simple.
- App entrypoint: `src/main.js`.
- Testable prototype state/scoring: `src/game/prototypeState.js`.
- Shared keyboard/touch action mapping: `src/game/input.js`.
- Three.js scene setup: `src/game/skateScene.js`.

## Verification

- Run focused tests for changed gameplay logic before broader suites when possible.
- For UI/control changes, run `npm run test:e2e` because it verifies both desktop and mobile Chrome projects.

## Deployment Direction

- Free static hosting is expected.
- Prefer Vercel for the first deployment unless project constraints make Netlify or GitHub Pages simpler.
- No deployment config exists yet; Vite build output is `dist/`.
