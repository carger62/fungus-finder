import type { CellGeodata } from '@fungus-finder/shared';
import { Injectable } from '@nestjs/common';
import GEO_DATA from '../../data/geodata.json';

@Injectable()
export class GeoDataService {
  findByCoordinates(lat: number, lng: number) {
    return (GEO_DATA as CellGeodata[]).find(
      (gD) => gD.lat === lat && gD.lng === lng,
    );
  }
}
