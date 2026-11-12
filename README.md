# fungus-finder

React (Vite + TypeScript) frontend and NestJS backend, managed with [Bun](https://bun.sh) workspaces.

The project is Bun-only: every script runs on the Bun runtime (`bun --bun …`), so Node.js is not needed. When adding a script that calls a CLI tool (vite, nest, tsc, prettier, …), prefix it with `bun --bun` so it does not fall back to Node.

```
frontend/   React app (Vite) – http://localhost:5173
backend/    NestJS API      – http://localhost:3000/api
shared/     @fungus-finder/shared – types, constants and utils used by both apps
```

## Setup

```sh
bun install
```

`bun install` also builds `shared/` (via the root `postinstall` script), so the apps can import it right away.

## Develop

```sh
bun run dev      # starts backend (bun --watch) and frontend (vite) together
```

`dev` builds `shared/` once before starting the apps. If you edit `shared/` while developing, run its watcher in a second terminal:

```sh
bun run watch:shared   # rebuilds shared/dist on every change
```

In dev, the frontend forwards requests to `/api/*` to the backend (see `frontend/vite.config.ts`), so you don't need CORS.

## Build & test

```sh
bun run build                  # build shared, then both apps
bun run build:shared           # build shared/ only
bun run test                   # run tests in all workspaces
bun run lint                   # lint all workspaces (oxlint)
bun run --filter backend test  # backend tests only (Vitest)
```

## Shared package

`shared/` is the workspace package `@fungus-finder/shared`. Put anything that both apps need here, such as the `Mushroom` type:

```ts
import type { Mushroom } from "@fungus-finder/shared/interfaces";
import { GRID_CELL_HEIGHT } from "@fungus-finder/shared/constants";
import { cellId } from "@fungus-finder/shared/utils";
```

- Source lives in `shared/src/` in `shared.interface.ts`, `shared.constants.ts` and `shared.utils.ts`. There is no `index.ts`: each file is exposed as a subpath through `exports` in `shared/package.json`.
- `tsc` compiles it to `shared/dist/` (`.js` + `.d.ts`). The apps import the built files, not the source, so rebuild after changing it (`bun run build:shared`, or keep `bun run watch:shared` running).
- `dist/` is git-ignored. It is created by `bun install`, `bun run dev` and `bun run build`.
- To use it in another workspace, add `"@fungus-finder/shared": "workspace:*"` to that workspace's dependencies and run `bun install`.

Production backend: `cd backend && bun run build && bun run start:prod`.
