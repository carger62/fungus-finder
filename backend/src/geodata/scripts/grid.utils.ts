import type { LatLng } from '@fungus-finder/shared/interfaces';
import {
  GRID_CELL_HEIGHT,
  GRID_CELL_WIDTH,
} from '@fungus-finder/shared/constants';
import { cellId } from '@fungus-finder/shared/utils';
import { BRANDENBURG_BBOX } from './geodata.constants';
import type { GridCell } from './interfaces/geodata.interface';

const round3 = (value: number): number => Number(value.toFixed(3));

// Cell centers over the bounding box; cells outside Brandenburg are dropped later
export const getBrandenburgGrid = (): GridCell[] => {
  const { minLat, minLng, maxLat, maxLng } = BRANDENBURG_BBOX;
  const cells: GridCell[] = [];

  for (let i = 0; minLat + i * GRID_CELL_HEIGHT <= maxLat; i++) {
    const lat = round3(minLat + i * GRID_CELL_HEIGHT);
    for (let j = 0; minLng + j * GRID_CELL_WIDTH <= maxLng; j++) {
      const lng = round3(minLng + j * GRID_CELL_WIDTH);
      cells.push({ id: cellId({ lat, lng }), lat, lng });
    }
  }

  return cells;
};

// For test runs: the cells closest to the middle of Brandenburg, so they aren't all outside it
export const cellsAroundCenter = (
  cells: GridCell[],
  count: number,
): GridCell[] => {
  const { minLat, minLng, maxLat, maxLng } = BRANDENBURG_BBOX;
  const center = { lat: (minLat + maxLat) / 2, lng: (minLng + maxLng) / 2 };
  const distance = (c: LatLng) =>
    (c.lat - center.lat) ** 2 + (c.lng - center.lng) ** 2;

  return [...cells].sort((a, b) => distance(a) - distance(b)).slice(0, count);
};
