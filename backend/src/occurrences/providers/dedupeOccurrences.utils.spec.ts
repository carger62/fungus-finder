import type { Occurrence } from '@fungus-finder/shared/interfaces';
import { dedupeByCoordinates } from './dedupeOccurrences.utils';

const occurrence = (lat: number, lng: number, year: number): Occurrence => ({
  source: 'gbif',
  scientificName: 'Boletus edulis',
  lat,
  lng,
  year,
});

describe('dedupeByCoordinates', () => {
  it('keeps the first occurrence per coordinate pair', () => {
    const result = dedupeByCoordinates([
      occurrence(52.5, 13.4, 2025),
      occurrence(52.6, 13.5, 2024),
      occurrence(52.5, 13.4, 2020),
    ]);

    expect(result).toEqual([
      occurrence(52.5, 13.4, 2025),
      occurrence(52.6, 13.5, 2024),
    ]);
  });

  it('returns an empty array for no occurrences', () => {
    expect(dedupeByCoordinates([])).toEqual([]);
  });
});
