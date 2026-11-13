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
  ) {
    return this.predictionService.calculatePrediction(
      scientificName,
      isInspectMode,
    );
  }
}
