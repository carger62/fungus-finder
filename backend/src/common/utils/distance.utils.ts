import type { LatLng } from '@fungus-finder/shared/interfaces';

// Squared distance in degrees, longitude scaled by cos(lat); enough to compare
// distances within Brandenburg
export const squaredDistance = (a: LatLng, b: LatLng): number => {
  const lngScale = Math.cos((((a.lat + b.lat) / 2) * Math.PI) / 180);
  const dLat = a.lat - b.lat;
  const dLng = (a.lng - b.lng) * lngScale;
  return dLat * dLat + dLng * dLng;
};

/** Item closest to `point`; undefined for an empty list */
export const findNearest = <T extends LatLng>(
  point: LatLng,
  items: T[],
): T | undefined =>
  items.reduce<T | undefined>(
    (nearest, item) =>
      !nearest || squaredDistance(point, item) < squaredDistance(point, nearest)
        ? item
        : nearest,
    undefined,
  );
