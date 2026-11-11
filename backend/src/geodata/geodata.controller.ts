import { Controller, Get, Param } from '@nestjs/common';
import { GeoDataService } from './geodata.service';

@Controller('geodata')
export class GeoDataController {
  constructor(private readonly geoDataService: GeoDataService) {}

  @Get(':lat/:lng')
  findGeoDataByCoordinates(
    @Param('lat') lat: number,
    @Param('lng') lng: number,
  ) {
    return this.geoDataService.findByCoordinates(lat, lng);
  }
}
