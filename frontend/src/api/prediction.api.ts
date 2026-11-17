import type { CellPrediction } from '@fungus-finder/shared/interfaces';

export const fetchPrediction = async (
  scientificName: string,
): Promise<CellPrediction[]> => {
  const res = await fetch(
    `/api/prediction/${encodeURIComponent(scientificName)}`,
  );
  if (!res.ok) {
    throw new Error(`Failed to fetch prediction: ${res.status}`);
  }
  return res.json() as Promise<CellPrediction[]>;
};
