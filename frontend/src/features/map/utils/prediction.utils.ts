import type {
  CellPrediction,
  Mushroom,
} from '@fungus-finder/shared/interfaces';

export interface MushroomScores {
  mushroom: Mushroom;
  /** Keyed by cell id */
  cells: Record<string, CellPrediction>;
  isInspectMode: boolean;
}

// The list is rebuilt on every render; only new query data should redraw the canvas
export const isSamePrediction = (
  a: MushroomScores[],
  b: MushroomScores[],
): boolean =>
  a.length === b.length &&
  a.every((p, i) => p.mushroom === b[i].mushroom && p.cells === b[i].cells);

export const formatScore = (value: number): string =>
  `${Math.round(value * 10)}/10`;

/** The score in words, next to the number */
export const scoreLabel = (score: number): string => {
  if (score >= 0.6) {
    return 'hoch';
  }
  if (score >= 0.3) {
    return 'mittel';
  }
  if (score > 0) {
    return 'gering';
  }
  return 'keine';
};
