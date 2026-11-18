import type { Mushroom } from '@fungus-finder/shared/interfaces';
import { DetailItem } from '@/components/DetailItem';
import { DetailList } from '@/components/DetailList';
import { Separator } from '@/components/ui/Separator';
import {
  formatLandTypes,
  MOISTURE_LABELS,
  WATER_LABELS,
} from '../utils/labels.utils';
import { formatSeason } from '../utils/season.utils';
import { TreeBadges } from './TreeBadges';

type MushroomDetailsProps = {
  mushroom: Mushroom;
};

export const MushroomDetails = ({ mushroom }: MushroomDetailsProps) => {
  const { phRange, tempRange } = mushroom;

  return (
    <div className='flex flex-col gap-3 px-3 pb-3 text-sm'>
      <Separator />
      {mushroom.description && (
        <p className='text-muted-foreground'>{mushroom.description}</p>
      )}
      <DetailList>
        <DetailItem label='Saison'>{formatSeason(mushroom.season)}</DetailItem>
        <DetailItem label='pH-Wert'>
          {`${phRange.min}–${phRange.max} (optimal ${phRange.optimal})`}
        </DetailItem>
        <DetailItem label='Temperatur'>
          {`${tempRange.min}–${tempRange.max} °C (optimal ${tempRange.optimal} °C)`}
        </DetailItem>
        <DetailItem label='Bäume'>
          <TreeBadges
            trees={mushroom.preferredTrees}
            primaryTrees={mushroom.primaryTrees}
          />
        </DetailItem>
        <DetailItem label='Gebiet'>
          {formatLandTypes(mushroom.preferredLandTypes)}
        </DetailItem>
        {mushroom.waterPreference && (
          <DetailItem label='Wasser'>
            {WATER_LABELS[mushroom.waterPreference]}
          </DetailItem>
        )}
        <DetailItem label='Feuchte­empfindlich'>
          {MOISTURE_LABELS[mushroom.moistureSensitivity]}
        </DetailItem>
      </DetailList>
    </div>
  );
};
