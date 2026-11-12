import type { Tree } from '@fungus-finder/shared/interfaces';
import { Badge } from '@/components/ui/Badge';

type TreeBadgesProps = {
  trees: Tree[];
  primaryTrees: Tree[];
};

export const TreeBadges = ({ trees, primaryTrees }: TreeBadgesProps) => (
  <span className='flex flex-wrap gap-1'>
    {trees.map((tree) => (
      <Badge
        key={tree}
        variant={primaryTrees.includes(tree) ? 'default' : 'secondary'}
        className='capitalize'
      >
        {tree}
      </Badge>
    ))}
  </span>
);
