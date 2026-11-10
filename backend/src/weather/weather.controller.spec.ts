import { BadRequestException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import { WeatherController } from './weather.controller';
import type { WeatherService } from './weather.service';

describe('WeatherController.findWeather', () => {
  const createController = () => {
    const service = { findWeather: vi.fn().mockResolvedValue({}) };
    const controller = new WeatherController(
      service as unknown as WeatherService,
    );
    return { controller, service };
  };

  it('passes coordinates inside Brandenburg to the service', async () => {
    const { controller, service } = createController();

    await controller.findWeather(52.4, 13.06);

    expect(service.findWeather).toHaveBeenCalledWith(52.4, 13.06);
  });

  it('rejects coordinates outside Brandenburg', () => {
    const { controller, service } = createController();

    // Munich
    expect(() => controller.findWeather(48.14, 11.58)).toThrow(
      BadRequestException,
    );
    expect(service.findWeather).not.toHaveBeenCalled();
  });
});
