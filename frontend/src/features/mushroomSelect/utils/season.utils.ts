import type { Month, SeasonStatus } from '@fungus-finder/shared/interfaces';
import { seasonStatus, shiftMonth } from '@fungus-finder/shared/utils';

const MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mär',
  'Apr',
  'Mai',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Okt',
  'Nov',
  'Dez',
];

const ALL_MONTHS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as Month[];

const previousMonth = (month: Month) => shiftMonth(month, -1);
const nextMonth = (month: Month) => shiftMonth(month, 1);

export const currentSeasonStatus = (season: Month[]): SeasonStatus =>
  seasonStatus(season, (new Date().getMonth() + 1) as Month);

const SEASON_STATUS_ORDER: Record<SeasonStatus, number> = {
  inSeason: 0,
  shoulder: 1,
  offSeason: 2,
};

// Stable sort: within each group the backend order stays
export const sortBySeason = <T extends { season: Month[] }>(items: T[]) =>
  items.toSorted(
    (a, b) =>
      SEASON_STATUS_ORDER[currentSeasonStatus(a.season)] -
      SEASON_STATUS_ORDER[currentSeasonStatus(b.season)],
  );

/**
 * Consecutive months as ranges, also across the year end:
 * [10, 11, 12, 1, 2, 3] → "Okt – Mär"
 */
export const formatSeason = (season: Month[]) => {
  if (season.length === 12) {
    return 'ganzjährig';
  }
  // A range starts where the previous month is not in the season
  const starts = ALL_MONTHS.filter(
    (m) => season.includes(m) && !season.includes(previousMonth(m)),
  );
  return starts
    .map((start) => {
      let end = start;
      while (season.includes(nextMonth(end))) {
        end = nextMonth(end);
      }
      const startName = MONTH_NAMES[start - 1];
      return end === start
        ? startName
        : `${startName} – ${MONTH_NAMES[end - 1]}`;
    })
    .join(', ');
};
