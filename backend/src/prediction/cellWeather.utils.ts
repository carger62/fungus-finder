import type {
  CellGeodata,
  LocationWeather,
} from '@fungus-finder/shared/interfaces';
import { findNearest } from '../common/utils/distance.utils';
import type { WeatherStation } from '../weather/interfaces/weatherStation.interface';
import type { CellWeather } from './interfaces/cellWeather.interface';

// Only what the lookup needs, so the untyped geodata JSON fits too
type GridCell = Pick<CellGeodata, 'id' | 'lat' | 'lng'>;

/**
 * Assigns each cell the weather of its nearest stations, per field.
 * Many stations only measure rain, so temperature and rain often come
 * from different stations.
 */
export const buildCellWeather = (
  cells: GridCell[],
  stations: WeatherStation[],
  stationWeather: LocationWeather[],
): Record<string, CellWeather> => {
  // Station position per weather entry; weather of unknown stations is dropped
  const stationById = new Map(stations.map((s) => [s.id, s]));
  const located = stationWeather.flatMap((w) => {
    const station = stationById.get(w.stationId);
    return station ? [{ ...w, lat: station.lat, lng: station.lng }] : [];
  });

  const withTemp = located.filter((w) => w.tempMean7d !== null);
  const withRain = located.filter((w) => w.precipLagged !== null);

  return Object.fromEntries(
    cells.map((cell) => {
      const temp = findNearest(cell, withTemp);
      const rain = findNearest(cell, withRain);

      const cellWeather: CellWeather = {
        tempStationId: temp?.stationId ?? null,
        tempMean7d: temp?.tempMean7d ?? null,
        tempMin7d: temp?.tempMin7d ?? null,
        humidityMean7d: temp?.humidityMean7d ?? null,
        precipStationId: rain?.stationId ?? null,
        precipLagged: rain?.precipLagged ?? null,
      };
      return [cell.id, cellWeather];
    }),
  );
};
