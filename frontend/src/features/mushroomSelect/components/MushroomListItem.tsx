import type { Mushroom } from '@fungus-finder/shared/interfaces';
import { Collapsible, CollapsibleContent } from '@/components/ui/Collapsible';
import { InfoToggleButton } from './InfoToggleButton';
import { MushroomDetails } from './MushroomDetails';
import { MushroomToggle } from './MushroomToggle';

type MushroomListItemProps = {
  mushroom: Mushroom;
  selected: boolean;
  onToggle: () => void;
};

export const MushroomListItem = ({
  mushroom,
  selected,
  onToggle,
}: MushroomListItemProps) => (
  <li>
    <Collapsible className='rounded-lg border has-[[data-state=checked]]:bg-accent'>
      <div className='flex items-center gap-1 pr-2'>
        <MushroomToggle
          mushroom={mushroom}
          checked={selected}
          onToggle={onToggle}
        />
        <InfoToggleButton label={`Infos zu ${mushroom.name}`} />
      </div>
      <CollapsibleContent>
        <MushroomDetails mushroom={mushroom} />
      </CollapsibleContent>
    </Collapsible>
  </li>
);
