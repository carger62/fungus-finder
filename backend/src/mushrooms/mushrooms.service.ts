import { Injectable } from '@nestjs/common';
import type { Mushroom } from '@fungus-score/shared';
import { MUSHROOMS_DATA } from './mushrooms.data';

@Injectable()
export class MushroomsService {
  findAll(): Mushroom[] {
    return MUSHROOMS_DATA;
  }
}
