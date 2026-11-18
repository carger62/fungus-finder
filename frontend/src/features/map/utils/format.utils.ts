import { GEODATA_MAX_DIST_KM } from '@fungus-finder/shared/constants';

const NUMBER_FORMAT = new Intl.NumberFormat('de-DE', {
  maximumFractionDigits: 1,
});
const MONTH_FORMAT = new Intl.DateTimeFormat('de-DE', {
  month: 'long',
  year: 'numeric',
});

export const EMPTY_VALUE = '–';

/** German decimals: 5,4 */
export const formatNumber = (value: number): string =>
  NUMBER_FORMAT.format(value);

/** 0 = the landmark lies in the cell; the geodata caps distances */
export const formatDistance = (km: number): string => {
  if (km === 0) {
    return 'in der Zelle';
  }
  if (km >= GEODATA_MAX_DIST_KM) {
    return `> ${GEODATA_MAX_DIST_KM} km`;
  }
  return `${formatNumber(km)} km`;
};

/** "September 2024", or only the year when the month is unknown */
export const formatFindDate = (
  month?: number,
  year?: number,
): string | null => {
  if (!year) {
    return null;
  }
  return month ? MONTH_FORMAT.format(new Date(year, month - 1)) : String(year);
};

/** Find boost as the share it adds to the habitat: +19 % */
export const formatBoost = (value: number): string =>
  `+${Math.round(value * 100)} %`;

/** Topsoil reaction in words; Brandenburg's sandy soils are mostly acidic */
export const phLabel = (ph: number): string => {
  if (ph < 4.5) {
    return 'stark sauer';
  }
  if (ph < 5.5) {
    return 'sauer';
  }
  if (ph < 6.5) {
    return 'schwach sauer';
  }
  if (ph < 7.5) {
    return 'neutral';
  }
  return 'basisch';
};
