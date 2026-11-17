import type { MushroomPrediction } from '@fungus-finder/shared/interfaces';

export const fetchPrediction = async (
  scientificName: string,
): Promise<MushroomPrediction> => {
  const res = await fetch(
    `/api/prediction/${encodeURIComponent(scientificName)}`,
  );
  if (!res.ok) {
    throw new Error(`Failed to fetch prediction: ${res.status}`);
  }
  return res.json() as Promise<MushroomPrediction>;
};
