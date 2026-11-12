import type { LatLng } from '@fungus-finder/shared/interfaces';
import { MAX_DIST_KM } from './geodata.constants';
import type { BoundingBox } from './interfaces/geodata.interface';

const EARTH_RADIUS_KM = 6371;
const toRad = (deg: number): number => (deg * Math.PI) / 180;

export const haversineKm = (a: LatLng, b: LatLng): number => {
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h));
};

const clamp = (value: number, min: number, max: number): number =>
  Math.min(Math.max(value, min), max);

// Distance to the box edge, so a big lake is measured to its shore, not its middle
const distanceToBoxKm = (point: LatLng, box: BoundingBox): number =>
  haversineKm(point, {
    lat: clamp(point.lat, box.minLat, box.maxLat),
    lng: clamp(point.lng, box.minLng, box.maxLng),
  });

export const minDistKm = (point: LatLng, boxes: BoundingBox[]): number => {
  let min = MAX_DIST_KM;
  for (const box of boxes) {
    min = Math.min(min, distanceToBoxKm(point, box));
  }
  return Number(min.toFixed(2));
};
