import type { LocationWeather } from '@fungus-finder/shared/interfaces';
import { BadGatewayException, Injectable, Logger } from '@nestjs/common';
import { runConcurrent } from '../common/utils/concurrency.utils';
import { GeodataService } from '../geodata/geodata.service';
import { MushroomsService } from '../mushrooms/mushrooms.service';
import { OccurrencesService } from '../occurrences/occurrences.service';
import { WeatherService } from '../weather/weather.service';
import { WEATHER_CONCURRENCY } from './prediction.constants';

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
    let weather: LocationWeather[] = [];
    const mushroom = this.mushroomService.findByScientificName(scientificName);

    const geodata = this.geodataService.findAll();

    const [occurrencesINaturalist, occurrencesGbif] = await Promise.all([
      this.occurrencesService.findOccurrences('inaturalist', scientificName),
      this.occurrencesService.findOccurrences('gbif', scientificName),
    ]);

    if (!isInspectMode) {
      const results = await runConcurrent(
        geodata,
        (g): Promise<PromiseSettledResult<LocationWeather>> =>
          this.weatherService.findWeather(g.lat, g.lng).then(
            (value) => ({ status: 'fulfilled', value }),
            (reason: unknown) => ({ status: 'rejected', reason }),
          ),
        WEATHER_CONCURRENCY,
      );
      weather = results
        .filter(
          (r): r is PromiseFulfilledResult<LocationWeather> =>
            r.status === 'fulfilled',
        )
        .map((r) => r.value);

      const failed = results.filter(
        (r): r is PromiseRejectedResult => r.status === 'rejected',
      );
      if (failed.length > 0) {
        const reason: unknown = failed[0].reason;
        const message = reason instanceof Error ? reason.message : reason;
        this.logger.warn(
          `${failed.length} weather fetches failed, first: ${String(message)}`,
        );
      }

      if (weather.length === 0 && geodata.length > 0) {
        throw new BadGatewayException('No weather data available');
      }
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
