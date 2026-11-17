import type { LocationWeather } from '@fungus-finder/shared/interfaces';
import { Controller, Get } from '@nestjs/common';
import { WeatherService } from './weather.service';

@Controller('weather')
export class WeatherController {
  constructor(private readonly weatherService: WeatherService) {}

  @Get()
  findWeather(): Promise<LocationWeather[]> {
    return this.weatherService.findWeather();
  }
}
