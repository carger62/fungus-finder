import { describe, expect, it } from 'vitest';
import { findNearest } from './distance.utils';

describe('findNearest', () => {
  const potsdam = { name: 'Potsdam', lat: 52.38, lng: 13.06 };
  const cottbus = { name: 'Cottbus', lat: 51.78, lng: 14.32 };

  it('returns the closest item', () => {
    expect(findNearest({ lat: 52.4, lng: 13.1 }, [potsdam, cottbus])).toBe(
      potsdam,
    );
    expect(findNearest({ lat: 51.8, lng: 14.2 }, [potsdam, cottbus])).toBe(
      cottbus,
    );
  });

  it('weights longitude less than latitude', () => {
    // 0.1° east is ~6.8 km at this latitude, 0.08° north ~8.9 km
    const north = { name: 'North', lat: 52.48, lng: 13 };
    const east = { name: 'East', lat: 52.4, lng: 13.1 };

    expect(findNearest({ lat: 52.4, lng: 13 }, [north, east])).toBe(east);
  });

  it('returns undefined for an empty list', () => {
    expect(findNearest({ lat: 52.4, lng: 13 }, [])).toBeUndefined();
  });
});
