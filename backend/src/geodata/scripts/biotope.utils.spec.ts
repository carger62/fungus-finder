import { isOrchard, isWater, landTypeFromFeatures } from './biotope.utils';
import type { CirFeature } from './interfaces/geodata.interface';

const feature = (code: string, text: string, areaM2 = 10_000): CirFeature => ({
  code,
  text,
  areaM2,
  bbox: { minLat: 52, minLng: 13, maxLat: 52.01, maxLng: 13.01 },
});

describe('landTypeFromFeatures', () => {
  it('takes the group with the largest area', () => {
    const type = landTypeFromFeatures([
      feature('08480000', 'Kiefernbestand', 60_000),
      feature('09130000', 'Acker', 30_000),
      feature('12311000', 'Gewerbe', 500_000), // ignored
    ]);

    expect(type).toBe('forest');
  });

  it('is mixed when no group has half of the area', () => {
    const type = landTypeFromFeatures([
      feature('08480000', 'Kiefernbestand', 40_000),
      feature('09130000', 'Acker', 35_000),
      feature('02210000', 'See', 25_000),
    ]);

    expect(type).toBe('mixed');
  });

  it('is null when only ignored groups exist', () => {
    expect(landTypeFromFeatures([feature('12311000', 'Gewerbe')])).toBeNull();
    expect(landTypeFromFeatures([])).toBeNull();
  });
});

describe('isWater / isOrchard', () => {
  it('counts only lakes and rivers of at least one hectare as water', () => {
    expect(isWater(feature('02110000', 'See', 10_000))).toBe(true);
    expect(isWater(feature('01110000', 'Graben', 500))).toBe(false);
    expect(isWater(feature('08480000', 'Kiefernbestand', 50_000))).toBe(false);
  });

  it('recognises orchards by their code', () => {
    expect(isOrchard(feature('07170030', 'Streuobst'))).toBe(true);
    expect(isOrchard(feature('07100000', 'Feldgehölz'))).toBe(false);
  });
});
