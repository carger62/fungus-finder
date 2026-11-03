import { Controller, Get } from '@nestjs/common';
import type { Mushroom } from '@fungus-score/shared';
import { MushroomsService } from './mushrooms.service';

@Controller('mushrooms')
export class MushroomsController {
  constructor(private readonly mushroomsService: MushroomsService) {}

  @Get()
  findAll(): Mushroom[] {
    return this.mushroomsService.findAll();
  }
}
