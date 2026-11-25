import { BadGatewayException } from '@nestjs/common';
import { INaturalistService } from './inaturalist.service';

// The real API is never called: `fetch` is faked, so we only test our own logic.
const respondWith = (results: unknown[]) =>
  vi
    .fn()
    .mockResolvedValue(
      new Response(JSON.stringify({ results, total_results: results.length })),
    );

describe('INaturalistService', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('maps observations and skips those without a location', async () => {
    vi.stubGlobal(
      'fetch',
      respondWith([
        { location: '52.5,13.4', observed_on: '2025-09-14' },
        { location: null, observed_on: '2025-09-14' },
      ]),
    );

    const result = await new INaturalistService().findOccurrences(
      'Boletus edulis',
    );

    expect(result).toEqual([
      {
        source: 'inaturalist',
        scientificName: 'Boletus edulis',
        lat: 52.5,
        lng: 13.4,
        year: 2025,
        month: 9,
      },
    ]);
  });

  it('uses the cache for repeated requests', async () => {
    const fetchMock = respondWith([]);
    vi.stubGlobal('fetch', fetchMock);
    const service = new INaturalistService();

    await service.findOccurrences('Boletus edulis');
    await service.findOccurrences('Boletus edulis');

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('shares one fetch for parallel requests', async () => {
    const fetchMock = respondWith([]);
    vi.stubGlobal('fetch', fetchMock);
    const service = new INaturalistService();

    const [first, second] = await Promise.all([
      service.findOccurrences('Boletus edulis'),
      service.findOccurrences('Boletus edulis'),
    ]);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(second).toBe(first);
  });

  it('fetches again after a failed request', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response('', { status: 503 }))
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ results: [], total_results: 0 })),
      );
    vi.stubGlobal('fetch', fetchMock);
    const service = new INaturalistService();

    await expect(service.findOccurrences('Boletus edulis')).rejects.toThrow(
      BadGatewayException,
    );
    await expect(service.findOccurrences('Boletus edulis')).resolves.toEqual(
      [],
    );
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('throws BadGateway when iNaturalist returns an error', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(new Response('', { status: 503 })),
    );

    await expect(
      new INaturalistService().findOccurrences('Boletus edulis'),
    ).rejects.toThrow(BadGatewayException);
  });
});
