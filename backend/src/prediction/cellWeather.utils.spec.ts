import type { LocationWeather } from '@fungus-finder/shared/interfaces';
import { describe, expect, it } from 'vitest';
import { buildCellWeather } from './cellWeather.utils';

describe('buildCellWeather', () => {
  const rainOnly = { id: 1, name: 'Rain', lat: 52.4, lng: 13.0 };
  const climate = { id: 2, name: 'Climate', lat: 52.6, lng: 13.4 };
  const cell = { id: '52.400_13.000', lat: 52.4, lng: 13.0 };

  const weather = (
    stationId: number,
    values: Partial<LocationWeather>,
  ): LocationWeather => ({
    stationId,
    tempMean7d: null,
    tempMin7d: null,
    humidityMean7d: null,
    precipLagged: null,
    fetchedAt: '2026-11-13T12:00:00.000Z',
    ...values,
  });

  it('takes temperature and rain from the nearest station that measures each', () => {
    const result = buildCellWeather(
      [cell],
      [rainOnly, climate],
      [
        weather(1, { precipLagged: 4.2 }),
        weather(2, {
          tempMean7d: 8,
          tempMin7d: -1,
          humidityMean7d: 90,
          precipLagged: 9,
        }),
      ],
    );

    expect(result[cell.id]).toEqual({
      tempStationId: 2,
      tempMean7d: 8,
      tempMin7d: -1,
      humidityMean7d: 90,
      precipStationId: 1,
      precipLagged: 4.2,
    });
  });

  it('skips stations whose weather failed', () => {
    const result = buildCellWeather(
      [cell],
      [rainOnly, climate],
      [weather(2, { tempMean7d: 8, precipLagged: 9 })],
    );

    expect(result[cell.id].precipStationId).toBe(2);
  });

  it('returns null fields when no station has a value', () => {
    const result = buildCellWeather([cell], [rainOnly], [weather(1, {})]);

    expect(result[cell.id]).toMatchObject({
      tempStationId: null,
      tempMean7d: null,
      precipStationId: null,
      precipLagged: null,
    });
  });
});
