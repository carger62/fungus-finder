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
  | 'weide'
  | 'obst';

export type WaterPreference = 'riparian' | 'upland';
export type Richness = 'high' | 'low';
export type Sensitivity = 'high' | 'moderate' | 'low';
/** How frost nights affect fruiting */
export type FrostResponse = 'harmed' | 'tolerant' | 'trigger';

export type Month = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;

/** shoulder = the first or last month of the season */
export type SeasonStatus = 'inSeason' | 'shoulder' | 'offSeason';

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
  preferredSoc?: Richness;
  orchardPreference: boolean;
  moistureSensitivity: Sensitivity;
  /** Default 'harmed' */
  frostResponse?: FrostResponse;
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

export interface LatLng {
  lat: number;
  lng: number;
}

/** Static site data of one grid cell, built by `backend/src/geodata/scripts` */
export interface CellGeodata {
  /** `${lat}_${lng}` with 3 decimals */
  id: string;
  lat: number;
  lng: number;
  /** Most important first, max 4; [] = no tree stands in the cell */
  treeSpecies: Tree[];
  /** null = only built-up or special biotopes in the cell */
  landType: LandType | null;
  /** pH (topsoil 0–5 cm); null = no soil data, e.g. water or sealed ground */
  phValue: number | null;
  /** g/kg */
  soc: number | null;
  /** km to the nearest lake or river; 0 = inside the cell; capped at 20 */
  waterDistKm: number;
  /** km to the nearest orchard meadow (Streuobst); 0 = inside the cell; capped at 20 */
  orchardDistKm: number;
}

export interface LocationWeather {
  /** Bright Sky source id of the station the values come from */
  stationId: number;
  /** °C, mean of the 7 days up to yesterday; null if too many hours have no value */
  tempMean7d: number | null;
  /** °C, lowest value of the 7 days up to yesterday; shows frost nights */
  tempMin7d: number | null;
  /** %, mean relative humidity of the 7 days up to yesterday */
  humidityMean7d: number | null;
  /** mm 5–15 days ago; mushrooms fruit about 1–2 weeks after rain */
  precipLagged: number | null;
  /** ISO timestamp */
  fetchedAt: string;
}

/** Find chance of one grid cell; the parts show why it scores the way it does */
export interface CellPrediction {
  /** 0–1, habitat × (1 + findBoost) × timing, capped at 1 */
  score: number;
  /** 0–1, static site suitability */
  habitat: number;
  /** 0–1, season and current weather */
  timing: number;
  /** 0–0.3, from confirmed finds nearby */
  findBoost: number;
}

/** Prediction of one mushroom for all grid cells */
export interface MushroomPrediction {
  scientificName: string;
  /** Keyed by cell id, the same id as CellGeodata.id */
  cells: Record<string, CellPrediction>;
  /** Prediction without season/weather */
  isInspectMode: boolean;
}
