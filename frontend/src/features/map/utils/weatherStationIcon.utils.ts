import { DivIcon } from 'leaflet';

// Same for every station, so it is created once
export const WEATHER_STATION_ICON = new DivIcon({
  className: '',
  html: '<div class="flex size-6 items-center justify-center rounded-md border-2 bg-white text-xs shadow-md">🌤️</div>',
  iconSize: [24, 24],
  iconAnchor: [12, 12],
});
