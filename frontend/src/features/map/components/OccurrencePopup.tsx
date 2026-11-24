import { DetailItem } from '@/components/DetailItem';
import { DetailList } from '@/components/DetailList';
import { MushroomName } from '@/components/mushroom/MushroomName';
import { Separator } from '@/components/ui/Separator';
import { TreeBadges } from '@/features/mushroomSelect/components/TreeBadges';
import { formatLandTypes } from '@/features/mushroomSelect/utils/labels.utils';
import { useGetPrediction } from '@/hooks/useGetPredictions';
import type { Mushroom, Occurrence } from '@fungus-finder/shared/interfaces';
import { useGetGeodata } from '../hooks/useGetGeodata';
import { formatFindDate } from '../utils/format.utils';
import { cellIdAt } from '../utils/gridCell.utils';
import { GeodataDetail } from './GeodataDetail';
import { PhScale } from './PhScale';
import { PredictionDetail } from './PredictionDetail';
import { SourceBadge } from './SourceBadge';

type OccurrencePopupProps = {
  mushroom: Mushroom;
  occurrence: Occurrence;
  isInspectMode: boolean;
};

export const OccurrencePopup = ({
  mushroom,
  occurrence,
  isInspectMode,
}: OccurrencePopupProps) => {
  const { month, year, source, lat, lng } = occurrence;
  const findDate = formatFindDate(month, year);

  const { data: cells } = useGetGeodata();

  const cellId = cellIdAt({ lat, lng });
  const geodata = cells?.find((c) => c.id === cellId);

  // Same cache entry as the grid; queried here instead of passed down,
  // so prediction loads don't re-render every marker
  const { data: prediction } = useGetPrediction(
    mushroom.scientificName,
    isInspectMode,
  );
  const cellPrediction = prediction?.cells[cellId];

  return (
    <div className='flex w-64 flex-col gap-3 text-sm'>
      <div className='flex items-start justify-between gap-2'>
        <MushroomName
          name={mushroom.name}
          scientificName={mushroom.scientificName}
        />
        <SourceBadge source={source} />
      </div>
      <DetailList>
        {findDate && <DetailItem label='Gefunden'>{findDate}</DetailItem>}
        <DetailItem label='Bäume'>
          <TreeBadges
            trees={mushroom.preferredTrees}
            primaryTrees={mushroom.primaryTrees}
          />
        </DetailItem>
        <DetailItem label='Gebiet'>
          {formatLandTypes(mushroom.preferredLandTypes)}
        </DetailItem>
        <DetailItem label='pH-Wert'>
          {/* Band = what the mushroom likes, marker = the soil at the find */}
          <PhScale value={geodata?.phValue} range={mushroom.phRange} />
        </DetailItem>
      </DetailList>
      {prediction && cellPrediction && (
        <>
          <Separator />
          <PredictionDetail
            mushroom={mushroom}
            prediction={cellPrediction}
            // From the response, so the labels always match the numbers
            isInspectMode={prediction.isInspectMode}
            showName={false}
          />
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
