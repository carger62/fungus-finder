import type { Occurrence } from '@fungus-finder/shared';
import { BadGatewayException, Injectable, Logger } from '@nestjs/common';
import { dedupeByCoordinates } from './dedupeOccurrences.utils';
import type { OccurrenceProvider } from './occurrenceProvider.interface';

const GBIF_API = 'https://api.gbif.org/v1';

// Brandenburg bounding polygon (WGS84)
const BRAND_WKT =
  'POLYGON((11.25 51.35,14.80 51.35,14.80 53.60,11.25 53.60,11.25 51.35))';
const CACHE_TTL = 24 * 60 * 60 * 1000;
const PAGE_SIZE = 300; // GBIF maximum
const MAX_PAGES = 20; // safety cap: 6,000 records
const INATURALIST_DATASET_KEY = '50c9509d-22c7-4a22-a47d-8c48425ef4a7';

@Injectable()
export class GbifService implements OccurrenceProvider {
  readonly source = 'gbif';

  private readonly logger = new Logger(GbifService.name);
  private readonly cache = new Map<
    string,
    { data: Occurrence[]; ts: number }
  >();

  private async getTaxonKey(scientificName: string): Promise<number | null> {
    const res = await fetch(
      `${GBIF_API}/species/match?name=${encodeURIComponent(scientificName)}`,
      { signal: AbortSignal.timeout(10_000) },
    );

    if (!res.ok) {
      throw new BadGatewayException(`Gbif responded ${res.status}`);
    }

    const data = (await res.json()) as {
      usageKey?: number;
      acceptedUsageKey?: number;
      matchType?: string;
      rank?: string;
    };

    // GBIF falls back to a genus or kingdom (HIGHERRANK) for unknown names,
    // which would load every record of that group. Only accept species matches.
    const matched = data.matchType === 'EXACT' || data.matchType === 'FUZZY';
    if (!matched || data.rank !== 'SPECIES') {
      return null;
    }

    // For a synonym, search by the accepted name so all its records are found.
    return data.acceptedUsageKey ?? data.usageKey ?? null;
  }

  async findOccurrences(scientificName: string): Promise<Occurrence[]> {
    const hit = this.cache.get(scientificName);
    if (hit && Date.now() - hit.ts < CACHE_TTL) {
      return hit.data;
    }

    const taxonKey = await this.getTaxonKey(scientificName);
    if (!taxonKey) {
      return [];
    }

    const baseUrl =
      `${GBIF_API}/occurrence/search` +
      `?taxonKey=${taxonKey}` +
      `&geometry=${encodeURIComponent(BRAND_WKT)}` +
      `&hasCoordinate=true&occurrenceStatus=PRESENT&hasGeospatialIssue=false` +
      `&limit=${PAGE_SIZE}` +
      `&coordinateUncertaintyInMeters=0,1000` + // only fairly precise points
      `&distanceFromCentroidInMeters=2000,*`; // skip county/country centroids

    // Fetch page by page until we have all results
    const results: Record<string, unknown>[] = [];
    for (let page = 0; page < MAX_PAGES; page++) {
      const res = await fetch(`${baseUrl}&offset=${page * PAGE_SIZE}`, {
        signal: AbortSignal.timeout(15_000),
      });

      if (!res.ok) {
        throw new BadGatewayException(`Gbif responded ${res.status}`);
      }

      const data = (await res.json()) as {
        results?: Record<string, unknown>[];
        endOfRecords?: boolean;
      };
      const pageResults = data.results ?? [];
      results.push(...pageResults);

      if (data.endOfRecords || pageResults.length < PAGE_SIZE) {
        break;
      }
    }

    const occurrences: Occurrence[] = dedupeByCoordinates(
      results
        .filter((r) => r.datasetKey !== INATURALIST_DATASET_KEY)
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

    this.cache.set(scientificName, { data: occurrences, ts: Date.now() });

    this.logger.log(
      `${occurrences.length} occurrences cached for ${scientificName}`,
    );
    return occurrences;
  }
}
