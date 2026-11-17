import type { Occurrence } from '@fungus-finder/shared/interfaces';
import { describe, expect, it } from 'vitest';
import { buildFindBoost } from './findBoost.utils';
import { FIND_BOOST_MAX } from './prediction.constants';

describe('buildFindBoost', () => {
  const find: Occurrence = {
    scientificName: 'Testus testus',
    source: 'inaturalist',
    lat: 52.4,
    lng: 13,
  };
  const at = { id: 'at', lat: 52.4, lng: 13 };
  // ~5.6 km north
  const near = { id: 'near', lat: 52.45, lng: 13 };
  // ~22 km north
  const far = { id: 'far', lat: 52.6, lng: 13 };

  it('decreases with distance to the find', () => {
    const boost = buildFindBoost([at, near, far], [find]);
    expect(boost.at).toBeGreaterThan(boost.near);
    expect(boost.near).toBeGreaterThan(0);
    expect(boost.far).toBe(0);
  });

  it('grows with more finds but stays below the maximum', () => {
    const one = buildFindBoost([at], [find]).at;
    const many = buildFindBoost([at], Array(20).fill(find)).at;
    expect(many).toBeGreaterThan(one);
    expect(many).toBeLessThanOrEqual(FIND_BOOST_MAX);
  });
});
