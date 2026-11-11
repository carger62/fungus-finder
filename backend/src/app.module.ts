import { Module } from '@nestjs/common';
import { GeodataModule } from './geodata/geodata.module';
import { MushroomsModule } from './mushrooms/mushrooms.module';
import { OccurrencesModule } from './occurrences/occurrences.module';
import { WeatherModule } from './weather/weather.module';

@Module({
  imports: [MushroomsModule, OccurrencesModule, WeatherModule, GeodataModule],
})
export class AppModule {}
