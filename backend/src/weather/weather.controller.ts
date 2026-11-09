import type { WeatherStation } from '@fungus-finder/shared';
import { Controller, Get } from '@nestjs/common';
import { WeatherService } from './weather.service';

@Controller('weather')
export class WeatherController {
  constructor(private readonly weatherService: WeatherService) {}

  @Get('stations')
  findStations(): Promise<WeatherStation[]> {
    return this.weatherService.findStations();
  }
}
