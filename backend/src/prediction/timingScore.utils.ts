import type { Month, Mushroom } from '@fungus-finder/shared/interfaces';
import type { CellWeather } from './interfaces/cellWeather.interface';
import {
  FROST_FACTOR,
  HUMIDITY_DRY,
  HUMIDITY_MOIST,
  MOISTURE_SENSITIVITY_WEIGHT,
  PRECIP_GOOD_MM,
  SEASON_EDGE_SCORE,
  WINTER_MONTHS,
} from './prediction.constants';
import { linearScore, rangeScore, scoreOrNeutral } from './score.utils';

// `by` is ±1, so adding 12 keeps the modulo positive
const shiftMonth = (month: Month, by: number): Month =>
  (((month - 1 + by + 12) % 12) + 1) as Month;

/** 1 in season, lower in the month before and after, else 0 */
const seasonScore = (mushroom: Mushroom, month: Month): number => {
  if (mushroom.season.includes(month)) {
    return 1;
  }
  const isNextToSeason =
    mushroom.season.includes(shiftMonth(month, -1)) ||
    mushroom.season.includes(shiftMonth(month, 1));
  return isNextToSeason ? SEASON_EDGE_SCORE : 0;
};

const frostFactor = (weather: CellWeather, mushroom: Mushroom): number => {
  const fruitsInWinter = mushroom.season.some((m) => WINTER_MONTHS.includes(m));
  const hadFrost = weather.tempMin7d !== null && weather.tempMin7d < 0;
  return hadFrost && !fruitsInWinter ? FROST_FACTOR : 1;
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

  return season * temperature * frost * moisture;
};
