import type { Temp } from '@fungus-finder/shared/interfaces';
import { formatNumber, phLabel } from '../utils/format.utils';

type PhScaleProps = {
  /** pH of the cell; shown as a marker */
  value?: number | null;
  /** Preferred range of a mushroom; shown as a band */
  range?: Temp;
};

// Covers the soils of Brandenburg (roughly 3.5–7.5) with some room
const PH_MIN = 3;
const PH_MAX = 9;

const toPercent = (ph: number): number =>
  ((Math.min(PH_MAX, Math.max(PH_MIN, ph)) - PH_MIN) / (PH_MAX - PH_MIN)) * 100;

export const PhScale = ({ value, range }: PhScaleProps) => {
  const hasValue = value !== null && value !== undefined;
  const rangeText =
    range && `${formatNumber(range.min)}–${formatNumber(range.max)}`;

  return (
    <span className='flex flex-col gap-1'>
      <span className='flex items-baseline justify-between gap-2 tabular-nums'>
        {hasValue ? (
          <span>{`${formatNumber(value)} · ${phLabel(value)}`}</span>
        ) : (
          <span>{rangeText}</span>
        )}
        {hasValue && rangeText && (
          <span className='text-xs text-muted-foreground'>
            {`bevorzugt ${rangeText}`}
          </span>
        )}
      </span>
      {/* acidic (orange) → neutral (green) → alkaline (blue) */}
      <span className='relative h-1.5 rounded-full bg-linear-to-r from-orange-400 via-lime-400 to-sky-500'>
        {range && (
          <span
            className='absolute -inset-y-0.5 rounded-full border-2 border-foreground/70'
            style={{
              left: `${toPercent(range.min)}%`,
              right: `${100 - toPercent(range.max)}%`,
            }}
            title='Bevorzugter Bereich'
          />
        )}
        {hasValue && (
          <span
            className='absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-background bg-foreground shadow-sm'
            style={{ left: `${toPercent(value)}%` }}
          />
        )}
      </span>
    </span>
  );
};
