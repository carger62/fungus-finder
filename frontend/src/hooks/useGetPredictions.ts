import { queryOptions, useQueries, useQuery } from '@tanstack/react-query';
import { fetchPrediction } from '../api/prediction.api';

// Unlike finds, predictions follow the weather (cached 3 h in the backend),
// so they are refetched after an hour
const PREDICTION_STALE_TIME = 60 * 60 * 1000;

const predictionQuery = (scientificName: string, isInspectMode: boolean) =>
  queryOptions({
    // The mode is part of the key, so switching back is served from the cache
    queryKey: ['prediction', scientificName, isInspectMode],
    queryFn: () => fetchPrediction(scientificName, isInspectMode),
    staleTime: PREDICTION_STALE_TIME,
  });

/** One query per selected mushroom, in the order of `selectedNames` */
export const useGetPredictions = (
  selectedNames: string[],
  isInspectMode: boolean,
) =>
  useQueries({
    queries: selectedNames.map((scientificName) =>
      predictionQuery(scientificName, isInspectMode),
    ),
  });

/** Single mushroom; shares the cache entry with `useGetPredictions` */
export const useGetPrediction = (
  scientificName: string,
  isInspectMode: boolean,
) => useQuery(predictionQuery(scientificName, isInspectMode));
