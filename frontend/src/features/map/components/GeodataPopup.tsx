import { Separator } from '@/components/ui/Separator';
import type { CellGeodata } from '@fungus-finder/shared/interfaces';
import type { MushroomScores } from '../utils/prediction.utils';
import { GeodataDetail } from './GeodataDetail';
import { PredictionDetail } from './PredictionDetail';

type GeodataPopupProps = {
  cell: CellGeodata;
  predictions: MushroomScores[];
};

export const GeodataPopup = ({ cell, predictions }: GeodataPopupProps) => (
  <div className='flex w-64 flex-col gap-3 text-sm'>
    {predictions.map(({ mushroom, cells, isInspectMode }) => {
      const prediction = cells[cell.id];
      if (!prediction) {
        return null;
      }

      return (
        <div key={mushroom.scientificName} className='flex flex-col gap-3'>
          <PredictionDetail
            mushroom={mushroom}
            prediction={prediction}
            isInspectMode={isInspectMode}
          />
          <Separator />
        </div>
      );
    })}
    <GeodataDetail geodata={cell} />
  </div>
);
