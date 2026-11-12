import type { Occurrence } from '@fungus-finder/shared/interfaces';
import { Controller, Get, Param } from '@nestjs/common';
import { OccurrencesService } from './occurrences.service';

@Controller('occurrences')
export class OccurrencesController {
  constructor(private readonly occurrencesService: OccurrencesService) {}

  @Get()
  sources(): string[] {
    return this.occurrencesService.sources();
  }

  @Get(':source/:scientificName')
  findOccurrences(
    @Param('source') source: string,
    @Param('scientificName') scientificName: string,
  ): Promise<Occurrence[]> {
    return this.occurrencesService.findOccurrences(source, scientificName);
  }
}
