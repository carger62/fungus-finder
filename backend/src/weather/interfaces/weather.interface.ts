import type { HourValue } from './brightSky.interface';

// Days ago; `to` is excluded
export interface DayRange {
  from: number;
  to: number;
}

// One hour, with values from forecasts already set to null
export interface MeasuredHour extends Record<HourValue, number | null> {
  ageDays: number;
}
