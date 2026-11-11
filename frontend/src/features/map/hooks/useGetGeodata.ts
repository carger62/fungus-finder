import { fetchGeodata } from '@/api/geodata.api';
import { useQuery } from '@tanstack/react-query';

export const useGetGeodata = () => {
  const { data, error, status } = useQuery({
    queryKey: ['geoData'],
    queryFn: fetchGeodata,
    // Static list from the backend, so fetch it once per page load
    staleTime: Infinity,
  });
  return { data, error, status };
};
