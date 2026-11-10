import type { LocationWeather, WeatherStation } from '@fungus-finder/shared';
import {
  BadRequestException,
  Controller,
  Get,
  ParseFloatPipe,
  Query,
} from '@nestjs/common';
import { BRANDENBURG_BOUNDS } from './weather.constants';
import { WeatherService } from './weather.service';

@Controller('weather')
export class WeatherController {
  constructor(private readonly weatherService: WeatherService) {}

  @Get('stations')
  findStations(): Promise<WeatherStation[]> {
    return this.weatherService.findStations();
  }

  @Get()
  findWeather(
    @Query('lat', ParseFloatPipe) lat: number,
    @Query('lng', ParseFloatPipe) lng: number,
  ): Promise<LocationWeather> {
    const { minLat, maxLat, minLng, maxLng } = BRANDENBURG_BOUNDS;
    if (lat < minLat || lat > maxLat || lng < minLng || lng > maxLng) {
      throw new BadRequestException('Coordinates outside Brandenburg');
    }
    return this.weatherService.findWeather(lat, lng);
  }
}
