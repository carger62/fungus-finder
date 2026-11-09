import type { WeatherStation } from '@fungus-finder/shared';

export const fetchWeatherStations = async (): Promise<WeatherStation[]> => {
  const res = await fetch('/api/weather/stations');
  if (!res.ok) {
    throw new Error(`Failed to fetch weather stations: ${res.status}`);
  }
  return res.json() as Promise<WeatherStation[]>;
};
