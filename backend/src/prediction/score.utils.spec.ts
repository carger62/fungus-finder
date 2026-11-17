import { describe, expect, it } from 'vitest';
import { NEUTRAL_SCORE } from './prediction.constants';
import { percentileRank, rangeScore } from './score.utils';

describe('rangeScore', () => {
  const range = { min: 4, optimal: 6, max: 10 };

  it('is 1 at the optimum and 0 at and beyond the limits', () => {
    expect(rangeScore(6, range)).toBe(1);
    expect(rangeScore(4, range)).toBe(0);
    expect(rangeScore(12, range)).toBe(0);
  });

  it('falls linearly on both sides', () => {
    expect(rangeScore(5, range)).toBe(0.5);
    expect(rangeScore(8, range)).toBe(0.5);
  });

  it('rates null neutral', () => {
    expect(rangeScore(null, range)).toBe(NEUTRAL_SCORE);
  });
});

describe('percentileRank', () => {
  it('returns the share of smaller values', () => {
    const sorted = [10, 20, 30, 40];
    expect(percentileRank(5, sorted)).toBe(0);
    expect(percentileRank(30, sorted)).toBe(0.5);
    expect(percentileRank(50, sorted)).toBe(1);
  });
});
