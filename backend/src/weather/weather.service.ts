import type { LocationWeather, WeatherStation } from '@fungus-finder/shared';
import { BadGatewayException, Injectable } from '@nestjs/common';

import type { CacheEntry } from '../common/interfaces/cacheEntry.interface';
import type {
  BrightSkySource,
  BrightSkyWeather,
  HourValue,
} from './interfaces/brightSky.interface';
import type { DayRange, MeasuredHour } from './interfaces/weather.interface';
import {
  ACTIVE_WITHIN_DAYS,
  BRIGHT_SKY_API,
  DAY_MS,
  LAST_WEEK,
  MIN_COVERAGE,
  RAIN_LAG,
  REQUEST_TIMEOUT_MS,
  SEARCH_AREA,
  STATIONS_CACHE_TTL,
  WEATHER_CACHE_TTL,
} from './weather.constants';

const isCached = <T>(
  entry: CacheEntry<T> | undefined,
  ttl: number,
): entry is CacheEntry<T> => entry !== undefined && Date.now() - entry.ts < ttl;

const brightSkyGet = async <T>(
  path: string,
  params: Record<string, string>,
): Promise<T> => {
  const res = await fetch(
    `${BRIGHT_SKY_API}${path}?${new URLSearchParams(params)}`,
    {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    },
  );

  if (!res.ok) {
    throw new BadGatewayException(`Bright Sky responded ${res.status}`);
  }

  return res.json() as Promise<T>;
};

const roundOneDecimal = (value: number): number => Math.round(value * 10) / 10;
const roundTwoDecimals = (value: number): number =>
  Math.round(value * 100) / 100;

const isNumber = (value: unknown): value is number => typeof value === 'number';

const isInRange = (ageDays: number, { from, to }: DayRange): boolean =>
  ageDays >= from && ageDays < to;

// Below 90% a data gap would look like little rain, or hide the cold nights
const hasEnoughCoverage = (values: number[], { from, to }: DayRange): boolean =>
  values.length > 0 && values.length >= (to - from) * 24 * MIN_COVERAGE;

/**
 * Turns Bright Sky hours into measured hours.
 * Bright Sky fills gaps with forecasts, even for past hours, and per field
 * (`fallback_source_ids`), so each value is checked against its own source.
 */
const toMeasuredHours = (
  history: BrightSkyWeather,
  nowMs: number,
): MeasuredHour[] => {
  const forecastIds = new Set(
    (history.sources ?? [])
      .filter((s) => s.observation_type === 'forecast')
      .map((s) => s.id),
  );

  return (history.weather ?? []).map((h) => {
    const measured = (key: HourValue): number | null => {
      const sourceId = h.fallback_source_ids?.[key] ?? h.source_id;
      return forecastIds.has(sourceId) ? null : (h[key] ?? null);
    };

    return {
      ageDays: (nowMs - new Date(h.timestamp).getTime()) / DAY_MS,
      precipitation: measured('precipitation'),
      temperature: measured('temperature'),
      relative_humidity: measured('relative_humidity'),
    };
  });
};

// All values of one field in the range, or null when too many hours are missing
const valuesInRange = (
  hours: MeasuredHour[],
  key: HourValue,
  range: DayRange,
): number[] | null => {
  const values = hours
    .filter((h) => isInRange(h.ageDays, range))
    .map((h) => h[key])
    .filter(isNumber);

  return hasEnoughCoverage(values, range) ? values : null;
};

// valuesInRange never returns an empty array, so `values &&` only catches null
const total = (values: number[]): number =>
  values.reduce((sum, v) => sum + v, 0);
const sum = (values: number[] | null) =>
  values && roundOneDecimal(total(values));
const mean = (values: number[] | null) =>
  values && roundOneDecimal(total(values) / values.length);
const min = (values: number[] | null) =>
  values && roundOneDecimal(Math.min(...values));

@Injectable()
export class WeatherService {
  private stationsCache: CacheEntry<WeatherStation[]> | undefined;
  private readonly weatherCache = new Map<
    string,
    CacheEntry<LocationWeather>
  >();

  async findStations(): Promise<WeatherStation[]> {
    if (isCached(this.stationsCache, STATIONS_CACHE_TTL)) {
      return this.stationsCache.data;
    }

    const { sources } = await brightSkyGet<{ sources: BrightSkySource[] }>(
      '/sources',
      {
        lat: String(SEARCH_AREA.lat),
        lon: String(SEARCH_AREA.lon),
        max_dist: String(SEARCH_AREA.maxDistMeters),
      },
    );

    const activeSince = Date.now() - ACTIVE_WITHIN_DAYS * DAY_MS;
    const seenStationIds = new Set<string>();

    const activeStations = sources.filter(
      (s): s is BrightSkySource & { wmo_station_id: string } => {
        const isActive =
          s.last_record !== null &&
          new Date(s.last_record).getTime() >= activeSince;
        // Main stations have a 5 digit WMO id
        const isMainStation = s.wmo_station_id?.length === 5;

        // SYNOP stations report measured values every hour
        if (
          s.observation_type !== 'synop' ||
          !isActive ||
          !isMainStation ||
          s.wmo_station_id === null
        ) {
          return false;
        }

        // A station can have several entries; keep only the first valid one.
        // Registered after the checks, so an invalid entry can't block the
        // station's valid entry.
        if (seenStationIds.has(s.wmo_station_id)) {
          return false;
        }
        seenStationIds.add(s.wmo_station_id);

        return true;
      },
    );

    // Bright Sky calls longitude `lon`, our types use `lng`
    const stations: WeatherStation[] = activeStations.map((s) => ({
      id: s.id,
      wmoStationId: s.wmo_station_id,
      name: s.station_name,
      lat: s.lat,
      lng: s.lon,
    }));

    this.stationsCache = { data: stations, ts: Date.now() };
    return stations;
  }

  async findWeather(rawLat: number, rawLng: number): Promise<LocationWeather> {
    const lat = roundTwoDecimals(rawLat);
    const lng = roundTwoDecimals(rawLng);
    const cacheKey = `${lat},${lng}`;
    const hit = this.weatherCache.get(cacheKey);
    if (isCached(hit, WEATHER_CACHE_TTL)) {
      return hit.data;
    }

    const nowMs = Date.now();
    // Rain usually comes from a station a few km away; temperature and humidity
    // only from main stations, which can be up to ~30 km away
    const history = await brightSkyGet<BrightSkyWeather>('/weather', {
      lat: String(lat),
      lon: String(lng),
      // One request covers all ranges
      date: new Date(nowMs - RAIN_LAG.to * DAY_MS).toISOString(),
      last_date: new Date(nowMs).toISOString(),
    });

    const hours = toMeasuredHours(history, nowMs);
    const values = (key: HourValue, range: DayRange) =>
      valuesInRange(hours, key, range);

    const weather: LocationWeather = {
      lat,
      lng,
      tempMean7d: mean(values('temperature', LAST_WEEK)),
      tempMin7d: min(values('temperature', LAST_WEEK)),
      humidityMean7d: mean(values('relative_humidity', LAST_WEEK)),
      precipLagged: sum(values('precipitation', RAIN_LAG)),
      fetchedAt: new Date(nowMs).toISOString(),
    };

    this.weatherCache.set(cacheKey, { data: weather, ts: Date.now() });
    return weather;
  }
}
