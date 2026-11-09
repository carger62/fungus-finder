import { useId } from 'react';
import { cn } from 'cn';
import { Switch as SwitchPrimitive } from 'radix-ui';
import { Label } from './Label';

type SwitchProps = {
  label: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  className?: string;
};

export const Switch = ({
  label,
  checked,
  onCheckedChange,
  className,
}: SwitchProps) => {
  // Unique id so multiple switches don't share the same label target
  const id = useId();

  return (
    <div className={cn('flex items-center gap-3', className)}>
      <SwitchPrimitive.Root
        id={id}
        data-slot='switch'
        checked={checked}
        onCheckedChange={onCheckedChange}
        className='peer inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border border-transparent shadow-xs transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-primary data-[state=unchecked]:bg-input dark:data-[state=unchecked]:bg-input/80'
      >
        <SwitchPrimitive.Thumb
          data-slot='switch-thumb'
          className='pointer-events-none block size-4 rounded-full bg-background shadow-sm ring-0 transition-transform data-[state=checked]:translate-x-4 data-[state=unchecked]:translate-x-0.5 dark:data-[state=checked]:bg-primary-foreground dark:data-[state=unchecked]:bg-foreground'
        />
      </SwitchPrimitive.Root>
      <Label htmlFor={id}>{label}</Label>
    </div>
  );
};
