import type { LatLng } from '@fungus-finder/shared/interfaces';
import {
  GRID_CELL_HEIGHT,
  GRID_CELL_WIDTH,
  GRID_FIRST_CELL_CENTER,
} from '@fungus-finder/shared/constants';
import { cellId } from '@fungus-finder/shared/utils';

interface CellBounds {
  south: number;
  west: number;
  north: number;
  east: number;
}

// Below this zoom a cell is under ~15 px, so the grid would only be noise
export const GRID_MIN_ZOOM = 10;

// A centre sits in the middle of its cell, so each edge is half a cell away
const HALF_CELL_HEIGHT = GRID_CELL_HEIGHT / 2;
const HALF_CELL_WIDTH = GRID_CELL_WIDTH / 2;

export const cellBounds = ({ lat, lng }: LatLng): CellBounds => ({
  south: lat - HALF_CELL_HEIGHT,
  north: lat + HALF_CELL_HEIGHT,
  west: lng - HALF_CELL_WIDTH,
  east: lng + HALF_CELL_WIDTH,
});

// Cells reach half a cell around their centre, so the nearest centre is the cell that contains the value
const snapToCellCenter = (
  value: number,
  firstCenter: number,
  cellSize: number,
): number => {
  const distanceFromFirstCenter = value - firstCenter;
  // Fractional, e.g. 42.4 = between cell 42 and 43
  const cellsFromFirstCenter = distanceFromFirstCenter / cellSize;
  const nearestCellIndex = Math.round(cellsFromFirstCenter);
  return firstCenter + nearestCellIndex * cellSize;
};

// Id of the cell containing any point, e.g. a map click (Leaflet's LatLng fits)
export const cellIdAt = ({ lat, lng }: LatLng): string =>
  cellId({
    lat: snapToCellCenter(lat, GRID_FIRST_CELL_CENTER.lat, GRID_CELL_HEIGHT),
    lng: snapToCellCenter(lng, GRID_FIRST_CELL_CENTER.lng, GRID_CELL_WIDTH),
  });
