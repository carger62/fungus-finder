import type { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from '../../src/app.module';
import { GbifService } from '../../src/occurrences/providers/gbif.service';
import { INaturalistService } from '../../src/occurrences/providers/inaturalist.service';

describe('Occurrences (e2e)', () => {
  let app: INestApplication<App>;
  // Replace the real providers, so no network calls are made.
  const fakeINaturalist = {
    source: 'inaturalist',
    findOccurrences: vi.fn().mockResolvedValue([{ lat: 52.5, lng: 13.4 }]),
  };
  const fakeGbif = {
    source: 'gbif',
    findOccurrences: vi.fn().mockResolvedValue([]),
  };

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(INaturalistService)
      .useValue(fakeINaturalist)
      .overrideProvider(GbifService)
      .useValue(fakeGbif)
      .compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('/occurrences (GET) lists the sources', () => {
    return request(app.getHttpServer())
      .get('/occurrences')
      .expect(200)
      .expect(['inaturalist', 'gbif']);
  });

  it('/occurrences/:source/:scientificName (GET) returns occurrences', async () => {
    await request(app.getHttpServer())
      .get('/occurrences/inaturalist/Boletus%20edulis')
      .expect(200)
      .expect([{ lat: 52.5, lng: 13.4 }]);

    expect(fakeINaturalist.findOccurrences).toHaveBeenCalledWith(
      'Boletus edulis',
    );
  });

  it('/occurrences/:source/:scientificName (GET) returns 404 for an unknown source', () => {
    return request(app.getHttpServer())
      .get('/occurrences/xyz/Boletus%20edulis')
      .expect(404);
  });

  afterEach(async () => {
    await app.close();
  });
});
