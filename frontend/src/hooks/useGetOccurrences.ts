import { useQueries } from '@tanstack/react-query';
import { useState } from 'react';
import { fetchOccurrences } from '../api/occurrences.api';

export const useGetOccurrences = () => {
  const [selectedNames, setSelectedNames] = useState<string[]>([]);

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

  const toggleName = (scientificName: string) => {
    setSelectedNames((prev) =>
      prev.includes(scientificName)
        ? prev.filter((n) => n !== scientificName)
        : [...prev, scientificName],
    );
  };

  return { selectedNames, toggleName, queriesINaturalist, queriesGbif };
};
