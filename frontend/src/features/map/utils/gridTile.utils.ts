import type { CellGeodata } from '@fungus-finder/shared/interfaces';
import type { Coords, Point } from 'leaflet';
import { EPSG3857, LatLng } from 'leaflet';
import { cellBounds } from './gridCell.utils';

const FILL_OPACITY = 0.25;

interface TileRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

// Canvas at device resolution but drawn in CSS pixels, so borders stay sharp on HiDPI screens
export const createTileCanvas = (tileSize: Point): HTMLCanvasElement => {
  const canvas = document.createElement('canvas');
  const pixelRatio = window.devicePixelRatio || 1;
  canvas.width = tileSize.x * pixelRatio;
  canvas.height = tileSize.y * pixelRatio;
  canvas.getContext('2d')?.scale(pixelRatio, pixelRatio);
  return canvas;
};

// Cell box in pixels, relative to the tile's top-left corner
const cellRectOnTile = (
  cell: CellGeodata,
  coords: Coords,
  tileSize: Point,
): TileRect => {
  const { north, south, west, east } = cellBounds(cell);
  // World pixels at this zoom; north-west is top-left because canvas y grows downwards
  const topLeft = EPSG3857.latLngToPoint(new LatLng(north, west), coords.z);
  const bottomRight = EPSG3857.latLngToPoint(new LatLng(south, east), coords.z);
  const tileOriginX = coords.x * tileSize.x;
  const tileOriginY = coords.y * tileSize.y;

  return {
    x: topLeft.x - tileOriginX,
    y: topLeft.y - tileOriginY,
    width: bottomRight.x - topLeft.x,
    height: bottomRight.y - topLeft.y,
  };
};

const isOnTile = (
  { x, y, width, height }: TileRect,
  tileSize: Point,
): boolean =>
  x + width >= 0 && y + height >= 0 && x <= tileSize.x && y <= tileSize.y;

// Loops over all cells per tile; at ~5k cells this costs well under 1 ms, so no spatial index
export const drawCellsOnTile = (
  canvas: HTMLCanvasElement,
  cells: CellGeodata[],
  coords: Coords,
  tileSize: Point,
): void => {
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return;
  }

  for (const cell of cells) {
    const rect = cellRectOnTile(cell, coords, tileSize);
    if (!isOnTile(rect, tileSize)) {
      continue;
    }

    ctx.globalAlpha = FILL_OPACITY;
    ctx.fillRect(rect.x, rect.y, rect.width, rect.height);
  }
};
