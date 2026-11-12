import type { LandType, Tree } from '@fungus-finder/shared/interfaces';
import { GRID_FIRST_CELL_CENTER } from '@fungus-finder/shared/constants';
import type { BoundingBox, SoilProperty } from './interfaces/geodata.interface';

// Biotoptypen- und Landnutzungskartierung (CIR), © Landesamt für Umwelt Brandenburg, dl-de/by-2.0
export const CIR_WFS_URL =
  'https://inspire.brandenburg.de/services/btlncir_wfs';
export const CIR_FEATURE_TYPE = 'app:btlncir_fl';
export const WGS84_CRS = 'urn:ogc:def:crs:EPSG::4326';
// Dense urban cells have up to ~1,200 polygons
export const MAX_FEATURES = 2000;

export const SOILGRIDS_WCS_URL = 'https://maps.isric.org/mapserv';
export const SOILGRIDS_LAYERS: Record<SoilProperty, string> = {
  phValue: 'phh2o',
  soc: 'soc',
};
export const SOILGRIDS_DEPTH = '0-5cm_mean';
// Rasters are int16 with pH*10, mmol(c)/kg and dg/kg; 0 marks missing data
export const SOIL_NODATA = 0;
export const SOIL_FACTOR = 0.1;

export const BRANDENBURG_BBOX: BoundingBox = {
  minLat: GRID_FIRST_CELL_CENTER.lat,
  minLng: GRID_FIRST_CELL_CENTER.lng,
  maxLat: 53.6,
  maxLng: 14.8,
};

export const CONCURRENCY = 5;
export const REQUEST_TIMEOUT_MS = 60_000;
export const RETRIES = 3;
export const RETRY_DELAY_MS = 2000;

export const MAX_DIST_KM = 20;
// Ditches and ponds are everywhere; only lakes and rivers count as "water"
export const WATER_MIN_AREA_M2 = 10_000;
export const MAX_TREES = 4;
// Below this share of the cell area the land use is too mixed to name one type
export const MIN_MAJORITY_SHARE = 0.5;

// First two digits of a biotope code = main group of the Brandenburg Biotopschlüssel.
// 11 (Sonderbiotope) and 12 (bebaute Gebiete) say nothing about mushrooms and are ignored.
export const BIOTOPE_GROUP_LAND_TYPE: Record<string, LandType> = {
  '01': 'wetland', // Fließgewässer
  '02': 'wetland', // Standgewässer
  '03': 'mixed', // Rohboden, Ruderalfluren
  '04': 'wetland', // Moore und Sümpfe
  '05': 'field', // Gras- und Staudenfluren
  '06': 'mixed', // Zwergstrauchheiden
  '07': 'mixed', // Gebüsche, Feldgehölze, Alleen
  '08': 'forest', // Wälder und Forsten
  '09': 'field', // Äcker
  '10': 'mixed', // Grün- und Freiflächen
};
// Groups whose texts name tree species; pasture texts ("Frischweiden") are in 05 and never reach the tree patterns
export const TREE_GROUPS = ['04', '07', '08'];
export const WATER_GROUPS = ['01', '02'];
export const ORCHARD_CODE_PREFIX = '0717';

// Texts are structured: "Kiefernbestand, Mischbaumart Fichte; Nebenbaumart Lärche"
export const ROLE_WEIGHTS = { main: 3, mixed: 2, secondary: 1 };

// Phrases that name trees which aren't there
export const TEXT_NOISE = [
  /\(in[ck]l\.?\s*roteiche\)/g,
  /ohne mischbaumart/g,
  /\p{L}*baumart ni\.? erkannt/gu,
];

// Lowercase texts. `(?<!\p{L})` keeps "Teiche" and "Uferbereiche" from matching "eiche".
// Douglasie and Robinie are common in Brandenburg but no mushroom here partners with them.
export const TREE_PATTERNS: Record<Tree, RegExp> = {
  kiefer: /(?<!\p{L})(?:wald|schwarz)?kiefer/u,
  fichte: /(?<!\p{L})fichte/u,
  lärche: /(?<!\p{L})(?:japan)?lärche/u,
  eiche: /(?<!\p{L})(?:stiel|trauben)?eiche/u,
  buche: /(?<!\p{L})(?:rot)?buche/u,
  birke: /(?<!\p{L})(?:moor|hänge|sand)?birke/u,
  erle: /(?<!\p{L})(?:schwarz|grau)?erle/u,
  esche: /(?<!\p{L})esche/u,
  ulme: /(?<!\p{L})(?:flatter|feld|berg)?ulme/u,
  pappel: /(?<!\p{L})(?:hybrid|zitter|schwarz|silber)?pappel/u,
  ahorn: /(?<!\p{L})(?:berg|spitz|feld)?ahorn/u,
  weide: /(?<!\p{L})(?:silber|bruch|korb|sal)?weide/u,
  obst: /obst/u,
};
