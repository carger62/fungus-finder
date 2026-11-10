export type WaterPreference = 'riparian' | 'upland';
export type Richness = 'high' | 'low';
export type Sensitivity = 'high' | 'moderate' | 'low';
export type LandType = 'forest' | 'wetland' | 'field' | 'mixed';
export type Tree =
  | 'kiefer'
  | 'fichte'
  | 'eiche'
  | 'birke'
  | 'buche'
  | 'erle'
  | 'esche'
  | 'ulme'
  | 'pappel'
  | 'lärche'
  | 'ahorn'
  | 'hainbuche'
  | 'weide'
  | 'linde'
  | 'tanne'
  | 'apfel'
  | 'birne'
  | 'holunder';

export type Month = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;

export interface Temp {
  min: number;
  max: number;
  optimal: number;
}

export interface Mushroom {
  id: string;
  name: string;
  scientificName: string;
  description: string;
  icon: string;
  color: string;
  phRange: Temp;
  tempRange: Temp;
  preferredTrees: Tree[];
  preferredLandTypes: LandType[];
  season: Month[];
  phWeight: number;
  treeWeight: number;
  landWeight: number;
  waterPreference?: WaterPreference;
  preferredCec?: Richness;
  preferredSoc?: Richness;
  orchardPreference: boolean;
  moistureSensitivity: Sensitivity;
  primaryTrees: Tree[]; // subset of preferredTrees that count double in tree-score
}

export type OccurrenceSource = 'inaturalist' | 'gbif';

export interface Occurrence {
  scientificName: string;
  source: OccurrenceSource;
  lat: number;
  lng: number;
  year?: number;
  month?: number;
}

export interface WeatherStation {
  id: number;
  wmoStationId: string;
  name: string;
  lat: number;
  lng: number;
}

export interface LocationWeather {
  /** Rounded to 2 decimals, as used for the query */
  lat: number;
  lng: number;
  /** °C, mean of the last 7 days; null if too many hours have no value */
  tempMean7d: number | null;
  /** °C, lowest value of the last 7 days; shows frost nights */
  tempMin7d: number | null;
  /** %, mean relative humidity of the last 7 days */
  humidityMean7d: number | null;
  /** mm 5–15 days ago; mushrooms fruit about 1–2 weeks after rain */
  precipLagged: number | null;
  /** ISO timestamp */
  fetchedAt: string;
}
