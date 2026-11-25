import type {
  LocationWeather,
  MushroomPrediction,
  Occurrence,
  OccurrenceSource,
} from '@fungus-finder/shared/interfaces';
import { Logger } from '@nestjs/common';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { GeodataService } from '../geodata/geodata.service';
import type { MushroomsService } from '../mushrooms/mushrooms.service';
import type { OccurrencesService } from '../occurrences/occurrences.service';
import type { WeatherService } from '../weather/weather.service';
import {
  PREDICTION_CACHE_TTL,
  SEASON_EDGE_SCORE,
} from './prediction.constants';
import { cellFixture, mushroomFixture } from './prediction.fixtures';
import { PredictionService } from './prediction.service';

const { station } = vi.hoisted(() => ({
  station: { id: 1, name: 'Test', lat: 52.4, lng: 13 },
}));
vi.mock('../weather/weatherStations.data', () => ({
  WEATHER_STATIONS: [station],
}));

describe('PredictionService.calculatePrediction', () => {
  // Season Aug–Oct
  const mushroom = mushroomFixture();
  const atFind = cellFixture({ id: 'atFind', lat: 52.4, lng: 13 });
  // ~22 km north, beyond the find kernel
  const farAway = cellFixture({ id: 'farAway', lat: 52.6, lng: 13 });
  const find: Occurrence = {
    scientificName: mushroom.scientificName,
    source: 'gbif',
    lat: 52.4,
    lng: 13,
  };

  const stationWeather = (tempMean7d: number): LocationWeather => ({
    stationId: station.id,
    tempMean7d,
    tempMin7d: tempMean7d - 3,
    humidityMean7d: 90,
    precipLagged: 25,
    fetchedAt: '2026-09-15T12:00:00.000Z',
  });

  const setup = (
    finds: Partial<Record<OccurrenceSource, Occurrence[]>> = {},
    weather = [stationWeather(16)],
  ) => {
    const weatherService = { findWeather: vi.fn().mockResolvedValue(weather) };
    const occurrencesService = {
      findOccurrences: vi.fn((source: OccurrenceSource) =>
        Promise.resolve(finds[source] ?? []),
      ),
    };
    const service = new PredictionService(
      weatherService as unknown as WeatherService,
      { findByScientificName: () => mushroom } as unknown as MushroomsService,
      occurrencesService as unknown as OccurrencesService,
      { findAll: () => [atFind, farAway] } as unknown as GeodataService,
    );
    return { service, weatherService, occurrencesService };
  };

  const timings = (prediction: MushroomPrediction) =>
    Object.values(prediction.cells).map((c) => c.timing);

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-09-15T12:00:00Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('leaves out weather and season in inspect mode', async () => {
    // July is off season for the fixture (Aug–Oct), so a season factor would be 0
    vi.setSystemTime(new Date('2026-07-15T12:00:00Z'));
    const { service, weatherService } = setup();

    const prediction = await service.calculatePrediction(
      mushroom.scientificName,
      true,
    );

    expect(weatherService.findWeather).not.toHaveBeenCalled();
    expect(prediction.scientificName).toBe(mushroom.scientificName);
    expect(prediction.isInspectMode).toBe(true);
    expect(timings(prediction)).toEqual([1, 1]);
    // Score = habitat × (1 + findBoost); no finds here, so it equals the habitat
    for (const cell of Object.values(prediction.cells)) {
      expect(cell.score).toBe(cell.habitat);
    }
  });

  it('boosts cells near finds from both sources', async () => {
    const { service, occurrencesService } = setup({ gbif: [find] });

    const prediction = await service.calculatePrediction(
      mushroom.scientificName,
      true,
    );

    expect(occurrencesService.findOccurrences).toHaveBeenCalledWith(
      'inaturalist',
      mushroom.scientificName,
    );
    expect(occurrencesService.findOccurrences).toHaveBeenCalledWith(
      'gbif',
      mushroom.scientificName,
    );
    expect(prediction.cells.atFind.findBoost).toBeGreaterThan(0);
    expect(prediction.cells.farAway.findBoost).toBe(0);
  });

  it('still predicts when one find source fails', async () => {
    const warn = vi
      .spyOn(Logger.prototype, 'warn')
      .mockImplementation(() => undefined);
    const { service, occurrencesService } = setup({ inaturalist: [find] });
    occurrencesService.findOccurrences.mockImplementation(
      (source: OccurrenceSource) =>
        source === 'gbif'
          ? Promise.reject(new Error('GBIF down'))
          : Promise.resolve([find]),
    );

    const prediction = await service.calculatePrediction(
      mushroom.scientificName,
      true,
    );

    // The iNaturalist find still boosts, the GBIF failure is only logged
    expect(prediction.cells.atFind.findBoost).toBeGreaterThan(0);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('gbif failed'));
    warn.mockRestore();
  });

  it('uses the current calendar month', async () => {
    // August opens the season; an off-by-one month would be July (off season)
    vi.setSystemTime(new Date('2026-08-15T12:00:00Z'));
    // The default weather is ideal for the fixture (optimal temperature, moist,
    // no frost), so the timing equals the season factor
    const { service } = setup();

    const prediction = await service.calculatePrediction(
      mushroom.scientificName,
    );

    expect(prediction.isInspectMode).toBe(false);
    expect(timings(prediction)).toEqual([SEASON_EDGE_SCORE, SEASON_EDGE_SCORE]);
  });

  it('applies the station weather outside inspect mode', async () => {
    // Below tempRange.min of the fixture
    const { service, weatherService } = setup({}, [stationWeather(5)]);

    const prediction = await service.calculatePrediction(
      mushroom.scientificName,
    );

    expect(weatherService.findWeather).toHaveBeenCalledTimes(1);
    expect(timings(prediction)).toEqual([0, 0]);
    expect(Object.values(prediction.cells).map((c) => c.score)).toEqual([0, 0]);
  });

  describe('cache', () => {
    it('reuses the prediction until the TTL expires', async () => {
      const { service, weatherService, occurrencesService } = setup();
      const name = mushroom.scientificName;

      const first = await service.calculatePrediction(name);
      vi.advanceTimersByTime(PREDICTION_CACHE_TTL - 1);
      const second = await service.calculatePrediction(name);

      expect(second).toBe(first);
      expect(weatherService.findWeather).toHaveBeenCalledTimes(1);
      // One call per source
      expect(occurrencesService.findOccurrences).toHaveBeenCalledTimes(2);

      vi.advanceTimersByTime(1);
      const third = await service.calculatePrediction(name);

      expect(third).not.toBe(first);
      expect(weatherService.findWeather).toHaveBeenCalledTimes(2);
    });

    it('keeps inspect mode apart from the weather prediction', async () => {
      const { service, weatherService } = setup({}, [stationWeather(5)]);
      const name = mushroom.scientificName;

      const inspect = await service.calculatePrediction(name, true);
      const withWeather = await service.calculatePrediction(name);

      expect(weatherService.findWeather).toHaveBeenCalledTimes(1);
      expect(timings(inspect)).toEqual([1, 1]);
      expect(timings(withWeather)).toEqual([0, 0]);
    });
  });
});
