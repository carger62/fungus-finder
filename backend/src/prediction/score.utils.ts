import type { Temp } from '@fungus-finder/shared/interfaces';
import { NEUTRAL_SCORE } from './prediction.constants';

interface ScoreParts {
  habitat: number;
  timing: number;
  findBoost: number;
}

export const clamp01 = (value: number): number =>
  Math.min(1, Math.max(0, value));

/** `from` at share 0, `to` at share 1; share is clamped to 0–1 */
export const lerp = (from: number, to: number, share: number): number =>
  from + (to - from) * clamp01(share);

/** 0 at `zeroAt`, 1 at `fullAt`, linear in between and clamped outside */
export const linearScore = (
  value: number,
  zeroAt: number,
  fullAt: number,
): number => clamp01((value - zeroAt) / (fullAt - zeroAt));

/** Missing values rate neutral instead of 0 */
export const scoreOrNeutral = (
  value: number | null,
  toScore: (value: number) => number,
): number => (value === null ? NEUTRAL_SCORE : toScore(value));

/** How well a value fits a range: 1 at `optimal`, falling linearly to 0 at `min` and `max` */
export const rangeScore = (value: number | null, range: Temp): number =>
  scoreOrNeutral(value, (v) => {
    const { min, optimal, max } = range;
    if (v === optimal) {
      return 1;
    }
    return v < optimal
      ? linearScore(v, min, optimal)
      : linearScore(v, max, optimal);
  });

/** Share of `sorted` values below `value`, 0–1 */
export const percentileRank = (value: number, sorted: number[]): number => {
  if (sorted.length === 0) {
    return NEUTRAL_SCORE;
  }
  // Binary search: index of the first value >= `value`
  let smallerCount = 0;
  let high = sorted.length;
  while (smallerCount < high) {
    const mid = (smallerCount + high) >> 1;
    if (sorted[mid] < value) {
      smallerCount = mid + 1;
    } else {
      high = mid;
    }
  }
  return smallerCount / sorted.length;
};

/** Final score: habitat × (1 + findBoost) × timing, capped at 1 */
export const combineScore = ({
  habitat,
  timing,
  findBoost,
}: ScoreParts): number => clamp01(habitat * (1 + findBoost)) * timing;

export const roundTwoDecimals = (value: number): number =>
  Math.round(value * 100) / 100;
