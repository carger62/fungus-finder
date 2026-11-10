// Only the fields of the iNaturalist response that we use
export interface INaturalistObservationPage {
  total_results?: number;
  results?: Record<string, unknown>[];
}
