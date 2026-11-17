# geodata.json

Static site data for Brandenburg, one record per grid cell, used by the mushroom
score together with the live weather (`/api/weather`). The shape is `CellGeodata[]`
from `@fungus-finder/shared`.

Built once by `bun run download:geodata` in `backend/` (code in `src/geodata/scripts/`).
The run takes about 5 minutes; `--limit <n>` builds only the n cells around the
middle of Brandenburg for a quick check.

## Grid

The bounding box of Brandenburg (51.35–53.6 °N, 11.25–14.8 °E) is covered with
cells of 0.025° × 0.035°, about 2.8 km × 2.4 km. A cell is identified by its
centre, `"<lat>_<lng>"` with three decimals (e.g. `52.400_13.060`).

Cells whose box contains no biotope polygon lie outside Brandenburg (Berlin,
Poland, Saxony, …) and are left out. That leaves 4,854 of 9,282 cells.

## Fields

| Field           | Type               | Meaning                                                               |
| --------------- | ------------------ | --------------------------------------------------------------------- |
| `id`            | string             | `"<lat>_<lng>"` of the cell centre                                    |
| `lat`, `lng`    | number             | Cell centre in WGS84                                                  |
| `treeSpecies`   | `Tree[]`           | Up to 4 tree species, most important first; `[]` = no tree stands     |
| `landType`      | `LandType \| null` | `forest`, `wetland`, `field` or `mixed`; `null` = only built-up land  |
| `phValue`       | number \| null     | Topsoil pH (0–5 cm); `null` = no soil data (water, sealed ground)     |
| `soc`           | number \| null     | Soil organic carbon in g/kg (0–5 cm); `null` as above                 |
| `waterDistKm`   | number             | km to the nearest lake or river ≥ 1 ha; `0` = inside the cell; max 20 |
| `orchardDistKm` | number             | km to the nearest orchard meadow (Streuobst); `0` = inside; max 20    |

## Sources

### CIR biotope survey (trees, land type, water, orchards)

Biotoptypen- und Landnutzungskartierung Brandenburg from colour-infrared aerial
images (CIR, 2009), served as WFS `btlncir_wfs`, feature type `btlncir_fl`.
Every polygon carries an 8-digit biotope code (`biotoptyp8`) and its description
(`biotoptyp8_t`), for example `08480000` "Kiefernbestand, ohne Mischbaumart".

For each cell the script fetches all polygons that touch the cell's box
(`BBOX` query, WGS84) and computes the area of each polygon from its outline
(shoelace formula on a flat projection; holes are subtracted).

#### Land type

The first two digits of the code are the main group of the Brandenburg
Biotopschlüssel. Groups map to land types:

| Group | Meaning                       | Land type |
| ----- | ----------------------------- | --------- |
| 01    | Fließgewässer                 | wetland   |
| 02    | Standgewässer                 | wetland   |
| 03    | Rohboden, Ruderalfluren       | mixed     |
| 04    | Moore und Sümpfe              | wetland   |
| 05    | Gras- und Staudenfluren       | field     |
| 06    | Zwergstrauchheiden            | mixed     |
| 07    | Gebüsche, Feldgehölze, Alleen | mixed     |
| 08    | Wälder und Forsten            | forest    |
| 09    | Äcker                         | field     |
| 10    | Grün- und Freiflächen         | mixed     |
| 11    | Sonderbiotope                 | ignored   |
| 12    | Bebaute Gebiete, Verkehr      | ignored   |

The areas per land type are summed. The largest type wins if it covers at
least 50 % of the mapped area, otherwise the cell is `mixed`. A cell with only
ignored groups gets `null`.

#### Tree species

Only polygons of the groups 04, 07 and 08 are read for trees, so pasture names
like "Frischweiden" (group 05) can never count as willows.

A description names one stand in parts separated by `,` or `;`:
"Lärchenbestand, Mischbaumart Kiefer; Nebenbaumart Fichte". Each part is
matched against one pattern per `Tree`; a match scores the polygon's area times
a role weight: main species 3, "Mischbaumart" 2, "Nebenbaumart" 1. Phrases that
name trees which aren't there are removed first ("(incl. Roteiche)",
"ohne Mischbaumart", "… ni. erkannt"). Patterns require a word start, so
"Teiche" and "Uferbereiche" don't match "Eiche", and "Hainbuche" doesn't match
"Buche". "Obst" (Streuobst) maps to `obst`.

The scores of all polygons in the cell are summed per species, and the four
highest make `treeSpecies`, best first.

Not derivable from this survey: Tanne, Linde, Holunder and Hainbuche never
appear in stand descriptions (checked statewide), so they are not part of `Tree`.
Douglasie and Robinie appear but no mushroom here partners with them.

#### Water and orchard distance

Water bodies are polygons of the groups 01 and 02 with at least 1 ha (10,000 m²),
which excludes ditches and ponds. Orchards are polygons whose code starts with
`0717` (Streuobst). For both, the bounding boxes of all polygons in Brandenburg
are collected. A cell that contains such a polygon gets `0`; otherwise the
distance from the cell centre to the nearest bounding box edge is taken
(haversine), capped at 20 km. Measuring to the box edge, not the centre, keeps
large lakes from looking far away from their own shore.

### SoilGrids (pH, SOC)

SoilGrids 2.0 (ISRIC) rasters for the topsoil layer 0–5 cm, `mean` prediction,
at ~250 m resolution: `phh2o` and `soc`. They are downloaded once for the whole
bounding box via WCS (`maps.isric.org`, GeoTIFF in WGS84). Each cell samples
the pixel under its centre. Raster values are integers in pH·10 and dg/kg; both
are divided by 10. `0` is the raster's no-data value and becomes `null`.

## Licenses

- CIR survey: © Landesamt für Umwelt Brandenburg, Datenlizenz Deutschland –
  Namensnennung – Version 2.0 (dl-de/by-2.0).
- SoilGrids 2.0: ISRIC – World Soil Information, CC BY 4.0.
