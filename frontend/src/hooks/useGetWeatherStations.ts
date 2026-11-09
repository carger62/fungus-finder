import { fetchWeatherStations } from '@/api/weather.api';
import { useQuery } from '@tanstack/react-query';

export const useGetWeatherStations = () =>
  useQuery({
    queryKey: ['weatherStations'],
    queryFn: fetchWeatherStations,
    // Stations rarely change, so fetch them once per page load. `gcTime` keeps
    // them while the layer is switched off.
    staleTime: Infinity,
    gcTime: Infinity,
  });
