import { BRANDENBURG_BBOX, LAT_STEP, LNG_STEP } from './geodata.constants';
import type { GridCell, LatLng } from './interfaces/geodata.interface';

const round3 = (value: number): number => Number(value.toFixed(3));

export const cellId = ({ lat, lng }: LatLng): string =>
  `${lat.toFixed(3)}_${lng.toFixed(3)}`;

// Cell centers over the bounding box; cells outside Brandenburg are dropped later
export const getBrandenburgGrid = (): GridCell[] => {
  const { minLat, minLng, maxLat, maxLng } = BRANDENBURG_BBOX;
  const cells: GridCell[] = [];

  for (let i = 0; minLat + i * LAT_STEP <= maxLat; i++) {
    const lat = round3(minLat + i * LAT_STEP);
    for (let j = 0; minLng + j * LNG_STEP <= maxLng; j++) {
      const lng = round3(minLng + j * LNG_STEP);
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
