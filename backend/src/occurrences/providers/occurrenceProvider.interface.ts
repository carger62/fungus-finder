import type { Occurrence, OccurrenceSource } from '@fungus-finder/shared';

/** Contract every external occurrence data source (iNaturalist, GBIF, …) implements. */
export interface OccurrenceProvider {
  /** Identifier used in the route, e.g. `inaturalist`. */
  readonly source: OccurrenceSource;
  findOccurrences(scientificName: string): Promise<Occurrence[]>;
}

export const OCCURRENCE_PROVIDERS = Symbol('OCCURRENCE_PROVIDERS');
