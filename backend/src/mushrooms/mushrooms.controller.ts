import type { Mushroom } from '@fungus-finder/shared/interfaces';
import { Controller, Get } from '@nestjs/common';
import { MushroomsService } from './mushrooms.service';

@Controller('mushrooms')
export class MushroomsController {
  constructor(private readonly mushroomsService: MushroomsService) {}

  @Get()
  findAll(): Mushroom[] {
    return this.mushroomsService.findAll();
  }
}
