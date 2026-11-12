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
  | 'weide'
  | 'obst';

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

/** Static site data of one grid cell, built by `backend/scripts/geodata` */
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

export interface LatLng {
  lat: number;
  lng: number;
}

// Geodata grid: cell centres lie at GRID_FIRST_CELL_CENTER + n * cell size.
// Changing these values requires `bun run download:geodata`, otherwise ids no longer match geodata.json.

// Centre (not corner) of the south-west cell of the Brandenburg bounding box
export const GRID_FIRST_CELL_CENTER: LatLng = { lat: 51.35, lng: 11.25 };
// In degrees; 0.025° lat × 0.035° lng ≈ 2.8 km × 2.4 km (h × w), roughly square at 52° N
export const GRID_CELL_HEIGHT = 0.025;
export const GRID_CELL_WIDTH = 0.035;

// Single definition of CellGeodata.id ("52.400_13.070"); the backend writes it, the frontend looks it up.
// toFixed(3) also strips float noise such as 52.400000000000006.
export const cellId = ({ lat, lng }: LatLng): string =>
  `${lat.toFixed(3)}_${lng.toFixed(3)}`;
