import type { LatLng } from './shared.interface';

// Geodata grid: cell centres lie at GRID_FIRST_CELL_CENTER + n * cell size.
// Changing these values requires `bun run download:geodata`, otherwise ids no longer match geodata.json.

// Centre (not corner) of the south-west cell of the Brandenburg bounding box
export const GRID_FIRST_CELL_CENTER: LatLng = { lat: 51.35, lng: 11.25 };
// In degrees; 0.025° lat × 0.035° lng ≈ 2.8 km × 2.4 km (h × w), roughly square at 52° N
export const GRID_CELL_HEIGHT = 0.025;
export const GRID_CELL_WIDTH = 0.035;

// Upper bound of CellPrediction.findBoost; the backend computes it, the frontend scales its bar
export const FIND_BOOST_MAX = 0.3;
// geodata.json caps waterDistKm and orchardDistKm at this distance
export const GEODATA_MAX_DIST_KM = 20;
