import { BadGatewayException } from '@nestjs/common';
import { WeatherService } from './weather.service';

// One station by default, so each test checks the calculation of a single series
const { stations } = vi.hoisted(() => ({
  stations: [{ id: 7188, name: 'Potsdam', lat: 52.38, lng: 13.06 }],
}));
vi.mock('./weatherStations.data', () => ({ WEATHER_STATIONS: stations }));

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
    stations.splice(1);
  });

  it('returns null for all values when there is no data', async () => {
    stubBrightSky([]);

    const result = (await new WeatherService().findWeather())[0];

    expect(result).toEqual({
      stationId: 7188,
      tempMean7d: null,
      tempMin7d: null,
      humidityMean7d: null,
      precipLagged: null,
      fetchedAt: new Date(NOW).toISOString(),
    });
  });

  it('averages temperature and humidity of the 7 days up to yesterday and finds the minimum', async () => {
    const inWindow = (age: number) => age >= 24 && age < 8 * 24;
    stubBrightSky([
      // Warm days, a frost night 3 days ago, an ignored cold spell today
      ...Array.from({ length: 15 * 24 }, (_, age) =>
        hour(age, 0, MEASURED, {
          temperature:
            age === 72 ? -2 : age < 24 ? -10 : inWindow(age) ? 10 : 30,
          relative_humidity: inWindow(age) ? 80 : 20,
        }),
      ),
      hour(30, 0, FORECAST, { temperature: -20, relative_humidity: 0 }),
    ]);

    const result = (await new WeatherService().findWeather())[0];

    expect(result.tempMin7d).toBe(-2);
    expect(result.tempMean7d).toBe(9.9); // (167 × 10 − 2) / 168
    expect(result.humidityMean7d).toBe(80);
  });

  it('still has temperature when the station has not delivered today yet', async () => {
    // Historical data ends at yesterday 23:00
    stubBrightSky(
      Array.from({ length: 15 * 24 }, (_, age) =>
        hour(age, 0, MEASURED, { temperature: age < 24 ? null : 10 }),
      ),
    );

    const result = (await new WeatherService().findWeather())[0];

    expect(result.tempMean7d).toBe(10);
  });

  it('returns null for temperature when more than 10% of the 7 days are missing', async () => {
    stubBrightSky(
      Array.from({ length: 15 * 24 }, (_, age) =>
        hour(age, 0, MEASURED, { temperature: age < 48 ? 10 : null }),
      ),
    );

    const result = (await new WeatherService().findWeather())[0];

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

    const result = (await new WeatherService().findWeather())[0];

    expect(result.precipLagged).toBe(3.5);
  });

  it('counts hours exactly 5 days old as lagged, 15 days old not', async () => {
    const rain: Record<number, number> = { 119: 10, 120: 1, 359: 2 };
    stubBrightSky([
      ...series((age) => rain[age] ?? 0),
      hour(360, 20), // exactly 15 days
    ]);

    const result = (await new WeatherService().findWeather())[0];

    expect(result.precipLagged).toBe(3);
  });

  it('returns null when only forecast hours exist', async () => {
    stubBrightSky(series(() => 0, FORECAST));

    const result = (await new WeatherService().findWeather())[0];

    expect(result.precipLagged).toBeNull();
  });

  it('returns null when more than 10% of the hours have no value', async () => {
    // Only the last 7 days have values, like a station that just came back online
    stubBrightSky(series((age) => (age < 7 * 24 ? 0.1 : null)));

    const result = (await new WeatherService().findWeather())[0];

    expect(result.precipLagged).toBeNull();
  });

  it('still sums when a few hours have no value', async () => {
    // 20 of the 240 lagged hours are missing
    stubBrightSky(series((age) => (age >= 120 && age < 140 ? null : 0.1)));

    const result = (await new WeatherService().findWeather())[0];

    expect(result.precipLagged).toBe(22); // (240 - 20) h × 0.1 mm
  });

  it('throws BadGateway when every station fails', async () => {
    stubBrightSky([], 503);

    await expect(new WeatherService().findWeather()).rejects.toThrow(
      BadGatewayException,
    );
  });

  it('leaves out a failing station and keeps the others', async () => {
    stations.push({ id: 403, name: 'Berlin-Dahlem', lat: 52.45, lng: 13.3 });
    vi.stubGlobal(
      'fetch',
      vi.fn((url: string) =>
        Promise.resolve(
          url.includes('source_id=403')
            ? new Response('', { status: 503 })
            : new Response(JSON.stringify({ weather: [], sources: [] })),
        ),
      ),
    );

    const result = await new WeatherService().findWeather();

    expect(result.map((w) => w.stationId)).toEqual([7188]);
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

    const result = (await new WeatherService().findWeather())[0];

    expect(result.tempMean7d).toBeNull();
    expect(result.precipLagged).toBe(24); // 240 h × 0.1 mm
  });

  it('caches each station', async () => {
    const fetchMock = stubBrightSky([]);
    const service = new WeatherService();

    await service.findWeather();
    await service.findWeather();

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('shares one fetch per station for overlapping calls', async () => {
    const fetchMock = stubBrightSky([]);
    const service = new WeatherService();

    await Promise.all([service.findWeather(), service.findWeather()]);

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('requests each station by its source id', async () => {
    const fetchMock = stubBrightSky([]);

    await new WeatherService().findWeather();

    const [url] = fetchMock.mock.calls[0];
    expect(url).toContain('/weather?source_id=7188&');
    expect(url).not.toContain('lat=');
  });
});
