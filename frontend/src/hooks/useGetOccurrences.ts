import { useQueries } from '@tanstack/react-query';
import { fetchOccurrences } from '../api/occurrences.api';

export const useGetOccurrences = (selectedNames: string[]) => {
  // Users toggle species often during short visits, so cached data is never
  // refetched. It is only dropped 30 min after deselecting (`gcTime` in main.tsx).
  const queriesINaturalist = useQueries({
    queries: selectedNames.map((scientificName) => ({
      queryKey: ['occurrences', 'inaturalist', scientificName],
      queryFn: () => fetchOccurrences('inaturalist', scientificName),
      staleTime: Infinity,
    })),
  });

  const queriesGbif = useQueries({
    queries: selectedNames.map((scientificName) => ({
      queryKey: ['occurrences', 'gbif', scientificName],
      queryFn: () => fetchOccurrences('gbif', scientificName),
      staleTime: Infinity,
    })),
  });

  return { queriesINaturalist, queriesGbif };
};
