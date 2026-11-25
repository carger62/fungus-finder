# How Fungus Finder works

Fungus Finder estimates where and when edible mushrooms can be found in Brandenburg. You pick one or more of 13 species in the sidebar, and the map then shows:

- **Finds**: confirmed observations from iNaturalist and GBIF, as markers.
- **Prediction grid**: Brandenburg divided into ~2.8 × 2.4 km cells, coloured by the chance to find the mushroom there _right now_. The chance combines the static site data of the cell, the current weather and finds nearby.

Clicking a cell opens the score breakdown and site data for each selected mushroom. Clicking a find shows the mushroom, the find date and the prediction for the cell it was found in.

```
                  once (script)                              live (backend, cached)
  CIR biotopes ─┐                         Bright Sky (DWD) ── weather per station ─┐
  SoilGrids ────┴─► backend/data/geodata.json ──────────────────────────────────────┼─► prediction per cell ─► map grid
                                          iNaturalist, GBIF ── finds ───────────────┘          ▲
                                          mushrooms.data.ts ── species profiles ────────────────┘
```

## Data sources

| Source | Provides | When | Code |
| --- | --- | --- | --- |
| Mushroom profiles | pH and temperature range, preferred and primary trees, land types, season months, score weights, soil carbon, water and orchard preference, moisture sensitivity, frost response | hand-written | [mushrooms.data.ts](backend/src/mushrooms/mushrooms.data.ts) |
| CIR biotope survey (LfU Brandenburg, WFS) | tree species, land type, lakes and rivers, orchard meadows | once, by the geodata script | [cirWfs.utils.ts](backend/src/geodata/scripts/cirWfs.utils.ts) |
| SoilGrids 2.0 (ISRIC, WCS) | topsoil pH and soil organic carbon (0–5 cm) | once, by the geodata script | [soilGrids.utils.ts](backend/src/geodata/scripts/soilGrids.utils.ts) |
| Bright Sky (DWD stations) | temperature, humidity and rain of the past days | live, cached 3 h | [weather.service.ts](backend/src/weather/weather.service.ts) |
| iNaturalist | research-grade finds | live, cached 24 h | [inaturalist.service.ts](backend/src/occurrences/providers/inaturalist.service.ts) |
| GBIF | finds from other datasets (herbaria, mapping projects, …) | live, cached 24 h | [gbif.service.ts](backend/src/occurrences/providers/gbif.service.ts) |

All caches are in memory in the backend. The provider and station caches store the running request, not only its result, so parallel requests (e.g. the find markers and the prediction for the same species) share one upstream fetch. A failed request is removed from the cache, so the next one retries.

### Finds (iNaturalist, GBIF)

Both providers query the Brandenburg bounding box (51.35–53.6 °N, 11.25–14.8 °E) page by page and drop duplicate coordinates (`dedupeByCoordinates`).

- **iNaturalist**: only `research` quality grade with open geoprivacy, newest first. When several finds share a spot, the newest one is kept. Requests are spaced 1 s apart, as iNaturalist asks, and at most 50 pages × 200 results are read.
- **GBIF**: the name is first matched to a taxon. Only exact or fuzzy _species_ matches are accepted, because GBIF otherwise falls back to the genus and would load every record of it. A synonym is searched by its accepted name. Records must be within 1 km coordinate uncertainty and at least 2 km away from county or country centroids (auto-placed points). The iNaturalist dataset is skipped, since it is queried directly. At most 20 pages × 300 records are read.

### Weather (Bright Sky)

[weatherStations.data.ts](backend/src/weather/weatherStations.data.ts) lists 108 DWD stations in and around Brandenburg. For each one, the backend fetches the hourly history of the last 15 days, 20 requests at a time. It reduces each station to four values:

| Value | Window | Use |
| --- | --- | --- |
| `tempMean7d` | 7 days up to yesterday | temperature fit |
| `tempMin7d` | same | frost nights |
| `humidityMean7d` | same | moisture |
| `precipLagged` | 5–15 days ago (sum) | moisture; mushrooms fruit about 1–2 weeks after rain |

Bright Sky fills gaps with forecasts, even for past hours. Each value is therefore checked against its own source, and forecast values are dropped. A window needs at least 90 % of its hours, or the value becomes `null`, because a gap would otherwise look like no rain or hide a cold night. A failing station is left out.

## Grid

The grid is defined in [shared.constants.ts](shared/src/shared.constants.ts):

- **Cells** are 0.025° lat × 0.035° lng, about 2.8 km × 2.4 km.
- **The first cell centre** is at 51.35 °N, 11.25 °E.
- **Cell ids** are the centre with three decimals, `"52.400_13.060"` (`cellId` in [shared.utils.ts](shared/src/shared.utils.ts)).

The backend writes these ids. The frontend computes the id of any point, such as a click or a find, by snapping it to the nearest centre (`cellIdAt` in [gridCell.utils.ts](frontend/src/features/map/utils/gridCell.utils.ts)).

Changing the grid constants requires rebuilding `geodata.json`.

## Geodata generation

`bun run download:geodata` (in `backend/`, ~5 min, [downloadGeodata.ts](backend/src/geodata/scripts/downloadGeodata.ts)) builds [backend/data/geodata.json](backend/data/geodata.json). It holds one record per cell with the static site data. The backend serves it unchanged at `/api/geodata`.

1. **Soil**: one SoilGrids GeoTIFF per property is downloaded for the whole bounding box. Each cell takes the ~250 m pixel under its centre. Values are converted to pH and g/kg, and the no-data value `0` becomes `null`.
2. **Biotopes**: for each of the 9,282 cells in the bounding box, all CIR polygons touching the cell are fetched (5 requests in parallel, up to 3 attempts each). The area of each polygon is computed from its outline. Cells without any polygon lie outside Brandenburg and are dropped, which leaves **4,854 cells**.
3. **Fields per cell**:
   - **Land type**: the biotope group (first two digits of the code) maps to `forest`, `wetland`, `field` or `mixed`, and the areas are summed. The largest type wins if it covers at least 50 %, otherwise the cell is `mixed`. A cell with only built-up land or special biotopes (groups 11 and 12) gets `null`.
   - **Tree species**: the stand descriptions ("Kiefernbestand, Mischbaumart Fichte; Nebenbaumart Lärche") are matched against one pattern per tree. Each match scores the polygon area × role weight (main species 3, Mischbaumart 2, Nebenbaumart 1). The top 4 species are kept.
   - **Water / orchard distance**: km from the cell centre to the nearest lake or river of at least 1 ha, or to the nearest orchard meadow (Streuobst). The distance is measured to the polygon's bounding box edge, so a large lake counts from its shore. It is `0` if one lies inside the cell and capped at 20 km.

Field table, biotope group mapping, edge cases and licenses: [backend/data/geodata.README.md](backend/data/geodata.README.md).

## Prediction

`GET /api/prediction/:scientificName` ([prediction.service.ts](backend/src/prediction/prediction.service.ts)) computes a score for every cell. It loads the mushroom profile, the geodata, the finds of both sources and the station weather, and caches the result for 3 h, as long as the weather. If one find source fails, it counts as no finds (a smaller find boost) and a warning is logged, so the grid still loads.

```
score = min(1, habitat × (1 + findBoost)) × timing        each part 0–1, findBoost 0–0.3
```

The response contains the score and its three parts per cell, so the popups can show why a cell scores the way it does. **Missing data is rated neutral (0.5)**, so gaps in the soil or weather data don't show up as no-go zones. All constants are in [prediction.constants.ts](backend/src/prediction/prediction.constants.ts).

### Habitat: is this a good place? ([habitatScore.utils.ts](backend/src/prediction/habitatScore.utils.ts))

The base is a weighted sum. The weights come from the profile and add up to 1:

```
base = phWeight × pH + treeWeight × trees + landWeight × land
```

- **pH**: 1 at the optimum, falling linearly to 0 at the profile's min and max.
- **Trees**: the best preferred tree in the cell, weighted by its rank in the cell (1 / 0.7 / 0.5 / 0.3). A primary tree (e.g. ash for the Speisemorchel) counts double, and the result is capped at 1.
- **Land**: 1 for a preferred land type, 0.3 otherwise, 0 for built-up land.

The base is then multiplied by optional factors from the profile:

| Factor | Range | Rule |
| --- | --- | --- |
| Soil carbon | 0.8–1.1 | The cell's SOC as a percentile of all cells (absolute values say little), for species that prefer rich or poor soil |
| Riparian | 0.8–1.1 | Rises linearly from 5 km away to directly at the water |
| Upland | 0.9 | Penalty if water lies inside the cell |
| Orchard | 1–1.1 | Bonus at an orchard meadow, fading out at 2 km; only a bonus, since orchards are rare |

### Timing: is it the right moment? ([timingScore.utils.ts](backend/src/prediction/timingScore.utils.ts))

```
timing = season × temperature × frost × moisture        capped at 1
```

- **Season**: 1 in season and 0 outside it. The first and last month of the season (`shoulder`) count 0.3. The same rule (`seasonStatus` in [shared.utils.ts](shared/src/shared.utils.ts)) drives the season badge and the list order in the sidebar.
- **Temperature**: the 7-day mean, rated like pH against the profile's temperature range.
- **Frost**: if the 7-day minimum was below 0 °C, the factor is 0.5 for species that are harmed (the default), 1 for tolerant ones (Judasohr) and 1.2 for species whose fruiting is triggered by frost (Austernpilz).
- **Moisture**: lagged rain (0 mm → 0, 20 mm → 1) and humidity (40 % → 0, 85 % → 1) are each rated 0–1, and dryness is 1 minus their mean. The factor is `1 − sensitivity × dryness`, where sensitivity is 1 for `high`, 0.6 for `moderate` and 0.3 for `low`. Fully dry weather therefore pushes a `high` species to 0 but a `low` species only to 0.7.

Every cell takes its weather from the **nearest station that measures it** ([cellWeather.utils.ts](backend/src/prediction/cellWeather.utils.ts)):
- Temperature, frost minimum and humidity come from the nearest station with a temperature value.
- Rain comes from the nearest station with a rain value.

Many stations only measure rain, so the two often differ.

`?isInspectMode=true` (the "Nur Standort" switch above the mushroom list) leaves out season and weather: timing is fixed at 1, so the score is `min(1, habitat × (1 + findBoost))`, the pure habitat potential. The response field `isInspectMode` says which mode the scores were computed in. The popups take their labels from it and hide the timing row in inspect mode.

### Find boost: has it been found nearby? ([findBoost.utils.ts](backend/src/prediction/findBoost.utils.ts))

Every find adds a bell curve around itself (σ = 3 km, ignored beyond 9 km). The summed density per cell is turned into a boost of `0.3 × (1 − e^−density)`. A single find at the cell centre gives about 0.19, and many finds approach but never exceed 0.3. Finds raise the habitat score, but they can't make up for the wrong season or bad weather.

## Frontend

- **Data**: [App.tsx](frontend/src/App.tsx) keeps the selected species and the `isInspectMode` switch state, and runs one TanStack Query per species and source:
  - Finds are never refetched.
  - Predictions are refetched after 1 h. The mode is part of the query key (`['prediction', name, isInspectMode]`), so each mode is cached separately and switching back is instant ([useGetPredictions.ts](frontend/src/hooks/useGetPredictions.ts)).
  - Geodata is loaded once.
- **Grid**: a Leaflet canvas `GridLayer` ([geodataGridLayer.ts](frontend/src/features/map/utils/geodataGridLayer.ts), [gridTile.utils.ts](frontend/src/features/map/utils/gridTile.utils.ts)) fills each cell in the mushroom's colour with opacity `score × 1.5`. Most scores are low, so they are boosted to stay visible. With several species selected, their layers are stacked and mix their colours.
- **Popups**:
  - A click on the canvas is converted to a cell id, which opens [GeodataPopup](frontend/src/features/map/components/GeodataPopup.tsx) with the prediction of each selected species and the site data.
  - A click on a find marker opens [OccurrencePopup](frontend/src/features/map/components/OccurrencePopup.tsx), which shows the prediction for the find's cell. It reads it with `useGetPrediction(name, isInspectMode)`, which shares the grid's cache entry. Leaflet renders popup content only once a popup has been opened, so closed popups cost nothing.
- **Markers** ([OccurrenceMarker.tsx](frontend/src/features/map/components/OccurrenceMarker.tsx)): memoized, with only stable props: the mushroom, the occurrence and the `isInspectMode` boolean. The icon is cached per colour and source ([occurrenceIcon.utils.ts](frontend/src/features/map/utils/occurrenceIcon.utils.ts)) and the position is memoized, so react-leaflet never calls `setIcon` or `setLatLng` on a re-render. Loading or refetching a prediction doesn't re-render the markers, and a mode toggle re-renders them without touching Leaflet's DOM.

## API

All routes have the prefix `/api` (backend on port 3000, proxied by Vite in dev).

| Route | Returns |
| --- | --- |
| `GET /mushrooms` | all mushroom profiles |
| `GET /occurrences` | available find sources (`inaturalist`, `gbif`) |
| `GET /occurrences/:source/:scientificName` | finds of one species from one source |
| `GET /geodata` | `CellGeodata[]` for all cells |
| `GET /weather` | aggregated weather per station |
| `GET /prediction/:scientificName[?isInspectMode=true]` | `MushroomPrediction`: score and parts per cell id |

Shared types (`Mushroom`, `Occurrence`, `CellGeodata`, `LocationWeather`, `CellPrediction`, `MushroomPrediction`) are in [shared.interface.ts](shared/src/shared.interface.ts).
