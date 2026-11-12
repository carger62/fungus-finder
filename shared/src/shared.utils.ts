import type { LatLng } from './shared.interface';

// Single definition of CellGeodata.id ("52.400_13.070"); the backend writes it, the frontend looks it up.
// toFixed(3) also strips float noise such as 52.400000000000006.
export const cellId = ({ lat, lng }: LatLng): string =>
  `${lat.toFixed(3)}_${lng.toFixed(3)}`;
