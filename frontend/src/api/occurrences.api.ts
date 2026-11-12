import type {
  Occurrence,
  OccurrenceSource,
} from '@fungus-finder/shared/interfaces';

export const fetchOccurrences = async (
  source: OccurrenceSource,
  scientificName: string,
): Promise<Occurrence[]> => {
  const res = await fetch(
    `/api/occurrences/${encodeURIComponent(source)}/${encodeURIComponent(scientificName)}`,
  );
  if (!res.ok) {
    throw new Error(`Failed to fetch occurrences: ${res.status}`);
  }
  return res.json() as Promise<Occurrence[]>;
};
