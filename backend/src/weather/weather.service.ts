import type { LocationWeather } from '@fungus-finder/shared/interfaces';
import { BadGatewayException, Injectable, Logger } from '@nestjs/common';

import type { CacheEntry } from '../common/interfaces/cacheEntry.interface';
import { runConcurrent } from '../common/utils/concurrency.utils';
import type {
  BrightSkyWeather,
  HourValue,
} from './interfaces/brightSky.interface';
import type { DayRange, MeasuredHour } from './interfaces/weather.interface';
import {
  BRIGHT_SKY_API,
  BRIGHT_SKY_CONCURRENCY,
  DAY_MS,
  LAST_WEEK,
  MIN_COVERAGE,
  RAIN_LAG,
  REQUEST_TIMEOUT_MS,
  WEATHER_CACHE_TTL,
} from './weather.constants';
import { WEATHER_STATIONS } from './weatherStations.data';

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
  private readonly logger = new Logger(WeatherService.name);
  private readonly weatherCache = new Map<
    number,
    CacheEntry<Promise<LocationWeather>>
  >();

  /** Weather of all stations; a failing station is left out */
  async findWeather(): Promise<LocationWeather[]> {
    const results = await runConcurrent(
      WEATHER_STATIONS,
      (station): Promise<PromiseSettledResult<LocationWeather>> =>
        this.findStationWeather(station.id).then(
          (value) => ({ status: 'fulfilled', value }),
          (reason: unknown) => ({ status: 'rejected', reason }),
        ),
      BRIGHT_SKY_CONCURRENCY,
    );

    const weather = results
      .filter(
        (r): r is PromiseFulfilledResult<LocationWeather> =>
          r.status === 'fulfilled',
      )
      .map((r) => r.value);

    const failedCount = results.length - weather.length;
    if (failedCount > 0) {
      this.logger.warn(
        `${failedCount}/${results.length} weather stations failed`,
      );
    }
    if (weather.length === 0) {
      throw new BadGatewayException('No weather data available');
    }

    return weather;
  }

  private findStationWeather(stationId: number): Promise<LocationWeather> {
    const hit = this.weatherCache.get(stationId);
    if (isCached(hit, WEATHER_CACHE_TTL)) {
      return hit.data;
    }

    // Cached while running, so overlapping findWeather calls share one fetch; failures aren't kept
    const data = this.fetchStationWeather(stationId);
    this.weatherCache.set(stationId, { data, ts: Date.now() });
    data.catch(() => this.weatherCache.delete(stationId));
    return data;
  }

  private async fetchStationWeather(
    stationId: number,
  ): Promise<LocationWeather> {
    const nowMs = Date.now();
    // Only this source, no fallback to nearby stations: a rain-only station
    // returns null for temperature and humidity
    const history = await brightSkyGet<BrightSkyWeather>('/weather', {
      source_id: String(stationId),
      date: new Date(nowMs - RAIN_LAG.to * DAY_MS).toISOString(),
      last_date: new Date(nowMs).toISOString(),
    });

    const hours = toMeasuredHours(history, nowMs);
    const values = (key: HourValue, range: DayRange) =>
      valuesInRange(hours, key, range);

    const weather: LocationWeather = {
      stationId,
      tempMean7d: mean(values('temperature', LAST_WEEK)),
      tempMin7d: min(values('temperature', LAST_WEEK)),
      humidityMean7d: mean(values('relative_humidity', LAST_WEEK)),
      precipLagged: sum(values('precipitation', RAIN_LAG)),
      fetchedAt: new Date(nowMs).toISOString(),
    };

    return weather;
  }
}
