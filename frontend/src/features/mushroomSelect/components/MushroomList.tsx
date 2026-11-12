import type { Mushroom } from '@fungus-finder/shared/interfaces';
import { MushroomListItem } from './MushroomListItem';

type MushroomListProps = {
  mushrooms: Mushroom[];
  selectedNames: string[];
  toggleName: (scientificName: string) => void;
};

export const MushroomList = ({
  mushrooms,
  selectedNames,
  toggleName,
}: MushroomListProps) => (
  <ul className='flex flex-col gap-2'>
    {mushrooms.map((m) => (
      <MushroomListItem
        key={m.id}
        mushroom={m}
        selected={selectedNames.includes(m.scientificName)}
        onToggle={() => toggleName(m.scientificName)}
      />
    ))}
  </ul>
);
