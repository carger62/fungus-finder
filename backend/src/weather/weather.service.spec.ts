import { BadGatewayException } from '@nestjs/common';
import { WeatherService } from './weather.service';

const recent = () => new Date().toISOString();
const old = () => new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString();

const source = (overrides: Record<string, unknown> = {}) => ({
  id: 1,
  observation_type: 'synop',
  wmo_station_id: '10382',
  station_name: 'Berlin-Tegel',
  lat: 52.56,
  lon: 13.31,
  last_record: recent(),
  ...overrides,
});

// The real API is never called: `fetch` is faked, so we only test our own logic.
const respondWith = (sources: unknown[]) =>
  vi.fn().mockResolvedValue(new Response(JSON.stringify({ sources })));

describe('WeatherService', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('maps active main stations and renames lon to lng', async () => {
    vi.stubGlobal('fetch', respondWith([source()]));

    const result = await new WeatherService().findStations();

    expect(result).toEqual([
      {
        id: 1,
        wmoStationId: '10382',
        name: 'Berlin-Tegel',
        lat: 52.56,
        lng: 13.31,
      },
    ]);
  });

  it('skips non-SYNOP, outdated and non-main stations', async () => {
    vi.stubGlobal(
      'fetch',
      respondWith([
        source({ id: 1, observation_type: 'forecast' }),
        source({ id: 6, wmo_station_id: '10270', observation_type: 'current' }),
        source({ id: 2, wmo_station_id: '10383', last_record: old() }),
        source({ id: 3, wmo_station_id: '10384', last_record: null }),
        source({ id: 4, wmo_station_id: '123456' }),
        source({ id: 5, wmo_station_id: null }),
      ]),
    );

    const result = await new WeatherService().findStations();

    expect(result).toEqual([]);
  });

  it('keeps one entry per station, even after an invalid entry', async () => {
    vi.stubGlobal(
      'fetch',
      respondWith([
        source({ id: 1, observation_type: 'forecast' }),
        source({ id: 2, observation_type: 'synop', last_record: old() }),
        source({ id: 3, observation_type: 'synop' }),
        source({ id: 4, observation_type: 'synop' }),
      ]),
    );

    const result = await new WeatherService().findStations();

    expect(result.map((s) => s.id)).toEqual([3]);
  });

  it('uses the cache for repeated requests', async () => {
    const fetchMock = respondWith([source()]);
    vi.stubGlobal('fetch', fetchMock);
    const service = new WeatherService();

    await service.findStations();
    await service.findStations();

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('throws BadGateway when Bright Sky returns an error', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(new Response('', { status: 503 })),
    );

    await expect(new WeatherService().findStations()).rejects.toThrow(
      BadGatewayException,
    );
  });
});

describe('WeatherService.findWeather', () => {
  const NOW = new Date('2026-10-20T12:00:00Z').getTime();
  const HOUR_MS = 60 * 60 * 1000;
  const MEASURED = 1;
  const FORECAST = 2;

  const hour = (
    ageHours: number,
    precipitation: number | null,
    sourceId = MEASURED,
    extra: {
      temperature?: number | null;
      relative_humidity?: number | null;
      fallback_source_ids?: Record<string, number>;
    } = {},
  ) => ({
    timestamp: new Date(NOW - ageHours * HOUR_MS).toISOString(),
    source_id: sourceId,
    precipitation,
    ...extra,
  });

  // The 15 days that are requested, one record per hour (age 0 = now)
  const series = (
    precipitationAt: (ageHours: number) => number | null,
    sourceId = MEASURED,
  ) =>
    Array.from({ length: 15 * 24 }, (_, ageHours) =>
      hour(ageHours, precipitationAt(ageHours), sourceId),
    );

  // Routes the faked `fetch` by endpoint; a new Response per call, as a body can only be read once
  const stubBrightSky = (hours: unknown[], status = 200) => {
    const sources = [
      { id: MEASURED, observation_type: 'historical' },
      { id: FORECAST, observation_type: 'forecast' },
    ];
    const fetchMock = vi.fn((_url: string) =>
      Promise.resolve(
        new Response(JSON.stringify({ weather: hours, sources }), { status }),
      ),
    );
    vi.stubGlobal('fetch', fetchMock);
    return fetchMock;
  };

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(NOW);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('returns null for all values when there is no data', async () => {
    stubBrightSky([]);

    const result = await new WeatherService().findWeather(52.4, 13.06);

    expect(result).toEqual({
      lat: 52.4,
      lng: 13.06,
      tempMean7d: null,
      tempMin7d: null,
      humidityMean7d: null,
      precipLagged: null,
      fetchedAt: new Date(NOW).toISOString(),
    });
  });

  it('averages temperature and humidity of the last 7 days and finds the minimum', async () => {
    stubBrightSky([
      // Warm days, a frost night 3 days ago
      ...Array.from({ length: 15 * 24 }, (_, age) =>
        hour(age, 0, MEASURED, {
          temperature: age === 72 ? -2 : age < 7 * 24 ? 10 : 30,
          relative_humidity: age < 7 * 24 ? 80 : 20,
        }),
      ),
      hour(1, 0, FORECAST, { temperature: -20, relative_humidity: 0 }),
    ]);

    const result = await new WeatherService().findWeather(52.4, 13.06);

    expect(result.tempMin7d).toBe(-2);
    expect(result.tempMean7d).toBe(9.9); // (167 × 10 − 2) / 168
    expect(result.humidityMean7d).toBe(80);
  });

  it('returns null for temperature when more than 10% of the last 7 days are missing', async () => {
    stubBrightSky(
      Array.from({ length: 15 * 24 }, (_, age) =>
        hour(age, 0, MEASURED, { temperature: age < 24 ? 10 : null }),
      ),
    );

    const result = await new WeatherService().findWeather(52.4, 13.06);

    expect(result.tempMean7d).toBeNull();
    expect(result.tempMin7d).toBeNull();
  });

  it('sums the lagged rain, ignoring recent, forecast and future hours', async () => {
    const rain: Record<number, number> = { 1: 50, 130: 2.3, 240: 1.2 }; // 1 h ago is too recent
    stubBrightSky([
      ...series((age) => rain[age] ?? 0),
      hour(200, 99, FORECAST),
      hour(-2, 99), // in the future
    ]);

    const result = await new WeatherService().findWeather(52.4, 13.06);

    expect(result.precipLagged).toBe(3.5);
  });

  it('counts hours exactly 5 days old as lagged, 15 days old not', async () => {
    const rain: Record<number, number> = { 119: 10, 120: 1, 359: 2 };
    stubBrightSky([
      ...series((age) => rain[age] ?? 0),
      hour(360, 20), // exactly 15 days
    ]);

    const result = await new WeatherService().findWeather(52.4, 13.06);

    expect(result.precipLagged).toBe(3);
  });

  it('returns null when only forecast hours exist', async () => {
    stubBrightSky(series(() => 0, FORECAST));

    const result = await new WeatherService().findWeather(52.4, 13.06);

    expect(result.precipLagged).toBeNull();
  });

  it('returns null when more than 10% of the hours have no value', async () => {
    // Only the last 7 days have values, like a station that just came back online
    stubBrightSky(series((age) => (age < 7 * 24 ? 0.1 : null)));

    const result = await new WeatherService().findWeather(52.4, 13.06);

    expect(result.precipLagged).toBeNull();
  });

  it('still sums when a few hours have no value', async () => {
    // 20 of the 240 lagged hours are missing
    stubBrightSky(series((age) => (age >= 120 && age < 140 ? null : 0.1)));

    const result = await new WeatherService().findWeather(52.4, 13.06);

    expect(result.precipLagged).toBe(22); // (240 - 20) h × 0.1 mm
  });

  it('throws BadGateway when Bright Sky returns an error', async () => {
    stubBrightSky([], 503);

    await expect(new WeatherService().findWeather(52.4, 13.06)).rejects.toThrow(
      BadGatewayException,
    );
  });

  it('ignores values whose field comes from a forecast fallback', async () => {
    stubBrightSky(
      Array.from({ length: 15 * 24 }, (_, age) =>
        hour(age, 0.1, MEASURED, {
          temperature: 10,
          fallback_source_ids: { temperature: FORECAST },
        }),
      ),
    );

    const result = await new WeatherService().findWeather(52.4, 13.06);

    expect(result.tempMean7d).toBeNull();
    expect(result.precipLagged).toBe(24); // 240 h × 0.1 mm
  });

  it('shares the cache between points that round to the same coordinates', async () => {
    const fetchMock = stubBrightSky([]);
    const service = new WeatherService();

    await service.findWeather(52.401, 13.059);
    await service.findWeather(52.399, 13.061);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    await service.findWeather(52.5, 13.06);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('requests by rounded coordinates', async () => {
    const fetchMock = stubBrightSky([]);

    const result = await new WeatherService().findWeather(52.4012, 13.0598);

    const [url] = fetchMock.mock.calls[0];
    expect(url).toContain('lat=52.4&lon=13.06');
    expect(url).not.toContain('wmo_station_id');
    expect(result).toMatchObject({ lat: 52.4, lng: 13.06 });
  });
});
