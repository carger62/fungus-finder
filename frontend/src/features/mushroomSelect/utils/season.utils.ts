import type { Month } from '@fungus-finder/shared/interfaces';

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

const previousMonth = (month: Month) => (((month + 10) % 12) + 1) as Month;
const nextMonth = (month: Month) => ((month % 12) + 1) as Month;

export const isInSeason = (season: Month[]) =>
  season.includes((new Date().getMonth() + 1) as Month);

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
