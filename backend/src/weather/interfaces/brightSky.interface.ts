export type ObservationType = 'forecast' | 'current' | 'synop' | 'historical';

export type HourValue = 'precipitation' | 'temperature' | 'relative_humidity';

// Only the fields of a Bright Sky source that we use
export interface BrightSkySource {
  id: number;
  observation_type: ObservationType;
}

export interface BrightSkyHour {
  timestamp: string;
  source_id: number;
  precipitation?: number | null;
  temperature?: number | null;
  relative_humidity?: number | null;
  // Set for fields that come from another source than `source_id`
  fallback_source_ids?: Partial<Record<HourValue, number>>;
}

export interface BrightSkyWeather {
  weather?: BrightSkyHour[];
  sources?: BrightSkySource[];
}
