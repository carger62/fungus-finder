import type { LandType, Mushroom } from '@fungus-finder/shared/interfaces';

export const LAND_TYPE_LABELS: Record<LandType, string> = {
  forest: 'Wald',
  wetland: 'Feuchtgebiet',
  field: 'Feld/Wiese',
  mixed: 'Mischfläche',
};

export const formatLandTypes = (landTypes: LandType[]): string =>
  landTypes.map((t) => LAND_TYPE_LABELS[t]).join(', ');

export const MOISTURE_LABELS: Record<Mushroom['moistureSensitivity'], string> =
  {
    high: 'hoch',
    moderate: 'mittel',
    low: 'gering',
  };

export const WATER_LABELS: Record<
  NonNullable<Mushroom['waterPreference']>,
  string
> = {
  riparian: 'gewässernah',
  upland: 'trockenes Hochland',
};
