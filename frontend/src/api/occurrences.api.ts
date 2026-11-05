import type { Occurrence } from "@fungus-finder/shared";

export const fetchOccurrences = async (
  source: string,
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
