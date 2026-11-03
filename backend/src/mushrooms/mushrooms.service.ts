import type { Mushroom } from '@fungus-finder/shared';
import { Injectable } from '@nestjs/common';
import { MUSHROOMS_DATA } from './mushrooms.data';

@Injectable()
export class MushroomsService {
  findAll(): Mushroom[] {
    return MUSHROOMS_DATA;
  }
}
