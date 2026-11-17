import type { Month, Mushroom } from '@fungus-finder/shared/interfaces';
import { seasonStatus } from '@fungus-finder/shared/utils';
import type { CellWeather } from './interfaces/cellWeather.interface';
import {
  FROST_FACTOR,
  HUMIDITY_DRY,
  HUMIDITY_MOIST,
  MOISTURE_SENSITIVITY_WEIGHT,
  PRECIP_GOOD_MM,
  SEASON_SCORE,
} from './prediction.constants';
import {
  clamp01,
  linearScore,
  rangeScore,
  scoreOrNeutral,
} from './score.utils';

/** 1 in season, lower in its first and last month, else 0 */
const seasonScore = (mushroom: Mushroom, month: Month): number =>
  SEASON_SCORE[seasonStatus(mushroom.season, month)];

const frostFactor = (weather: CellWeather, mushroom: Mushroom): number => {
  const hadFrost = weather.tempMin7d !== null && weather.tempMin7d < 0;
  return hadFrost ? FROST_FACTOR[mushroom.frostResponse ?? 'harmed'] : 1;
};

const moistureFactor = (weather: CellWeather, mushroom: Mushroom): number => {
  const rain = scoreOrNeutral(weather.precipLagged, (mm) =>
    linearScore(mm, 0, PRECIP_GOOD_MM),
  );
  const humidity = scoreOrNeutral(weather.humidityMean7d, (percent) =>
    linearScore(percent, HUMIDITY_DRY, HUMIDITY_MOIST),
  );
  const dryness = 1 - (rain + humidity) / 2;
  const sensitivity = MOISTURE_SENSITIVITY_WEIGHT[mushroom.moistureSensitivity];
  return 1 - sensitivity * dryness;
};

/** How well season and current weather suit fruiting, 0–1; without weather only the season counts */
export const timingScore = (
  weather: CellWeather | undefined,
  mushroom: Mushroom,
  month: Month,
): number => {
  const season = seasonScore(mushroom, month);
  if (!weather) {
    return season;
  }
  const temperature = rangeScore(weather.tempMean7d, mushroom.tempRange);
  const frost = frostFactor(weather, mushroom);
  const moisture = moistureFactor(weather, mushroom);

  // A frost trigger may push the product above 1
  return clamp01(season * temperature * frost * moisture);
};
