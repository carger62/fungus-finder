import { useGetWeatherStations } from '@/hooks/useGetWeatherStations';
import { memo } from 'react';
import { WeatherStationMarker } from './WeatherStationMarker';

const WeatherStationMarkersComponent = () => {
  const { data } = useGetWeatherStations();

  if (!data) {
    return null;
  }

  return data.map((w) => (
    <WeatherStationMarker key={w.id} weatherStation={w} />
  ));
};

// Memoized without props, so Map re-renders (e.g. selecting a mushroom) skip it
export const WeatherStationMarkers = memo(WeatherStationMarkersComponent);
