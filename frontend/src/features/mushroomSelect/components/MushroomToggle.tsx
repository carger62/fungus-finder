import type { Mushroom } from '@fungus-finder/shared/interfaces';
import { ColorDot } from '@/components/mushroom/ColorDot';
import { MushroomName } from '@/components/mushroom/MushroomName';
import { Checkbox } from '@/components/ui/Checkbox';
import { Label } from '@/components/ui/Label';
import { SeasonBadge } from './SeasonBadge';

type MushroomToggleProps = {
  mushroom: Mushroom;
  checked: boolean;
  onToggle: () => void;
};

export const MushroomToggle = ({
  mushroom,
  checked,
  onToggle,
}: MushroomToggleProps) => {
  const id = `mushroom-${mushroom.id}`;

  return (
    <Label
      htmlFor={id}
      className='flex min-w-0 flex-1 cursor-pointer items-center gap-3 p-3'
    >
      <Checkbox id={id} checked={checked} onCheckedChange={onToggle} />
      <ColorDot color={mushroom.color} />
      <span className='min-w-0 flex-1'>
        <MushroomName
          name={mushroom.name}
          scientificName={mushroom.scientificName}
        />
      </span>
      <SeasonBadge season={mushroom.season} />
    </Label>
  );
};
