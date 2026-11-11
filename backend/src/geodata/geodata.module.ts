import { Module } from '@nestjs/common';
import { GeoDataController } from './geodata.controller';
import { GeoDataService } from './geodata.service';

@Module({
  controllers: [GeoDataController],
  providers: [GeoDataService],
})
export class GeoDataModule {}
