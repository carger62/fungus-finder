import type { Occurrence } from '@fungus-finder/shared';
import { BadGatewayException, Injectable, Logger } from '@nestjs/common';
import { dedupeByCoordinates } from './dedupeOccurrences.utils';
import type { OccurrenceProvider } from './occurrenceProvider.interface';

const INATURALIST_API = 'https://api.inaturalist.org/v1';
// Brandenburg bounding box
const BOUNDS = { swlat: 51.35, swlng: 11.25, nelat: 53.6, nelng: 14.8 };
const CACHE_TTL = 24 * 60 * 60 * 1000;
const PER_PAGE = 200; // iNaturalist maximum
const MAX_PAGES = 50; // iNaturalist only serves the first 10,000 results via `page`
const PAGE_DELAY_MS = 1000; // iNaturalist asks for max ~1 request per second

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

@Injectable()
export class INaturalistService implements OccurrenceProvider {
  readonly source = 'inaturalist';
  private readonly logger = new Logger(INaturalistService.name);
  private readonly cache = new Map<
    string,
    { data: Occurrence[]; ts: number }
  >();

  async findOccurrences(scientificName: string): Promise<Occurrence[]> {
    const hit = this.cache.get(scientificName);
    if (hit && Date.now() - hit.ts < CACHE_TTL) {
      return hit.data;
    }

    const params = new URLSearchParams({
      taxon_name: scientificName,
      swlat: String(BOUNDS.swlat),
      swlng: String(BOUNDS.swlng),
      nelat: String(BOUNDS.nelat),
      nelng: String(BOUNDS.nelng),
      quality_grade: 'research',
      per_page: String(PER_PAGE),
      order: 'desc',
      order_by: 'observed_on',
      geo: 'true',
      geoprivacy: 'open',
    });

    // Fetch page by page until we have all results
    const results: Record<string, unknown>[] = [];
    for (let page = 1; page <= MAX_PAGES; page++) {
      if (page > 1) {
        await sleep(PAGE_DELAY_MS);
      }
      params.set('page', String(page));

      const res = await fetch(`${INATURALIST_API}/observations?${params}`, {
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(15_000),
      });

      if (!res.ok) {
        throw new BadGatewayException(`iNaturalist responded ${res.status}`);
      }

      const data = (await res.json()) as {
        total_results?: number;
        results?: Record<string, unknown>[];
      };
      const pageResults = data.results ?? [];
      results.push(...pageResults);

      const total = data.total_results ?? 0;
      if (pageResults.length < PER_PAGE || results.length >= total) {
        break;
      }
    }

    // Results are sorted newest first, so the newest find per spot is kept
    const occurrences: Occurrence[] = dedupeByCoordinates(
      results
        // Prevents crash if API sends null for location
        .filter((r) => typeof r.location === 'string')
        .map((r) => {
          const [lat, lng] = (r.location as string).split(',').map(Number);
          const date = r.observed_on as string | null;
          const year = date ? Number(date.slice(0, 4)) : undefined;
          const month = date ? Number(date.slice(5, 7)) : undefined;

          return { source: this.source, scientificName, lat, lng, year, month };
        }),
    );

    this.cache.set(scientificName, { data: occurrences, ts: Date.now() });
    this.logger.log(
      `${occurrences.length} occurrences cached for ${scientificName}`,
    );
    return occurrences;
  }
}
