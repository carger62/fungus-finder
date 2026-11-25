import { BadGatewayException } from '@nestjs/common';
import { GbifService } from './gbif.service';

// The real API is never called: `fetch` is faked, so we only test our own logic.
const json = (body: unknown) => new Response(JSON.stringify(body));

const speciesMatch = (overrides: Record<string, unknown> = {}) =>
  json({ usageKey: 1, matchType: 'EXACT', rank: 'SPECIES', ...overrides });

const page = (results: unknown[], endOfRecords = true) =>
  json({ results, endOfRecords });

const record = (lat: number | null, lng: number | null) => ({
  decimalLatitude: lat,
  decimalLongitude: lng,
  year: 2025,
  month: 9,
});

describe('GbifService', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('maps results and skips records without coordinates', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValueOnce(speciesMatch())
        .mockResolvedValueOnce(page([record(52.5, 13.4), record(null, 13.4)])),
    );

    const result = await new GbifService().findOccurrences('Boletus edulis');

    expect(result).toEqual([
      {
        source: 'gbif',
        scientificName: 'Boletus edulis',
        lat: 52.5,
        lng: 13.4,
        year: 2025,
        month: 9,
      },
    ]);
  });

  it('returns [] for a higher-rank match without searching occurrences', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        speciesMatch({ usageKey: 5, matchType: 'HIGHERRANK', rank: 'KINGDOM' }),
      );
    vi.stubGlobal('fetch', fetchMock);

    const result = await new GbifService().findOccurrences('Boletus foobar');

    expect(result).toEqual([]);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('searches by the accepted key for a synonym', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        speciesMatch({ usageKey: 2519516, acceptedUsageKey: 7832732 }),
      )
      .mockResolvedValueOnce(page([]));
    vi.stubGlobal('fetch', fetchMock);

    await new GbifService().findOccurrences('Xerocomus badius');

    expect(fetchMock.mock.calls[1][0]).toContain('taxonKey=7832732');
  });

  it('fetches the next page while the current one is full', async () => {
    // Unique coordinates, so deduplication doesn't shrink the result
    const fullPage = Array.from({ length: 300 }, (_, i) =>
      record(52.5, 13 + i / 1000),
    );
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(speciesMatch())
      .mockResolvedValueOnce(page(fullPage, false))
      .mockResolvedValueOnce(page([record(52.6, 13.5)]));
    vi.stubGlobal('fetch', fetchMock);

    const result = await new GbifService().findOccurrences('Boletus edulis');

    expect(result).toHaveLength(301);
    expect(fetchMock.mock.calls[2][0]).toContain('offset=300');
  });

  it('uses the cache for repeated requests', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(speciesMatch())
      .mockResolvedValueOnce(page([]));
    vi.stubGlobal('fetch', fetchMock);
    const service = new GbifService();

    await service.findOccurrences('Boletus edulis');
    await service.findOccurrences('Boletus edulis');

    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('shares one fetch for parallel requests', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(speciesMatch())
      .mockResolvedValueOnce(page([]));
    vi.stubGlobal('fetch', fetchMock);
    const service = new GbifService();

    const [first, second] = await Promise.all([
      service.findOccurrences('Boletus edulis'),
      service.findOccurrences('Boletus edulis'),
    ]);

    // One species match + one page, not twice
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(second).toBe(first);
  });

  it('throws BadGateway when GBIF returns an error', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(new Response('', { status: 503 })),
    );

    await expect(
      new GbifService().findOccurrences('Boletus edulis'),
    ).rejects.toThrow(BadGatewayException);
  });
});
