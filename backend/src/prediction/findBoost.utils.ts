import type {
  CellGeodata,
  LatLng,
  Occurrence,
} from '@fungus-finder/shared/interfaces';
import { squaredDistance } from '../common/utils/distance.utils';
import {
  FIND_BOOST_MAX,
  FIND_SIGMA_KM,
  KM_PER_DEGREE_LAT,
} from './prediction.constants';

type GridCell = Pick<CellGeodata, 'id' | 'lat' | 'lng'>;

// Beyond 3 σ a find adds less than 1 % to the density
const MAX_DIST_KM2 = (3 * FIND_SIGMA_KM) ** 2;

const distanceKm2 = (a: LatLng, b: LatLng): number =>
  squaredDistance(a, b) * KM_PER_DEGREE_LAT ** 2;

/** Bell curve: 1 at the find, about 0.6 at 1 σ, about 0.1 at 2 σ */
const gaussian = (distKm2: number): number =>
  Math.exp(-distKm2 / (2 * FIND_SIGMA_KM ** 2));

const findDensityAt = (cell: GridCell, finds: Occurrence[]): number =>
  finds.reduce((density, find) => {
    const distKm2 = distanceKm2(cell, find);
    return distKm2 <= MAX_DIST_KM2 ? density + gaussian(distKm2) : density;
  }, 0);

/**
 * Boost per cell id from confirmed finds nearby. Saturates: many finds
 * approach FIND_BOOST_MAX but never exceed it.
 */
export const buildFindBoost = (
  cells: GridCell[],
  finds: Occurrence[],
): Record<string, number> =>
  Object.fromEntries(
    cells.map((cell) => {
      const density = findDensityAt(cell, finds);
      return [cell.id, FIND_BOOST_MAX * (1 - Math.exp(-density))];
    }),
  );
