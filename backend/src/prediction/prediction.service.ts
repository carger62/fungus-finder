import { Injectable, Logger } from '@nestjs/common';
import { GeodataService } from '../geodata/geodata.service';
import { MushroomsService } from '../mushrooms/mushrooms.service';
import { OccurrencesService } from '../occurrences/occurrences.service';
import { WeatherService } from '../weather/weather.service';
import { WEATHER_STATIONS } from '../weather/weatherStations.data';
import { buildCellWeather } from './cellWeather.utils';
import type { CellWeather } from './interfaces/cellWeather.interface';

@Injectable()
export class PredictionService {
  private readonly logger = new Logger(PredictionService.name);

  constructor(
    private readonly weatherService: WeatherService,
    private readonly mushroomService: MushroomsService,
    private readonly occurrencesService: OccurrencesService,
    private readonly geodataService: GeodataService,
  ) {}

  async calculatePrediction(scientificName: string, isInspectMode?: boolean) {
    // Keyed by cell id
    let weather: Record<string, CellWeather> = {};
    const mushroom = this.mushroomService.findByScientificName(scientificName);

    const geodata = this.geodataService.findAll();

    const [occurrencesINaturalist, occurrencesGbif] = await Promise.all([
      this.occurrencesService.findOccurrences('inaturalist', scientificName),
      this.occurrencesService.findOccurrences('gbif', scientificName),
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
    return {
      mushroom,
      geodata,
      occurrencesINaturalist,
      occurrencesGbif,
      weather,
    };
  }
}
