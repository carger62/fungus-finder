import { describe, expect, it } from 'vitest';
import { habitatScore } from './habitatScore.utils';
import { cellFixture, mushroomFixture } from './prediction.fixtures';

describe('habitatScore', () => {
  const socSorted = [20, 40, 60, 80, 100];
  const mushroom = mushroomFixture();

  it('is 1 for a perfect cell without adjustments', () => {
    expect(habitatScore(cellFixture(), mushroom, socSorted)).toBeCloseTo(1);
  });

  it('weights trees by their rank in the cell', () => {
    const first = habitatScore(cellFixture(), mushroom, socSorted);
    const second = habitatScore(
      cellFixture({ treeSpecies: ['kiefer', 'eiche'] }),
      mushroom,
      socSorted,
    );
    const none = habitatScore(
      cellFixture({ treeSpecies: [] }),
      mushroom,
      socSorted,
    );
    expect(first).toBeGreaterThan(second);
    expect(second).toBeGreaterThan(none);
  });

  it('counts primary trees double', () => {
    const cell = cellFixture({ treeSpecies: ['kiefer', 'eiche'] });
    const primary = mushroomFixture({ primaryTrees: ['eiche'] });
    expect(habitatScore(cell, primary, socSorted)).toBeGreaterThan(
      habitatScore(cell, mushroom, socSorted),
    );
  });

  it('rates a missing pH neutral instead of 0', () => {
    const score = habitatScore(
      cellFixture({ phValue: null }),
      mushroom,
      socSorted,
    );
    expect(score).toBeCloseTo(0.3 * 0.5 + 0.5 + 0.2);
  });

  it('favours rich soil for preferredSoc high', () => {
    const rich = mushroomFixture({ preferredSoc: 'high' });
    expect(
      habitatScore(cellFixture({ soc: 100 }), rich, socSorted),
    ).toBeGreaterThan(habitatScore(cellFixture({ soc: 20 }), rich, socSorted));
  });

  it('favours cells near water for riparian species', () => {
    const riparian = mushroomFixture({ waterPreference: 'riparian' });
    expect(
      habitatScore(cellFixture({ waterDistKm: 0 }), riparian, socSorted),
    ).toBeGreaterThan(
      habitatScore(cellFixture({ waterDistKm: 10 }), riparian, socSorted),
    );
  });

  it('gives a bonus near orchards only to orchard species', () => {
    const cell = cellFixture({ orchardDistKm: 0, phValue: 5 });
    const orchard = mushroomFixture({ orchardPreference: true });
    expect(habitatScore(cell, orchard, socSorted)).toBeGreaterThan(
      habitatScore(cell, mushroom, socSorted),
    );
  });
});
