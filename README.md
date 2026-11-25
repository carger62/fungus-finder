# fungus-finder

Map of Brandenburg that shows where and when edible mushrooms can be found right now. It combines confirmed finds (iNaturalist, GBIF), static site data per grid cell (tree species, land type and soil) and the current weather from DWD stations into a score per ~2.8 × 2.4 km cell.

## Features

- **Mushroom list**: 13 edible species, sorted by season, with profile details (season, pH, temperature, trees, habitat, moisture)
- **Find markers**: confirmed finds from iNaturalist and GBIF for each selected species, with source and date
- **Prediction grid**: chance to find each selected species per ~2.8 × 2.4 km cell, from habitat, current weather and nearby finds
- **Several species at once**: their grids are layered in each species' colour
- **Cell popup**: score breakdown (habitat, timing, find boost) for each selected species, plus the cell's site data (trees, land type, soil, distance to water and orchards)
- **Find popup**: find details plus the prediction for the cell the find lies in
- **Mobile layout**: on small screens the species list opens as a bottom sheet

## Planned

- **User login**: user accounts, needed to upload finds and keep them per user
- **Upload finds**: upload a photo of a find. The position and date are read from its EXIF data and checked against the prediction for that cell and time, to see whether the find matches what the score expected.

## Tech stack

React (Vite + TypeScript) frontend and NestJS backend, managed with [Bun](https://bun.sh) workspaces.

The project is Bun-only: every script runs on the Bun runtime (`bun --bun …`), so Node.js is not needed. When adding a script that calls a CLI tool (vite, nest, tsc, prettier, …), prefix it with `bun --bun` so it does not fall back to Node.

```
frontend/   React app (Vite) – http://localhost:5173
backend/    NestJS API      – http://localhost:3000/api
shared/     @fungus-finder/shared – types, constants and utils used by both apps
```

## How it works

- **Static site data**: a one-time script builds the site data of each grid cell from the Brandenburg CIR biotope survey and SoilGrids: tree species, land type, soil pH and carbon, and the distance to water and orchards.
- **Live data**: at request time the backend fetches finds from iNaturalist and GBIF and weather from Bright Sky.
- **Score**: per cell, `score = min(1, habitat × (1 + findBoost)) × timing`.

See [ARCHITECTURE.md](ARCHITECTURE.md) for the data sources, how the geodata is generated and how the score is calculated. Field-level details of the geodata are in [backend/data/geodata.README.md](backend/data/geodata.README.md).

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

## Production (Docker)

Two containers, built from one [Dockerfile](Dockerfile):

- `backend`: the Nest API (`bun dist/main.js`), reachable only inside the compose network.
- `web`: [Caddy](Caddyfile) serves the built frontend and forwards `/api/*` to the backend. Page and API share one origin, so no CORS is needed. With a domain set, Caddy fetches and renews the HTTPS certificate itself.

```sh
docker compose up -d --build                             # local: http://localhost
SITE_ADDRESS='pilze.example.de, www.pilze.example.de' docker compose up -d --build  # server: HTTPS, www redirects to the root
```

The header shows the version from `git describe`. The image has no `.git`, so pass it in (otherwise it shows `dev`):

```sh
APP_VERSION=$(git describe --tags --always) docker compose up -d --build
```
