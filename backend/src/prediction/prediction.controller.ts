import type { MushroomPrediction } from '@fungus-finder/shared/interfaces';
import { Controller, Get, Param, ParseBoolPipe, Query } from '@nestjs/common';
import { PredictionService } from './prediction.service';

@Controller('prediction')
export class PredictionController {
  constructor(private readonly predictionService: PredictionService) {}

  @Get(':scientificName')
  calculatePrediction(
    @Param('scientificName') scientificName: string,
    @Query('isInspectMode', new ParseBoolPipe({ optional: true }))
    isInspectMode?: boolean,
  ): Promise<MushroomPrediction> {
    return this.predictionService.calculatePrediction(
      scientificName,
      isInspectMode,
    );
  }
}
