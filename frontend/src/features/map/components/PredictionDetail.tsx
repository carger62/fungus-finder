import { DetailItem } from '@/components/DetailItem';
import { DetailList } from '@/components/DetailList';
import type {
  CellPrediction,
  Mushroom,
} from '@fungus-finder/shared/interfaces';
import { formatScore } from '../utils/prediction.utils';

type PredictionDetailProps = {
  mushroom: Mushroom;
  prediction: CellPrediction;
};

export const PredictionDetail = ({
  mushroom,
  prediction,
}: PredictionDetailProps) => (
  <div className='flex flex-col gap-1'>
    <div className='flex items-center justify-between gap-2 font-medium'>
      <span className='flex items-center gap-1.5'>
        <span
          className='size-2.5 rounded-full'
          style={{ backgroundColor: mushroom.color }}
        />
        {mushroom.name}
      </span>
      {formatScore(prediction.score)}
    </div>
    <DetailList>
      <DetailItem label='Standort'>
        {formatScore(prediction.habitat)}
      </DetailItem>
      <DetailItem label='Wetter & Saison'>
        {formatScore(prediction.timing)}
      </DetailItem>
      <DetailItem label='Fundbonus'>
        {formatScore(prediction.findBoost)}
      </DetailItem>
    </DetailList>
  </div>
);
