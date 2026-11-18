import { cn } from '@/lib/cn.utils';

type ScoreBarProps = {
  /** 0–1, clamped */
  value: number;
  label: string;
  /** Fill colour; defaults to a neutral tone */
  color?: string;
  className?: string;
};

export const ScoreBar = ({ value, label, color, className }: ScoreBarProps) => {
  const percent = Math.round(Math.min(1, Math.max(0, value)) * 100);

  return (
    <div
      role='meter'
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      className={cn(
        'h-1.5 w-full overflow-hidden rounded-full bg-muted',
        className,
      )}
    >
      <div
        className='h-full rounded-full bg-foreground/50'
        style={{ width: `${percent}%`, backgroundColor: color }}
      />
    </div>
  );
};
