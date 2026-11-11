import { haversineKm, minDistKm } from './distance.utils';

describe('haversineKm', () => {
  it('measures Potsdam to Berlin-Mitte at about 26 km', () => {
    const km = haversineKm(
      { lat: 52.4, lng: 13.06 },
      { lat: 52.52, lng: 13.4 },
    );
    expect(km).toBeGreaterThan(25);
    expect(km).toBeLessThan(28);
  });
});

describe('minDistKm', () => {
  const lake = { minLat: 52.4, minLng: 13.0, maxLat: 52.5, maxLng: 13.1 };

  it('measures to the nearest box edge, not its middle', () => {
    // 0.01° east of the box ≈ 0.68 km at this latitude
    expect(minDistKm({ lat: 52.45, lng: 13.11 }, [lake])).toBeCloseTo(0.68, 1);
  });

  it('is zero inside a box', () => {
    expect(minDistKm({ lat: 52.45, lng: 13.05 }, [lake])).toBe(0);
  });

  it('is capped at 20 km, also when there are no boxes', () => {
    expect(minDistKm({ lat: 53.5, lng: 14.5 }, [lake])).toBe(20);
    expect(minDistKm({ lat: 52.45, lng: 13.05 }, [])).toBe(20);
  });
});
