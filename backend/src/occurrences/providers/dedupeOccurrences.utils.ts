import type { Occurrence } from '@fungus-finder/shared/interfaces';

/**
 * Keeps one occurrence per coordinate pair.
 * The first match wins, so sort before calling to choose which record is kept.
 */
export const dedupeByCoordinates = (
  occurrences: Occurrence[],
): Occurrence[] => {
  const seen = new Set<string>();

  return occurrences.filter(({ lat, lng }) => {
    const key = `${lat},${lng}`;
    if (seen.has(key)) {
      return false;
    }
    seen.add(key);
    return true;
  });
};
