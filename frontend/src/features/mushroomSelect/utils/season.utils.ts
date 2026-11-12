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

const sortMonths = (season: Month[]) => [...season].sort((a, b) => a - b);

export const isInSeason = (season: Month[]) => {
  const sortedMonths = sortMonths(season);
  const startMonth = sortedMonths[0];
  const endMonth = sortedMonths[sortedMonths.length - 1];

  const curMonth = new Date().getMonth() + 1;

  if (!startMonth || !endMonth) {
    return false;
  }

  return curMonth >= startMonth && curMonth <= endMonth;
};

export const formatSeason = (season: Month[]) =>
  sortMonths(season)
    .map((m) => MONTH_NAMES[m - 1])
    .join(', ');
