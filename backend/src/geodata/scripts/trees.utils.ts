import type { Tree } from '@fungus-finder/shared/interfaces';
import { biotopeGroup } from './biotope.utils';
import {
  MAX_TREES,
  ROLE_WEIGHTS,
  TEXT_NOISE,
  TREE_GROUPS,
  TREE_PATTERNS,
} from './geodata.constants';
import type { CirFeature } from './interfaces/geodata.interface';

const TREE_PATTERN_ENTRIES = Object.entries(TREE_PATTERNS) as [Tree, RegExp][];

const hasTreeStands = (feature: CirFeature): boolean =>
  TREE_GROUPS.includes(biotopeGroup(feature));

// Lowercase and without phrases that name trees which aren't there
const normalize = (text: string): string =>
  TEXT_NOISE.reduce((t, noise) => t.replace(noise, ''), text.toLowerCase());

/**
 * A biotope text describes one stand in parts separated by "," or ";":
 *   "Kiefernbestand, Mischbaumart Fichte; Nebenbaumart Lärche"
 * The first part names the main species, the others name admixed and
 * secondary species. Each part gets a weight for its role.
 */
const roleWeight = (standPart: string): number => {
  if (standPart.includes('nebenbaumart')) {
    return ROLE_WEIGHTS.secondary;
  }
  if (standPart.includes('mischbaumart')) {
    return ROLE_WEIGHTS.mixed;
  }
  return ROLE_WEIGHTS.main;
};

const treesIn = (standPart: string): Tree[] =>
  TREE_PATTERN_ENTRIES.filter(([, pattern]) => pattern.test(standPart)).map(
    ([tree]) => tree,
  );

/**
 * The most important tree species of a cell. Every tree named in a stand text
 * scores the stand's area times its role weight; the top species are returned.
 */
export const treesFromFeatures = (features: CirFeature[]): Tree[] => {
  const scores = new Map<Tree, number>();

  for (const feature of features.filter(hasTreeStands)) {
    for (const standPart of normalize(feature.text).split(/[,;]/)) {
      const score = feature.areaM2 * roleWeight(standPart);
      for (const tree of treesIn(standPart)) {
        scores.set(tree, (scores.get(tree) ?? 0) + score);
      }
    }
  }

  return [...scores.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, MAX_TREES)
    .map(([tree]) => tree);
};
