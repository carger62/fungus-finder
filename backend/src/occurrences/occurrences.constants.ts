// Injection token for the array of all occurrence providers
export const OCCURRENCE_PROVIDERS = Symbol('OCCURRENCE_PROVIDERS');
export const OCCURRENCE_CACHE_TTL = 24 * 60 * 60 * 1000;
export const REQUEST_TIMEOUT_MS = 15_000;

export const GBIF_API = 'https://api.gbif.org/v1';
export const GBIF_MATCH_TIMEOUT_MS = 10_000;
// Brandenburg bounding polygon (WGS84)
export const GBIF_BRANDENBURG_WKT =
  'POLYGON((11.25 51.35,14.80 51.35,14.80 53.60,11.25 53.60,11.25 51.35))';
export const GBIF_PAGE_SIZE = 300; // GBIF maximum
export const GBIF_MAX_PAGES = 20; // safety cap: 6,000 records
// iNaturalist records are also in GBIF; skipped there, as iNaturalist is queried directly
export const GBIF_INATURALIST_DATASET_KEY =
  '50c9509d-22c7-4a22-a47d-8c48425ef4a7';

export const INATURALIST_API = 'https://api.inaturalist.org/v1';
// Brandenburg bounding box
export const INATURALIST_BOUNDS = {
  swlat: 51.35,
  swlng: 11.25,
  nelat: 53.6,
  nelng: 14.8,
};
export const INATURALIST_PER_PAGE = 200; // iNaturalist maximum
// iNaturalist only serves the first 10,000 results via `page`
export const INATURALIST_MAX_PAGES = 50;
// iNaturalist asks for max ~1 request per second
export const INATURALIST_PAGE_DELAY_MS = 1000;
