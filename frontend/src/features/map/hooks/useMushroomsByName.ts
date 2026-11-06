import { useMemo } from 'react';
import { useGetMushrooms } from '@/hooks/useGetMushrooms';

/** Mushrooms indexed by scientific name for fast lookups. */
export const useMushroomsByName = () => {
  const { data } = useGetMushrooms();

  return useMemo(
    () => new Map(data?.map((m) => [m.scientificName, m])),
    [data],
  );
};
