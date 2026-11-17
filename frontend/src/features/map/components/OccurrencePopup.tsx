import { DetailItem } from '@/components/DetailItem';
import { DetailList } from '@/components/DetailList';
import { MushroomName } from '@/components/mushroom/MushroomName';
import { Separator } from '@/components/ui/Separator';
import { useGetPrediction } from '@/hooks/useGetPredictions';
import type { Mushroom, Occurrence } from '@fungus-finder/shared/interfaces';
import { useGetGeodata } from '../hooks/useGetGeodata';
import { cellIdAt } from '../utils/gridCell.utils';
import { GeodataDetail } from './GeodataDetail';
import { PredictionDetail } from './PredictionDetail';
import { SourceBadge } from './SourceBadge';

type OccurrencePopupProps = {
  mushroom: Mushroom;
  occurrence: Occurrence;
};

export const OccurrencePopup = ({
  mushroom,
  occurrence,
}: OccurrencePopupProps) => {
  const { month, year, source, lat, lng } = occurrence;

  const { data: cells } = useGetGeodata();

  const cellId = cellIdAt({ lat, lng });
  const geodata = cells?.find((c) => c.id === cellId);

  const { data: prediction } = useGetPrediction(mushroom.scientificName);
  const cellPrediction = prediction?.cells[cellId];

  return (
    <div className='flex min-w-48 flex-col gap-2 text-sm'>
      <div className='flex items-start justify-between gap-2'>
        <MushroomName
          name={mushroom.name}
          scientificName={mushroom.scientificName}
        />
        <SourceBadge source={source} />
      </div>
      <Separator />
      <DetailList>
        {month && year && (
          <DetailItem label='Fund'>{`${month}/${year}`}</DetailItem>
        )}
        <DetailItem label='pH-Wert'>
          {`${mushroom.phRange.min}–${mushroom.phRange.max}`}
        </DetailItem>
        <DetailItem label='Bäume' className='capitalize'>
          {mushroom.preferredTrees.join(', ')}
        </DetailItem>
        <DetailItem label='Gebiet' className='capitalize'>
          {mushroom.preferredLandTypes.join(', ')}
        </DetailItem>
      </DetailList>
      {cellPrediction && (
        <>
          <Separator />
          <PredictionDetail mushroom={mushroom} prediction={cellPrediction} />
        </>
      )}
      {geodata && (
        <>
          <Separator />
          <GeodataDetail geodata={geodata} />
        </>
      )}
    </div>
  );
};
