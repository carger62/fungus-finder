// Only the fields of the GBIF responses that we use

export interface GbifSpeciesMatch {
  usageKey?: number;
  acceptedUsageKey?: number;
  matchType?: string;
  rank?: string;
}

export interface GbifOccurrencePage {
  results?: Record<string, unknown>[];
  endOfRecords?: boolean;
}
