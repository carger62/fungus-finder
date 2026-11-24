import { Switch } from '@/components/ui/Switch';
import type { Mushroom } from '@fungus-finder/shared/interfaces';
import { sortBySeason } from '../utils/season.utils';
import { MushroomListItem } from './MushroomListItem';

type MushroomListProps = {
  mushrooms: Mushroom[];
  selectedNames: string[];
  toggleName: (scientificName: string) => void;
  isInspectMode: boolean;
  onInspectModeChange: (isInspectMode: boolean) => void;
};

export const MushroomList = ({
  mushrooms,
  selectedNames,
  toggleName,
  isInspectMode,
  onInspectModeChange,
}: MushroomListProps) => (
  <div className='flex flex-col gap-3'>
    <div className='flex flex-col gap-1.5 rounded-lg border p-3'>
      <Switch
        label='Nur Standort'
        checked={isInspectMode}
        onCheckedChange={onInspectModeChange}
      />
      <p className='text-xs text-muted-foreground'>
        Zeigt das Standortpotenzial aus Standort und Funden, ohne Saison und
        Wetter.
      </p>
    </div>
    <ul className='flex flex-col gap-2'>
      {sortBySeason(mushrooms).map((m) => (
        <MushroomListItem
          key={m.id}
          mushroom={m}
          selected={selectedNames.includes(m.scientificName)}
          onToggle={() => toggleName(m.scientificName)}
        />
      ))}
    </ul>
  </div>
);
