# Two images from one build: `backend` (Bun + Nest API) and `web` (Caddy with the
# built frontend). docker-compose.yml picks them with `target`.

# Same Bun version as local development
FROM oven/bun:1.4.4 AS build
WORKDIR /app

# Manifests first, so the dependency layer is cached until they change.
# shared/ is copied in full because `postinstall` builds it right after install.
COPY package.json bun.lock ./
COPY frontend/package.json frontend/
COPY backend/package.json backend/
COPY shared/ shared/
RUN bun install --frozen-lockfile

COPY . .
# Shown in the header; set from `git describe` on the host (.git is not copied).
# Declared this late so a new version doesn't invalidate the install layer.
ARG APP_VERSION=dev
ENV APP_VERSION=$APP_VERSION
RUN bun run --filter backend build \
  && bun run --filter frontend build

# --- API ---
FROM oven/bun:1.4.4 AS backend
WORKDIR /app
ENV NODE_ENV=production
# Bun links workspace packages into the root node_modules, so the layout is kept as is
COPY --from=build /app/package.json ./
COPY --from=build /app/node_modules node_modules
COPY --from=build /app/shared/package.json shared/
COPY --from=build /app/shared/dist shared/dist
COPY --from=build /app/backend/package.json backend/
COPY --from=build /app/backend/node_modules backend/node_modules
COPY --from=build /app/backend/dist backend/dist
# Loaded at runtime from dist/geodata/ via ../../data/geodata.json
COPY --from=build /app/backend/data backend/data
WORKDIR /app/backend
EXPOSE 3000
USER bun
CMD ["bun", "dist/main.js"]

# --- Static frontend + reverse proxy ---
FROM caddy:2-alpine AS web
COPY Caddyfile /etc/caddy/Caddyfile
COPY --from=build /app/frontend/dist /srv
