import { describe, expect, it } from 'vitest';
import type { CellWeather } from './interfaces/cellWeather.interface';
import { SEASON_EDGE_SCORE } from './prediction.constants';
import { mushroomFixture } from './prediction.fixtures';
import { timingScore } from './timingScore.utils';

describe('timingScore', () => {
  const mushroom = mushroomFixture();
  const ideal: CellWeather = {
    tempStationId: 1,
    tempMean7d: 16,
    tempMin7d: 8,
    humidityMean7d: 90,
    precipStationId: 1,
    precipLagged: 25,
  };

  it('is 1 in season with ideal weather', () => {
    expect(timingScore(ideal, mushroom, 9)).toBe(1);
  });

  it('rates neighbouring months lower and others 0', () => {
    expect(timingScore(ideal, mushroom, 7)).toBe(SEASON_EDGE_SCORE);
    expect(timingScore(ideal, mushroom, 11)).toBe(SEASON_EDGE_SCORE);
    expect(timingScore(ideal, mushroom, 3)).toBe(0);
  });

  it('wraps the season around the year end', () => {
    const winter = mushroomFixture({ season: [11, 12] });
    expect(timingScore(undefined, winter, 1)).toBe(SEASON_EDGE_SCORE);
  });

  it('uses only the season without weather', () => {
    expect(timingScore(undefined, mushroom, 9)).toBe(1);
  });

  it('halves the score on frost, except for winter species', () => {
    const frost = { ...ideal, tempMin7d: -2 };
    expect(timingScore(frost, mushroom, 9)).toBe(0.5);

    const winter = mushroomFixture({ season: [10, 11, 12] });
    expect(timingScore(frost, winter, 10)).toBe(1);
  });

  it('punishes dryness more for sensitive species', () => {
    const dry = { ...ideal, precipLagged: 0, humidityMean7d: 40 };
    const tolerant = mushroomFixture({ moistureSensitivity: 'low' });
    expect(timingScore(dry, mushroom, 9)).toBe(0);
    expect(timingScore(dry, tolerant, 9)).toBeCloseTo(0.7);
  });
});
