import { useQuery } from '@tanstack/react-query';
import { fetchMushrooms } from '../api/mushrooms.api';

export const useGetMushrooms = () => {
  const { data, error, status } = useQuery({
    queryKey: ['mushrooms'],
    queryFn: fetchMushrooms,
    // Static list from the backend, so fetch it once per page load
    staleTime: Infinity,
  });
  return { data, error, status };
};
