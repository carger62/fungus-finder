import type { Month } from '@fungus-finder/shared/interfaces';
import { Badge } from '@/components/ui/Badge';
import { isInSeason } from '../utils/season.utils';

type SeasonBadgeProps = {
  season: Month[];
};

export const SeasonBadge = ({ season }: SeasonBadgeProps) => {
  const inSeason = isInSeason(season);

  return (
    <Badge variant={inSeason ? 'default' : 'outline'}>
      {inSeason ? 'Saison' : 'Keine Saison'}
    </Badge>
  );
};
