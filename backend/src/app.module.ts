import { Module } from '@nestjs/common';
import { MushroomsModule } from './mushrooms/mushrooms.module';
import { OccurrencesModule } from './occurrences/occurrences.module';

@Module({
  imports: [MushroomsModule, OccurrencesModule],
})
export class AppModule {}
