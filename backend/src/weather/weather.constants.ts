import type { DayRange } from './interfaces/weather.interface';

export const BRIGHT_SKY_API = 'https://api.brightsky.dev';
// Center and radius around Berlin that cover Brandenburg
export const SEARCH_AREA = { lat: 52.52, lon: 13.405, maxDistMeters: 150_000 };
// Box around Brandenburg; keeps the endpoint from being an open Bright Sky proxy
export const BRANDENBURG_BOUNDS = {
  minLat: 51.3,
  maxLat: 53.6,
  minLng: 11.2,
  maxLng: 14.8,
};
export const DAY_MS = 24 * 60 * 60 * 1000;
export const STATIONS_CACHE_TTL = DAY_MS;
// All values are multi-day aggregates, a few hours of delay don't change them much
export const WEATHER_CACHE_TTL = 3 * 60 * 60 * 1000;
export const REQUEST_TIMEOUT_MS = 15_000;
// Stations without a record in this window no longer send data
export const ACTIVE_WITHIN_DAYS = 3;
export const LAST_WEEK: DayRange = { from: 0, to: 7 };
// Mushrooms fruit about 1–2 weeks after rain
export const RAIN_LAG: DayRange = { from: 5, to: 15 };
// Share of hours in a window that need a value; below it a sum would understate
// the rain and a mean or min could miss the nights
export const MIN_COVERAGE = 0.9;
