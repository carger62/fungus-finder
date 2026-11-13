import { Module } from '@nestjs/common';
import { GeodataModule } from '../geodata/geodata.module';
import { MushroomsModule } from '../mushrooms/mushrooms.module';
import { OccurrencesModule } from '../occurrences/occurrences.module';
import { WeatherModule } from '../weather/weather.module';
import { PredictionController } from './prediction.controller';
import { PredictionService } from './prediction.service';

@Module({
  imports: [WeatherModule, MushroomsModule, OccurrencesModule, GeodataModule],
  controllers: [PredictionController],
  providers: [PredictionService],
})
export class PredictionModule {}
