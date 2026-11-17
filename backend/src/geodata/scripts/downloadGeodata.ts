/**
 * One-time download of the static site data per grid cell → backend/data/geodata.json
 *
 * Run from backend/: `bun run download:geodata [--limit <n>]`
 * `--limit` takes the n cells around the middle of Brandenburg for a quick test run.
 *
 * See data/geodata.README.md for the fields and how they are derived.
 */

import type { CellGeodata } from '@fungus-finder/shared/interfaces';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isOrchard, isWater, landTypeFromFeatures } from './biotope.utils';
import { fetchCirFeatures } from './cirWfs.utils';
import { runConcurrent } from '../../common/utils/concurrency.utils';
import { minDistKm } from './distance.utils';
import { CONCURRENCY } from './geodata.constants';
import { cellsAroundCenter, getBrandenburgGrid } from './grid.utils';
import type {
  BoundingBox,
  CirFeature,
  GridCell,
  SoilRasters,
} from './interfaces/geodata.interface';
import { downloadSoilRasters, sampleSoil } from './soilGrids.utils';
import { treesFromFeatures } from './trees.utils';

const OUT_FILE = join(
  dirname(fileURLToPath(import.meta.url)),
  '../../../data/geodata.json',
);

interface FetchedCell {
  cell: GridCell;
  features: CirFeature[];
  failed: boolean;
}

// Water bodies and orchards of the whole state, for distance lookups
interface Landmarks {
  water: BoundingBox[];
  orchards: BoundingBox[];
}

const parseLimit = (): number | undefined => {
  const i = process.argv.indexOf('--limit');
  return i === -1 ? undefined : Number(process.argv[i + 1]);
};

const buildGrid = (): GridCell[] => {
  const limit = parseLimit();
  const grid = getBrandenburgGrid();
  return limit ? cellsAroundCenter(grid, limit) : grid;
};

const fetchAllCells = async (grid: GridCell[]): Promise<FetchedCell[]> => {
  let done = 0;

  return runConcurrent(
    grid,
    async (cell): Promise<FetchedCell> => {
      let features: CirFeature[] = [];
      let failed = false;
      try {
        features = await fetchCirFeatures(cell);
      } catch (err) {
        failed = true;
        console.log(`\n  ${cell.id} failed: ${(err as Error).message}`);
      }

      done++;
      if (done % 100 === 0 || done === grid.length) {
        process.stdout.write(`  ${done}/${grid.length}\r`);
      }
      return { cell, features, failed };
    },
    CONCURRENCY,
  );
};

const collectLandmarks = (cells: FetchedCell[]): Landmarks => ({
  water: cells.flatMap((c) => c.features.filter(isWater).map((f) => f.bbox)),
  orchards: cells.flatMap((c) =>
    c.features.filter(isOrchard).map((f) => f.bbox),
  ),
});

const toCellGeodata = (
  { cell, features }: FetchedCell,
  soil: SoilRasters,
  landmarks: Landmarks,
): CellGeodata => ({
  id: cell.id,
  lat: cell.lat,
  lng: cell.lng,
  treeSpecies: treesFromFeatures(features),
  landType: landTypeFromFeatures(features),
  phValue: sampleSoil(soil.phValue, cell),
  soc: sampleSoil(soil.soc, cell),
  waterDistKm: features.some(isWater) ? 0 : minDistKm(cell, landmarks.water),
  orchardDistKm: features.some(isOrchard)
    ? 0
    : minDistKm(cell, landmarks.orchards),
});

const main = async () => {
  const grid = buildGrid();
  console.log(`Grid: ${grid.length} cells`);

  console.log('\n[1/3] Downloading SoilGrids rasters…');
  const soil = await downloadSoilRasters();
  console.log(
    `  → ${soil.phValue.width}×${soil.phValue.height} px per property`,
  );

  console.log(`\n[2/3] Querying CIR biotopes (concurrency ${CONCURRENCY})…`);
  const fetched = await fetchAllCells(grid);
  // No biotope polygons = outside Brandenburg (Berlin, Poland, Saxony, …)
  const inside = fetched.filter((c) => c.features.length > 0);
  const failed = fetched.filter((c) => c.failed);
  console.log(
    `\n  → ${inside.length} cells inside Brandenburg, ${failed.length} failed`,
  );

  console.log('\n[3/3] Computing cell data…');
  const landmarks = collectLandmarks(inside);
  console.log(
    `  ${landmarks.water.length} water bodies, ${landmarks.orchards.length} orchards`,
  );
  const output = inside.map((c) => toCellGeodata(c, soil, landmarks));

  mkdirSync(dirname(OUT_FILE), { recursive: true });
  writeFileSync(OUT_FILE, JSON.stringify(output), 'utf-8');
  console.log(`\n✓ Saved ${output.length} cells → ${OUT_FILE}`);

  if (failed.length > 0) {
    const ids = failed.map((c) => c.cell.id).join(', ');
    console.error(`\n${failed.length} cells failed: ${ids}`);
    process.exit(1);
  }
};

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
