import type { Occurrence } from '@fungus-finder/shared/interfaces';
import { BadGatewayException, Injectable, Logger } from '@nestjs/common';
import type { CacheEntry } from '../../common/interfaces/cacheEntry.interface';
import type { INaturalistObservationPage } from '../interfaces/inaturalist.interface';
import type { OccurrenceProvider } from '../interfaces/occurrenceProvider.interface';
import {
  INATURALIST_API,
  INATURALIST_BOUNDS,
  INATURALIST_MAX_PAGES,
  INATURALIST_PAGE_DELAY_MS,
  INATURALIST_PER_PAGE,
  OCCURRENCE_CACHE_TTL,
  REQUEST_TIMEOUT_MS,
} from '../occurrences.constants';
import { dedupeByCoordinates } from './dedupeOccurrences.utils';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

@Injectable()
export class INaturalistService implements OccurrenceProvider {
  readonly source = 'inaturalist';
  private readonly logger = new Logger(INaturalistService.name);
  private readonly cache = new Map<string, CacheEntry<Promise<Occurrence[]>>>();

  findOccurrences(scientificName: string): Promise<Occurrence[]> {
    const hit = this.cache.get(scientificName);
    if (hit && Date.now() - hit.ts < OCCURRENCE_CACHE_TTL) {
      return hit.data;
    }

    // Cached while running, so parallel requests share one fetch; failures aren't kept
    const data = this.fetchOccurrences(scientificName);
    this.cache.set(scientificName, { data, ts: Date.now() });
    data.catch(() => this.cache.delete(scientificName));
    return data;
  }

  private async fetchOccurrences(
    scientificName: string,
  ): Promise<Occurrence[]> {
    const params = new URLSearchParams({
      taxon_name: scientificName,
      swlat: String(INATURALIST_BOUNDS.swlat),
      swlng: String(INATURALIST_BOUNDS.swlng),
      nelat: String(INATURALIST_BOUNDS.nelat),
      nelng: String(INATURALIST_BOUNDS.nelng),
      quality_grade: 'research',
      per_page: String(INATURALIST_PER_PAGE),
      order: 'desc',
      order_by: 'observed_on',
      geo: 'true',
      geoprivacy: 'open',
    });

    // Fetch page by page until we have all results
    const results: Record<string, unknown>[] = [];
    for (let page = 1; page <= INATURALIST_MAX_PAGES; page++) {
      if (page > 1) {
        await sleep(INATURALIST_PAGE_DELAY_MS);
      }
      params.set('page', String(page));

      const res = await fetch(`${INATURALIST_API}/observations?${params}`, {
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });

      if (!res.ok) {
        throw new BadGatewayException(`iNaturalist responded ${res.status}`);
      }

      const data = (await res.json()) as INaturalistObservationPage;
      const pageResults = data.results ?? [];
      results.push(...pageResults);

      const total = data.total_results ?? 0;
      if (
        pageResults.length < INATURALIST_PER_PAGE ||
        results.length >= total
      ) {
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

    this.logger.log(
      `${occurrences.length} occurrences cached for ${scientificName}`,
    );
    return occurrences;
  }
}
