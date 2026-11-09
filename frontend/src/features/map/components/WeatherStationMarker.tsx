import type { WeatherStation } from '@fungus-finder/shared';
import { memo } from 'react';
import { Marker } from 'react-leaflet';
import { WEATHER_STATION_ICON } from '../utils/weatherStationIcon.utils';

type WeatherStationMarkerProps = {
  weatherStation: WeatherStation;
};

const WeatherStationMarkerComponent = ({
  weatherStation,
}: WeatherStationMarkerProps) => (
  <Marker
    position={[weatherStation.lat, weatherStation.lng]}
    icon={WEATHER_STATION_ICON}
  ></Marker>
);

// Memoized: props are stable query data
export const WeatherStationMarker = memo(WeatherStationMarkerComponent);
