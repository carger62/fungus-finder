import type { Month, SeasonStatus } from '@fungus-finder/shared/interfaces';
import type { ComponentProps } from 'react';
import { Badge } from '@/components/ui/Badge';
import { currentSeasonStatus } from '../utils/season.utils';

type SeasonBadgeProps = {
  season: Month[];
};

const SEASON_BADGE: Record<
  SeasonStatus,
  { label: string; variant: ComponentProps<typeof Badge>['variant'] }
> = {
  inSeason: { label: 'Saison', variant: 'default' },
  shoulder: { label: 'Randsaison', variant: 'secondary' },
  offSeason: { label: 'Keine Saison', variant: 'outline' },
};

export const SeasonBadge = ({ season }: SeasonBadgeProps) => {
  const { label, variant } = SEASON_BADGE[currentSeasonStatus(season)];

  return <Badge variant={variant}>{label}</Badge>;
};
