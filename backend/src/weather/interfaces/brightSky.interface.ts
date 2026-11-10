export type ObservationType = 'forecast' | 'current' | 'synop' | 'historical';

export type HourValue = 'precipitation' | 'temperature' | 'relative_humidity';

// Only the fields of a Bright Sky `/sources` entry that we use
export interface BrightSkySource {
  id: number;
  observation_type: ObservationType;
  wmo_station_id: string | null;
  station_name: string;
  lat: number;
  lon: number;
  last_record: string | null;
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
  sources?: Pick<BrightSkySource, 'id' | 'observation_type'>[];
}
