import type { LatLng, Month, SeasonStatus } from './shared.interface';

// Single definition of CellGeodata.id ("52.400_13.070"); the backend writes it, the frontend looks it up.
// toFixed(3) also strips float noise such as 52.400000000000006.
export const cellId = ({ lat, lng }: LatLng): string =>
  `${lat.toFixed(3)}_${lng.toFixed(3)}`;

// Adding 12 keeps the modulo positive for negative shifts
export const shiftMonth = (month: Month, by: number): Month =>
  (((((month - 1 + by) % 12) + 12) % 12) + 1) as Month;

// Single rule for the prediction score, the season badge and the list order
export const seasonStatus = (season: Month[], month: Month): SeasonStatus => {
  if (!season.includes(month)) {
    return 'offSeason';
  }
  // Checked by neighbour, not array position, so a season across the year end
  // ([1, 2, 3, 10, 11, 12]) starts in October and ends in March
  const isFirstMonth = !season.includes(shiftMonth(month, -1));
  const isLastMonth = !season.includes(shiftMonth(month, 1));
  return isFirstMonth || isLastMonth ? 'shoulder' : 'inSeason';
};
