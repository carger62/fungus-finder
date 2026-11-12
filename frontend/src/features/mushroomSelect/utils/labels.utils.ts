import type { Mushroom } from '@fungus-finder/shared/interfaces';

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
