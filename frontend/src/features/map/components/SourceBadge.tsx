import type { OccurrenceSource } from '@fungus-finder/shared/interfaces';
import { Badge } from '@/components/ui/Badge';
import { SOURCE_META } from '../utils/sourceMeta.utils';

type SourceBadgeProps = {
  source: OccurrenceSource;
};

export const SourceBadge = ({ source }: SourceBadgeProps) => (
  <Badge variant='secondary'>{SOURCE_META[source].label}</Badge>
);
