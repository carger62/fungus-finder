import type {
  FrostResponse,
  SeasonStatus,
  Sensitivity,
} from '@fungus-finder/shared/interfaces';
import { WEATHER_CACHE_TTL } from '../weather/weather.constants';

// Predictions contain the weather, so they must not outlive it
export const PREDICTION_CACHE_TTL = WEATHER_CACHE_TTL;

// Missing data is rated neutral, so gaps don't show up as no-go zones
export const NEUTRAL_SCORE = 0.5;

// --- Habitat ---

// Weight by rank in CellGeodata.treeSpecies (most important first)
export const TREE_RANK_WEIGHTS = [1, 0.7, 0.5, 0.3];
export const PRIMARY_TREE_BONUS = 2;
export const LAND_MISMATCH_SCORE = 0.3;

// Soil carbon: factor for the worst and the best fitting soil
export const SOC_FACTOR = { worst: 0.8, best: 1.1 };
// Riparian species: factor from WATER_FAR_KM away to directly at the water
export const RIPARIAN_FACTOR = { far: 0.8, atWater: 1.1 };
export const WATER_FAR_KM = 5;
// Upland species: slight penalty for cells with water inside
export const UPLAND_AT_WATER_FACTOR = 0.9;
// Orchard species: bonus at an orchard, fading to none at ORCHARD_NEAR_KM
export const ORCHARD_BONUS_FACTOR = 1.1;
export const ORCHARD_NEAR_KM = 2;

// --- Timing ---

// First and last month of the season
export const SEASON_EDGE_SCORE = 0.3;
export const SEASON_SCORE: Record<SeasonStatus, number> = {
  inSeason: 1,
  shoulder: SEASON_EDGE_SCORE,
  offSeason: 0,
};
// Factor after a frost night in the last 7 days
export const FROST_FACTOR: Record<FrostResponse, number> = {
  harmed: 0.5,
  tolerant: 1,
  trigger: 1.2,
};
// Lagged rain from which the soil counts as fully moist
export const PRECIP_GOOD_MM = 20;
export const HUMIDITY_DRY = 40;
export const HUMIDITY_MOIST = 85;
// How much dryness lowers the timing: high counts fully, low only 30 %
export const MOISTURE_SENSITIVITY_WEIGHT: Record<Sensitivity, number> = {
  high: 1,
  moderate: 0.6,
  low: 0.3,
};

// --- Find boost ---

export const FIND_SIGMA_KM = 3;
export const FIND_BOOST_MAX = 0.3;
export const KM_PER_DEGREE_LAT = 111.2;
