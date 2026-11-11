import { Injectable } from '@nestjs/common';
import GEODATA from '../../data/geodata.json';

@Injectable()
export class GeodataService {
  findAll() {
    return GEODATA;
  }
}
