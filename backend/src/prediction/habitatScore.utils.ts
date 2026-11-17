import type {
  CellGeodata,
  LandType,
  Mushroom,
  Richness,
  Tree,
  WaterPreference,
} from '@fungus-finder/shared/interfaces';
import {
  LAND_MISMATCH_SCORE,
  ORCHARD_BONUS_FACTOR,
  ORCHARD_NEAR_KM,
  PRIMARY_TREE_BONUS,
  RIPARIAN_FACTOR,
  SOC_FACTOR,
  TREE_RANK_WEIGHTS,
  UPLAND_AT_WATER_FACTOR,
  WATER_FAR_KM,
} from './prediction.constants';
import {
  clamp01,
  lerp,
  linearScore,
  percentileRank,
  rangeScore,
  scoreOrNeutral,
} from './score.utils';

/** Best preferred tree in the cell; trees further down the list count less */
const treeScore = (cellTrees: Tree[], mushroom: Mushroom): number => {
  const treeHits = cellTrees.map((tree, rank) => {
    if (!mushroom.preferredTrees.includes(tree)) {
      return 0;
    }
    const rankWeight = TREE_RANK_WEIGHTS[rank] ?? 0;
    const primaryBonus = mushroom.primaryTrees.includes(tree)
      ? PRIMARY_TREE_BONUS
      : 1;
    return rankWeight * primaryBonus;
  });
  return clamp01(Math.max(0, ...treeHits));
};

const landScore = (landType: LandType | null, mushroom: Mushroom): number => {
  if (landType === null) {
    return 0;
  }
  return mushroom.preferredLandTypes.includes(landType)
    ? 1
    : LAND_MISMATCH_SCORE;
};

// Ranked against all cells, because absolute SOC values say little on their own
const socFactor = (
  soc: number | null,
  preferred: Richness | undefined,
  socSorted: number[],
): number => {
  if (!preferred) {
    return 1;
  }
  const richness = scoreOrNeutral(soc, (v) => percentileRank(v, socSorted));
  const fit = preferred === 'high' ? richness : 1 - richness;
  return lerp(SOC_FACTOR.worst, SOC_FACTOR.best, fit);
};

const waterFactor = (
  waterDistKm: number,
  preference: WaterPreference | undefined,
): number => {
  if (preference === 'riparian') {
    const closeness = 1 - waterDistKm / WATER_FAR_KM;
    return lerp(RIPARIAN_FACTOR.far, RIPARIAN_FACTOR.atWater, closeness);
  }
  if (preference === 'upland' && waterDistKm === 0) {
    return UPLAND_AT_WATER_FACTOR;
  }
  return 1;
};

// Only a bonus: orchards are rare, missing ones shouldn't push the score down
const orchardFactor = (
  orchardDistKm: number,
  prefersOrchards: boolean,
): number => {
  if (!prefersOrchards) {
    return 1;
  }
  const closeness = 1 - linearScore(orchardDistKm, 0, ORCHARD_NEAR_KM);
  return lerp(1, ORCHARD_BONUS_FACTOR, closeness);
};

/** Static suitability of a cell for the mushroom, 0–1 */
export const habitatScore = (
  cell: CellGeodata,
  mushroom: Mushroom,
  socSorted: number[],
): number => {
  const ph = rangeScore(cell.phValue, mushroom.phRange);
  const trees = treeScore(cell.treeSpecies, mushroom);
  const land = landScore(cell.landType, mushroom);
  const base =
    mushroom.phWeight * ph +
    mushroom.treeWeight * trees +
    mushroom.landWeight * land;

  const soil = socFactor(cell.soc, mushroom.preferredSoc, socSorted);
  const water = waterFactor(cell.waterDistKm, mushroom.waterPreference);
  const orchard = orchardFactor(cell.orchardDistKm, mushroom.orchardPreference);

  return clamp01(base * soil * water * orchard);
};
