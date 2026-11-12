import type { LandType } from '@fungus-finder/shared/interfaces';
import {
  BIOTOPE_GROUP_LAND_TYPE,
  MIN_MAJORITY_SHARE,
  ORCHARD_CODE_PREFIX,
  WATER_GROUPS,
  WATER_MIN_AREA_M2,
} from './geodata.constants';
import type { CirFeature } from './interfaces/geodata.interface';

// First two digits of the biotope code, e.g. "08" (Wälder) for 08480000
export const biotopeGroup = (feature: CirFeature): string =>
  feature.code.slice(0, 2);

export const isWater = (feature: CirFeature): boolean =>
  WATER_GROUPS.includes(biotopeGroup(feature)) &&
  feature.areaM2 >= WATER_MIN_AREA_M2;

export const isOrchard = (feature: CirFeature): boolean =>
  feature.code.startsWith(ORCHARD_CODE_PREFIX);

/**
 * The land type that covers most of the cell. Biotope groups are mapped to
 * land types, their areas summed, and the largest wins if it covers at least
 * half of the mapped area; otherwise the cell is `mixed`.
 */
export const landTypeFromFeatures = (
  features: CirFeature[],
): LandType | null => {
  const areaByLandType = new Map<LandType, number>();
  for (const feature of features) {
    const landType = BIOTOPE_GROUP_LAND_TYPE[biotopeGroup(feature)];
    if (landType) {
      const area = areaByLandType.get(landType) ?? 0;
      areaByLandType.set(landType, area + feature.areaM2);
    }
  }

  const totalArea = [...areaByLandType.values()].reduce((a, b) => a + b, 0);
  if (totalArea === 0) {
    return null;
  }

  const [largestType, largestArea] = [...areaByLandType.entries()].sort(
    (a, b) => b[1] - a[1],
  )[0];
  return largestArea / totalArea >= MIN_MAJORITY_SHARE ? largestType : 'mixed';
};
