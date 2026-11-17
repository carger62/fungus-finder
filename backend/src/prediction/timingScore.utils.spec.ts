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

  it('rates the first and last season month lower and others 0', () => {
    expect(timingScore(ideal, mushroom, 8)).toBe(SEASON_EDGE_SCORE);
    expect(timingScore(ideal, mushroom, 10)).toBe(SEASON_EDGE_SCORE);
    expect(timingScore(ideal, mushroom, 7)).toBe(0);
    expect(timingScore(ideal, mushroom, 11)).toBe(0);
  });

  it('finds first and last month of a season across the year end', () => {
    // Sorted by number, but the season runs Oct–Mar
    const winter = mushroomFixture({ season: [1, 2, 3, 10, 11, 12] });
    expect(timingScore(undefined, winter, 10)).toBe(SEASON_EDGE_SCORE);
    expect(timingScore(undefined, winter, 3)).toBe(SEASON_EDGE_SCORE);
    expect(timingScore(undefined, winter, 12)).toBe(1);
    expect(timingScore(undefined, winter, 1)).toBe(1);
  });

  it('uses only the season without weather', () => {
    expect(timingScore(undefined, mushroom, 9)).toBe(1);
  });

  describe('frost', () => {
    const frost = { ...ideal, tempMin7d: -2 };
    // Slightly too dry, so a trigger bonus has room below 1
    const damp = { ...frost, precipLagged: 10 };

    it('halves the score for species harmed by frost', () => {
      expect(timingScore(frost, mushroom, 9)).toBe(0.5);
    });

    it('leaves tolerant species unchanged', () => {
      const tolerant = mushroomFixture({ frostResponse: 'tolerant' });
      expect(timingScore(frost, tolerant, 9)).toBe(1);
    });

    it('raises the score for species triggered by frost, capped at 1', () => {
      const trigger = mushroomFixture({ frostResponse: 'trigger' });
      const tolerant = mushroomFixture({ frostResponse: 'tolerant' });
      expect(timingScore(damp, trigger, 9)).toBeGreaterThan(
        timingScore(damp, tolerant, 9),
      );
      expect(timingScore(frost, trigger, 9)).toBe(1);
    });
  });

  it('punishes dryness more for sensitive species', () => {
    const dry = { ...ideal, precipLagged: 0, humidityMean7d: 40 };
    const tolerant = mushroomFixture({ moistureSensitivity: 'low' });
    expect(timingScore(dry, mushroom, 9)).toBe(0);
    expect(timingScore(dry, tolerant, 9)).toBeCloseTo(0.7);
  });
});
