import type { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from '../../src/app.module';
import { MUSHROOMS_DATA } from '../../src/mushrooms/mushrooms.data';

describe('Mushrooms (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('/mushrooms (GET)', () => {
    return request(app.getHttpServer())
      .get('/mushrooms')
      .expect(200)
      .expect(MUSHROOMS_DATA);
  });

  afterEach(async () => {
    await app.close();
  });
});
