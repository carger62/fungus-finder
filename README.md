# fungus-score

React (Vite + TypeScript) frontend and NestJS backend, managed with [Bun](https://bun.sh) workspaces.

The project is Bun-only: every script runs on the Bun runtime (`bun --bun …`), so Node.js is not needed. When adding a script that calls a CLI tool (vite, nest, tsc, prettier, …), prefix it with `bun --bun` so it does not fall back to Node.

```
frontend/   React app (Vite) – http://localhost:5173
backend/    NestJS API      – http://localhost:3000/api
```

## Setup

```sh
bun install
```

## Develop

```sh
bun run dev      # starts backend (bun --watch) and frontend (vite) together
```

In dev, the frontend forwards requests to `/api/*` to the backend (see `frontend/vite.config.ts`), so you don't need CORS.

## Build & test

```sh
bun run build                  # build both apps
bun run test                   # run tests in all workspaces
bun run lint                   # lint all workspaces (oxlint)
bun run --filter backend test  # backend tests only (Vitest)
```

Production backend: `cd backend && bun run build && bun run start:prod`.
