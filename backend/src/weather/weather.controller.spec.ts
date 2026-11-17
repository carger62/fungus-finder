import { describe, expect, it, vi } from 'vitest';
import { WeatherController } from './weather.controller';
import type { WeatherService } from './weather.service';

describe('WeatherController.findWeather', () => {
  it('returns the weather of all stations from the service', async () => {
    const stationWeather = [{ stationId: 7188 }];
    const service = { findWeather: vi.fn().mockResolvedValue(stationWeather) };
    const controller = new WeatherController(
      service as unknown as WeatherService,
    );

    await expect(controller.findWeather()).resolves.toBe(stationWeather);
    expect(service.findWeather).toHaveBeenCalledWith();
  });
});
