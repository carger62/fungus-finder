import type { LatLng } from '@fungus-finder/shared/interfaces';
import type { BoundingBox } from './interfaces/geodata.interface';

const METERS_PER_DEGREE = 111_320;

// WFS returns "lat lng lat lng …" for EPSG:4326
export const parsePosList = (posList: string): LatLng[] => {
  const numbers = posList.trim().split(/\s+/).map(Number);
  const points: LatLng[] = [];
  for (let i = 0; i + 1 < numbers.length; i += 2) {
    points.push({ lat: numbers[i], lng: numbers[i + 1] });
  }
  return points;
};

/**
 * Area of a polygon ring in m². The ring is projected onto a flat plane around
 * its own latitude (equirectangular), which is accurate enough for weighting
 * biotopes against each other inside one ~3 km cell.
 */
export const ringAreaM2 = (ring: LatLng[]): number => {
  if (ring.length < 3) {
    return 0;
  }

  const meanLat = ring.reduce((sum, p) => sum + p.lat, 0) / ring.length;
  const metersPerLngDegree =
    METERS_PER_DEGREE * Math.cos((meanLat * Math.PI) / 180);
  const toMeters = (p: LatLng) => ({
    x: p.lng * metersPerLngDegree,
    y: p.lat * METERS_PER_DEGREE,
  });

  // Shoelace formula
  let twiceArea = 0;
  for (let i = 0; i < ring.length; i++) {
    const a = toMeters(ring[i]);
    const b = toMeters(ring[(i + 1) % ring.length]);
    twiceArea += a.x * b.y - b.x * a.y;
  }
  return Math.abs(twiceArea) / 2;
};

export const boundingBoxOf = (points: LatLng[]): BoundingBox => ({
  minLat: Math.min(...points.map((p) => p.lat)),
  minLng: Math.min(...points.map((p) => p.lng)),
  maxLat: Math.max(...points.map((p) => p.lat)),
  maxLng: Math.max(...points.map((p) => p.lng)),
});
