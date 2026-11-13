import type { Mushroom } from '@fungus-finder/shared/interfaces';
import { Injectable, NotFoundException } from '@nestjs/common';
import { MUSHROOMS_DATA } from './mushrooms.data';

@Injectable()
export class MushroomsService {
  findAll(): Mushroom[] {
    return MUSHROOMS_DATA;
  }

  findByScientificName(scientificName: string): Mushroom {
    const mushroom = MUSHROOMS_DATA.find(
      (m) => m.scientificName === scientificName,
    );

    if (!mushroom) {
      throw new NotFoundException(
        `Unknown mushroom scientific name "${scientificName}"`,
      );
    }
    return mushroom;
  }
}
