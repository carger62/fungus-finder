import { fetchWeatherStations } from '@/api/weather.api';
import { useQuery } from '@tanstack/react-query';

export const useGetWeatherStations = () =>
  useQuery({
    queryKey: ['weatherStations'],
    queryFn: fetchWeatherStations,
    // Stations rarely change and the backend caches them for 24 h
    staleTime: Infinity,
  });
