import { Test, TestingModule } from '@nestjs/testing';
import { MushroomsController } from './mushrooms.controller';
import { MUSHROOMS_DATA } from './mushrooms.data';
import { MushroomsService } from './mushrooms.service';

describe('MushroomsController', () => {
  let controller: MushroomsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [MushroomsController],
      providers: [MushroomsService],
    }).compile();

    controller = module.get(MushroomsController);
  });

  it('returns all mushrooms', () => {
    expect(controller.findAll()).toBe(MUSHROOMS_DATA);
  });
});
