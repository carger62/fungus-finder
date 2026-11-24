import { ColorDot } from '@/components/mushroom/ColorDot';
import { ScoreBar } from '@/components/ScoreBar';
import { Collapsible, CollapsibleContent } from '@/components/ui/Collapsible';
import { InfoToggleButton } from '@/features/mushroomSelect/components/InfoToggleButton';
import { FIND_BOOST_MAX } from '@fungus-finder/shared/constants';
import type {
  CellPrediction,
  Mushroom,
} from '@fungus-finder/shared/interfaces';
import { Fragment } from 'react';
import { formatBoost } from '../utils/format.utils';
import { formatScore, scoreLabel } from '../utils/prediction.utils';

type PredictionDetailProps = {
  mushroom: Mushroom;
  prediction: CellPrediction;
  isInspectMode: boolean;
  /** Off where the popup already names the mushroom */
  showName?: boolean;
};

export const PredictionDetail = ({
  mushroom,
  prediction,
  isInspectMode,
  showName = true,
}: PredictionDetailProps) => {
  const { score, habitat, timing, findBoost } = prediction;
  const timingLabel = isInspectMode ? null : 'Wetter & Saison';
  const formulaNote = isInspectMode
    ? 'Nur Standort und Fundbonus – Saison und Wetter sind ausgeblendet'
    : 'Standort × Wetter & Saison, plus Fundbonus durch Funde in der Nähe';

  // The boost has its own scale (0–FIND_BOOST_MAX), so its bar is stretched to it
  const parts = [
    { label: 'Standort', bar: habitat, text: formatScore(habitat) },
    // In inspect mode the timing is a fixed 1, so the row would only mislead
    ...(timingLabel
      ? [{ label: timingLabel, bar: timing, text: formatScore(timing) }]
      : []),
    {
      label: 'Fundbonus',
      bar: findBoost / FIND_BOOST_MAX,
      text: formatBoost(findBoost),
    },
  ];

  return (
    <Collapsible className='flex flex-col gap-1.5'>
      <div className='flex items-center gap-2'>
        {showName ? (
          <span className='flex min-w-0 flex-1 items-center gap-2 font-medium'>
            <ColorDot color={mushroom.color} />
            <span className='truncate'>{mushroom.name}</span>
          </span>
        ) : (
          <span className='flex-1 font-medium'>Fundchance</span>
        )}
        <span className='text-xs text-muted-foreground'>
          {scoreLabel(score)}
        </span>
        <span className='w-9 text-right font-semibold tabular-nums'>
          {formatScore(score)}
        </span>
        <InfoToggleButton label={`Score-Details zu ${mushroom.name}`} />
      </div>
      <ScoreBar
        value={score}
        color={mushroom.color}
        label={`Fundchance ${mushroom.name}`}
        className='h-2'
      />
      <CollapsibleContent>
        <div className='mt-1 grid grid-cols-[auto_1fr_auto] items-center gap-x-3 gap-y-2 rounded-md bg-muted/60 p-2.5 text-xs'>
          {parts.map(({ label, bar, text }) => (
            <Fragment key={label}>
              <span className='text-muted-foreground'>{label}</span>
              <ScoreBar value={bar} label={label} />
              <span className='text-right tabular-nums'>{text}</span>
            </Fragment>
          ))}
          <span className='col-span-3 text-muted-foreground'>
            {formulaNote}
          </span>
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
};
