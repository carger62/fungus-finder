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
      { id: 1, name: 'Berlin-Tegel', lat: 52.56, lng: 13.31 },
    ]);
  });

  it('skips forecast, outdated and non-main stations', async () => {
    vi.stubGlobal(
      'fetch',
      respondWith([
        source({ id: 1, observation_type: 'forecast' }),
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
        source({ id: 2, observation_type: 'current' }),
        source({ id: 3, observation_type: 'synop' }),
      ]),
    );

    const result = await new WeatherService().findStations();

    expect(result.map((s) => s.id)).toEqual([2]);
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
