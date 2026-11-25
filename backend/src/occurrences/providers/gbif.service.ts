import type { Occurrence } from '@fungus-finder/shared/interfaces';
import { BadGatewayException, Injectable, Logger } from '@nestjs/common';
import { dedupeByCoordinates } from './dedupeOccurrences.utils';
import type { CacheEntry } from '../../common/interfaces/cacheEntry.interface';
import type {
  GbifOccurrencePage,
  GbifSpeciesMatch,
} from '../interfaces/gbif.interface';
import type { OccurrenceProvider } from '../interfaces/occurrenceProvider.interface';
import {
  GBIF_API,
  GBIF_BRANDENBURG_WKT,
  GBIF_INATURALIST_DATASET_KEY,
  GBIF_MATCH_TIMEOUT_MS,
  GBIF_MAX_PAGES,
  GBIF_PAGE_SIZE,
  OCCURRENCE_CACHE_TTL,
  REQUEST_TIMEOUT_MS,
} from '../occurrences.constants';

@Injectable()
export class GbifService implements OccurrenceProvider {
  readonly source = 'gbif';

  private readonly logger = new Logger(GbifService.name);
  private readonly cache = new Map<string, CacheEntry<Promise<Occurrence[]>>>();

  private async getTaxonKey(scientificName: string): Promise<number | null> {
    const res = await fetch(
      `${GBIF_API}/species/match?name=${encodeURIComponent(scientificName)}`,
      { signal: AbortSignal.timeout(GBIF_MATCH_TIMEOUT_MS) },
    );

    if (!res.ok) {
      throw new BadGatewayException(`Gbif responded ${res.status}`);
    }

    const data = (await res.json()) as GbifSpeciesMatch;

    // GBIF falls back to a genus or kingdom (HIGHERRANK) for unknown names,
    // which would load every record of that group. Only accept species matches.
    const matched = data.matchType === 'EXACT' || data.matchType === 'FUZZY';
    if (!matched || data.rank !== 'SPECIES') {
      return null;
    }

    // For a synonym, search by the accepted name so all its records are found.
    return data.acceptedUsageKey ?? data.usageKey ?? null;
  }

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
    const taxonKey = await this.getTaxonKey(scientificName);
    if (!taxonKey) {
      return [];
    }

    const baseUrl =
      `${GBIF_API}/occurrence/search` +
      `?taxonKey=${taxonKey}` +
      `&geometry=${encodeURIComponent(GBIF_BRANDENBURG_WKT)}` +
      `&hasCoordinate=true&occurrenceStatus=PRESENT&hasGeospatialIssue=false` +
      `&limit=${GBIF_PAGE_SIZE}` +
      `&coordinateUncertaintyInMeters=0,1000` + // only fairly precise points
      `&distanceFromCentroidInMeters=2000,*`; // skip county/country centroids

    // Fetch page by page until we have all results
    const results: Record<string, unknown>[] = [];
    for (let page = 0; page < GBIF_MAX_PAGES; page++) {
      const res = await fetch(`${baseUrl}&offset=${page * GBIF_PAGE_SIZE}`, {
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });

      if (!res.ok) {
        throw new BadGatewayException(`Gbif responded ${res.status}`);
      }

      const data = (await res.json()) as GbifOccurrencePage;
      const pageResults = data.results ?? [];
      results.push(...pageResults);

      if (data.endOfRecords || pageResults.length < GBIF_PAGE_SIZE) {
        break;
      }
    }

    const occurrences: Occurrence[] = dedupeByCoordinates(
      results
        .filter((r) => r.datasetKey !== GBIF_INATURALIST_DATASET_KEY)
        .filter(
          (r) => r.decimalLatitude !== null && r.decimalLongitude !== null,
        )
        .map((r) => ({
          source: this.source,
          scientificName,
          lat: r.decimalLatitude as number,
          lng: r.decimalLongitude as number,
          year: (r.year as number) ?? undefined,
          month: (r.month as number) ?? undefined,
        })),
    );

    this.logger.log(
      `${occurrences.length} occurrences cached for ${scientificName}`,
    );
    return occurrences;
  }
}
