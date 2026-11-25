import type {
  CellGeodata,
  CellPrediction,
  Month,
  MushroomPrediction,
  Occurrence,
  OccurrenceSource,
} from '@fungus-finder/shared/interfaces';
import { Injectable, Logger } from '@nestjs/common';
import type { CacheEntry } from '../common/interfaces/cacheEntry.interface';
import { GeodataService } from '../geodata/geodata.service';
import { MushroomsService } from '../mushrooms/mushrooms.service';
import { OccurrencesService } from '../occurrences/occurrences.service';
import { WeatherService } from '../weather/weather.service';
import { WEATHER_STATIONS } from '../weather/weatherStations.data';
import { buildCellWeather } from './cellWeather.utils';
import { buildFindBoost } from './findBoost.utils';
import { habitatScore } from './habitatScore.utils';
import type { CellWeather } from './interfaces/cellWeather.interface';
import { PREDICTION_CACHE_TTL } from './prediction.constants';
import { combineScore, roundTwoDecimals } from './score.utils';
import { timingScore } from './timingScore.utils';

@Injectable()
export class PredictionService {
  private readonly logger = new Logger(PredictionService.name);

  private readonly cache = new Map<string, CacheEntry<MushroomPrediction>>();

  constructor(
    private readonly weatherService: WeatherService,
    private readonly mushroomService: MushroomsService,
    private readonly occurrencesService: OccurrencesService,
    private readonly geodataService: GeodataService,
  ) {}

  async calculatePrediction(
    scientificName: string,
    isInspectMode?: boolean,
  ): Promise<MushroomPrediction> {
    const cacheKey = isInspectMode
      ? `${scientificName}_inspect`
      : scientificName;

    const hit = this.cache.get(cacheKey);
    if (hit && Date.now() - hit.ts < PREDICTION_CACHE_TTL) {
      return hit.data;
    }
    // Keyed by cell id
    let weather: Record<string, CellWeather> = {};
    const mushroom = this.mushroomService.findByScientificName(scientificName);

    // The JSON import is typed loosely (string landType, string[] trees)
    const geodata = this.geodataService.findAll() as CellGeodata[];

    const [occurrencesINaturalist, occurrencesGbif] = await Promise.all([
      this.findOccurrencesOrEmpty('inaturalist', scientificName),
      this.findOccurrencesOrEmpty('gbif', scientificName),
    ]);

    if (!isInspectMode) {
      const stationWeather = await this.weatherService.findWeather();
      weather = buildCellWeather(geodata, WEATHER_STATIONS, stationWeather);

      const cells = Object.values(weather);
      const missing = (key: keyof CellWeather) =>
        cells.filter((c) => c[key] === null).length;
      this.logger.log(
        `Weather: ${stationWeather.length} stations, ${cells.length} cells, without temperature ${missing('tempMean7d')}, without rain ${missing('precipLagged')}`,
      );
    }

    const socSorted = geodata
      .flatMap((c) => (c.soc === null ? [] : [c.soc]))
      .sort((a, b) => a - b);
    const findBoost = buildFindBoost(geodata, [
      ...occurrencesINaturalist,
      ...occurrencesGbif,
    ]);
    const month = (new Date().getMonth() + 1) as Month;

    const cells = geodata.map((cell): [string, CellPrediction] => {
      const parts = {
        habitat: habitatScore(cell, mushroom, socSorted),
        // Inspect mode leaves out season and weather: a neutral factor,
        // so the score is habitat × (1 + findBoost)
        timing: isInspectMode
          ? 1
          : timingScore(weather[cell.id], mushroom, month),
        findBoost: findBoost[cell.id] ?? 0,
      };

      return [
        cell.id,
        {
          score: roundTwoDecimals(combineScore(parts)),
          habitat: roundTwoDecimals(parts.habitat),
          timing: roundTwoDecimals(parts.timing),
          findBoost: roundTwoDecimals(parts.findBoost),
        },
      ];
    });

    const prediction: MushroomPrediction = {
      scientificName: mushroom.scientificName,
      cells: Object.fromEntries(cells),
      isInspectMode: !!isInspectMode,
    };
    this.cache.set(cacheKey, { data: prediction, ts: Date.now() });

    return prediction;
  }

  // A failing source only lowers the find boost instead of failing the whole grid
  private findOccurrencesOrEmpty(
    source: OccurrenceSource,
    scientificName: string,
  ): Promise<Occurrence[]> {
    return this.occurrencesService
      .findOccurrences(source, scientificName)
      .catch((error: unknown) => {
        this.logger.warn(
          `${source} failed for ${scientificName}: ${String(error)}`,
        );
        return [];
      });
  }
}
