import { Controller, Get } from '@nestjs/common';
import { GeodataService } from './geodata.service';

@Controller('geodata')
export class GeodataController {
  constructor(private readonly geoDataService: GeodataService) {}

  @Get()
  findAll() {
    return this.geoDataService.findAll();
  }
}
