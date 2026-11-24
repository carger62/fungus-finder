import type { MushroomPrediction } from '@fungus-finder/shared/interfaces';

export const fetchPrediction = async (
  scientificName: string,
  isInspectMode: boolean,
): Promise<MushroomPrediction> => {
  // Inspect mode leaves out season and weather, so the grid shows habitat and finds only
  const query = isInspectMode ? '?isInspectMode=true' : '';
  const res = await fetch(
    `/api/prediction/${encodeURIComponent(scientificName)}${query}`,
  );
  if (!res.ok) {
    throw new Error(`Failed to fetch prediction: ${res.status}`);
  }
  return res.json() as Promise<MushroomPrediction>;
};
