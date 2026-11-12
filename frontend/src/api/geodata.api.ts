import type { CellGeodata } from '@fungus-finder/shared/interfaces';

export const fetchGeodata = async (): Promise<CellGeodata[]> => {
  const res = await fetch('/api/geodata');
  if (!res.ok) {
    throw new Error(`Failed to fetch geo data: ${res.status}`);
  }
  return res.json() as Promise<CellGeodata[]>;
};
