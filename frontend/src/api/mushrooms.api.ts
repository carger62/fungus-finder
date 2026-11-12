import type { Mushroom } from '@fungus-finder/shared/interfaces';

export const fetchMushrooms = async (): Promise<Mushroom[]> => {
  const res = await fetch('/api/mushrooms');
  if (!res.ok) {
    throw new Error(`Failed to fetch mushrooms: ${res.status}`);
  }
  return res.json() as Promise<Mushroom[]>;
};
