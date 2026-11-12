import type {
  Occurrence,
  OccurrenceSource,
} from '@fungus-finder/shared/interfaces';

/** Contract every external occurrence data source (iNaturalist, GBIF, …) implements. */
export interface OccurrenceProvider {
  /** Identifier used in the route, e.g. `inaturalist`. */
  readonly source: OccurrenceSource;
  findOccurrences(scientificName: string): Promise<Occurrence[]>;
}
