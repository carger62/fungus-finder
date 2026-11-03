import { Module } from '@nestjs/common';
import { MushroomsModule } from './mushrooms/mushrooms.module';

@Module({
  imports: [MushroomsModule],
})
export class AppModule {}
