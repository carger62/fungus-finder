# CLAUDE.md

Fungus Finder: shows mushroom finds (iNaturalist, GBIF) for Brandenburg on a map.

## Setup

- **Bun-only monorepo** (workspaces): `frontend/`, `backend/`, `shared/`. Never use Node or npm.
  Scripts that call a CLI tool are prefixed with `bun --bun` (vite, tsc, nest, prettier, vitest, oxlint).
- **frontend/**: React 19, Vite, TypeScript, Tailwind v4, shadcn/ui (radix-ui), TanStack Query, react-leaflet 5 / Leaflet 2.
- **backend/**: NestJS 12, Vitest, global prefix `/api`, port 3000. Vite proxies `/api` in dev.
- **shared/**: `@fungus-finder/shared` holds code used by both apps, in three files under `shared/src/`:
  `shared.interface.ts` (types and interfaces), `shared.constants.ts`, `shared.utils.ts`.
  Import them through subpaths: `@fungus-finder/shared/interfaces`, `/constants`, `/utils` (mapped in `shared/package.json` `exports`).
  The apps import the built `dist/`, so run `bun run build:shared` (or `watch:shared`) after changes.

## Commands

```sh
bun install                        # also builds shared/
bun run dev                        # backend + frontend
bun run build | test | lint        # all workspaces
bun run --filter backend test      # backend unit tests (Vitest)
cd frontend && bun --bun tsc -b    # frontend type check
```

## Frontend structure

```
src/
  api/          fetch functions: <resource>.api.ts → fetchX()
  hooks/        query hooks: useGetX.ts (TanStack Query), derived: useXByY.ts
  components/   shared components; ui/ = shadcn, mushroom/ = domain building blocks
  features/<feature>/
    <Feature>.tsx   entry component of the feature
    components/     components used only in this feature
    hooks/          hooks used only in this feature
    utils/          helpers and constants of the feature
  layout/       NavBar, SideBar
  lib/          utils (cn)
```

- Import with the `@/` alias across folders (`@/components/ui/Button`) and with relative paths inside a feature (`./components/...`).
- Use `import type` for type-only imports (`verbatimModuleSyntax` is on).

## File names

- **All files use dot-case** in frontend, backend and shared: `<camelCaseName>.<type>.ts` for utils, api, types, interfaces, configs, services, …
  Examples: `inaturalist.service.ts`, `mapConfig.utils.ts`, `occurrences.api.ts`, `occurrenceProvider.interface.ts`.
  Tests add `.spec` / `.e2e-spec`: `dedupeOccurrences.utils.spec.ts`.
- **The only exception is React components: PascalCase, matching the component name. And hooks, as they already give context due to the "use" prefix**
  Examples: `ScrollArea.tsx`, `OccurrenceMarker.tsx`, never `scroll-area.tsx`.
- Entry files and tool configs keep their required names: `main.ts(x)`, `index.css`, `vite.config.ts`, `vitest.config*.ts`.
- **No `index.ts` / barrel files** anywhere. Import from the file that defines the code; packages expose subpaths via `exports` instead.
- Identifiers inside the files keep their normal casing (`useGetMushrooms`, `MAP_CENTER`, `OccurrenceProvider`).

## Component rules

- **Write components as `export const` arrow functions.** Never use `function Name() {}`, and never use `export { … }` blocks or `export default`.
- **Props are a separate `type <ComponentName>Props`** declared directly above the component, never inline in the parameter list.
- Destructure props in the signature, with default values there (`rows = 6`).
- When the component only returns JSX, use a concise body `=> ( … )`.
- **`memo`:** wrap the named component, so DevTools shows a name:

  ```tsx
  type OccurrenceMarkerProps = { … };

  const OccurrenceMarkerComponent = ({ … }: OccurrenceMarkerProps) => ( … );

  export const OccurrenceMarker = memo(OccurrenceMarkerComponent);
  ```

  Use `memo` only where props are stable references (query data, `useMemo` results). Never pass new inline objects, arrays or functions as props to a memoized component.

```tsx
import { cn } from '@/lib/utils';

type DetailItemProps = {
  label: string;
  children: React.ReactNode;
  className?: string;
};

export const DetailItem = ({ label, children, className }: DetailItemProps) => (
  <>
    <dt className='text-muted-foreground'>{label}</dt>
    <dd className={cn(className)}>{children}</dd>
  </>
);
```

## shadcn/ui

- Lives in `src/components/ui/` and follows the same rules (PascalCase files, `export const`, `XProps` types).
- `shadcn add` creates lowercase `function` files. macOS ignores case in file names, so `button.tsx` would overwrite `Button.tsx`.
  After every `add`: rename the file, convert it to the rules and update its imports.

## Data & state

- Server data goes only through TanStack Query hooks in `src/hooks/`. No `fetch` in components.
- Query keys: `['<resource>', ...params]`, e.g. `['occurrences', source, scientificName]`.
- Rely on TanStack's structural sharing for stable references. Don't copy query data (`{ ...o }`) before handing it to memoized components.

## Code style (frontend + backend + shared)

- **Prettier config lives at the repo root** (`.prettierrc`) and applies to all workspaces:
  **single quotes only** (also in JSX: `className='…'`), semicolons, trailing commas.
- **`type` only for props and unions**, everything else is an `interface`:
  ```ts
  type OccurrenceSource = 'inaturalist' | 'gbif';         // union → type
  type MapProps = { queries: UseQueryResult<Occurrence[]>[] }; // props → type
  interface Occurrence { lat: number; lng: number; ... }  // everything else → interface
  ```
- **`if` statements always use braces**, including one-liners:
  ```ts
  // ❌
  if (!provider) return null;
  // ✅
  if (!provider) {
    return null;
  }
  ```

## Naming & text

- Constants: `UPPER_SNAKE_CASE` (`MAP_CENTER`, `SOURCE_META`). Lookup maps: `Record<Union, …>`.
- **UI text is German**; code, identifiers and comments are English.
- Comments are short and explain _why_, not _what_.

## Backend (NestJS)

- File names follow the `<camelCaseName>.<type>.ts` pattern: `gbif.service.ts`, `occurrenceProvider.interface.ts`.
- One module per resource (`mushrooms/`, `occurrences/`). External data sources implement `OccurrenceProvider` and register via `OCCURRENCE_PROVIDERS`.
- Interfaces and types live in `<module>/interfaces/<name>.interface.ts`, constants in `<module>/<module>.constants.ts`, not inside services or controllers.
  Constants of one provider get its prefix (`GBIF_PAGE_SIZE`). Interfaces used by several modules go to `src/common/interfaces/` (`CacheEntry`).
- Providers cache responses in memory (24 h) and dedupe them before caching (`dedupeByCoordinates`).
- Tests sit next to the code as `*.spec.ts`. Mock `fetch` with `vi.stubGlobal`, never call real APIs. E2E tests live in `backend/test/`.
- One-time scripts live in `backend/src/<module>/scripts/` with the same layout and rules. `bun run download:geodata` (in `backend/`) builds `backend/data/geodata.json`, the static site data per grid cell (CIR biotopes + SoilGrids).

## Git

- Commit messages: short, lowercase, past tense (`added Gbif as occurrences service`).
