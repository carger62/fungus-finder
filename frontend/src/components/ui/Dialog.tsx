import * as React from 'react';
import { cn } from 'cn';
import { Dialog as DialogPrimitive } from 'radix-ui';

import { Button } from '@/components/ui/Button';
import { XIcon } from 'lucide-react';

type DialogProps = React.ComponentProps<typeof DialogPrimitive.Root>;

export const Dialog = ({ ...props }: DialogProps) => (
  <DialogPrimitive.Root data-slot='dialog' {...props} />
);

type DialogTriggerProps = React.ComponentProps<typeof DialogPrimitive.Trigger>;

export const DialogTrigger = ({ ...props }: DialogTriggerProps) => (
  <DialogPrimitive.Trigger data-slot='dialog-trigger' {...props} />
);

type DialogOverlayProps = React.ComponentProps<typeof DialogPrimitive.Overlay>;

const DialogOverlay = ({ className, ...props }: DialogOverlayProps) => (
  <DialogPrimitive.Overlay
    data-slot='dialog-overlay'
    className={cn(
      'fixed inset-0 z-50 bg-black/10 duration-100 supports-backdrop-filter:backdrop-blur-xs data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0',
      className,
    )}
    {...props}
  />
);

type DialogContentProps = React.ComponentProps<
  typeof DialogPrimitive.Content
> & {
  showCloseButton?: boolean;
};

export const DialogContent = ({
  className,
  children,
  showCloseButton = true,
  ...props
}: DialogContentProps) => (
  <DialogPrimitive.Portal data-slot='dialog-portal'>
    <DialogOverlay />
    <DialogPrimitive.Content
      data-slot='dialog-content'
      className={cn(
        'fixed top-1/2 left-1/2 z-50 flex w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 flex-col gap-4 rounded-xl border bg-popover p-5 text-sm text-popover-foreground shadow-lg duration-200 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95',
        className,
      )}
      {...props}
    >
      {children}
      {showCloseButton && (
        <DialogPrimitive.Close data-slot='dialog-close' asChild>
          <Button
            variant='ghost'
            className='absolute top-3 right-3'
            size='icon-sm'
          >
            <XIcon />
            <span className='sr-only'>Schließen</span>
          </Button>
        </DialogPrimitive.Close>
      )}
    </DialogPrimitive.Content>
  </DialogPrimitive.Portal>
);

type DialogHeaderProps = React.ComponentProps<'div'>;

export const DialogHeader = ({ className, ...props }: DialogHeaderProps) => (
  <div
    data-slot='dialog-header'
    className={cn('flex flex-col gap-0.5 pr-8', className)}
    {...props}
  />
);

type DialogTitleProps = React.ComponentProps<typeof DialogPrimitive.Title>;

export const DialogTitle = ({ className, ...props }: DialogTitleProps) => (
  <DialogPrimitive.Title
    data-slot='dialog-title'
    className={cn(
      'font-heading text-base font-medium text-foreground',
      className,
    )}
    {...props}
  />
);

type DialogDescriptionProps = React.ComponentProps<
  typeof DialogPrimitive.Description
>;

export const DialogDescription = ({
  className,
  ...props
}: DialogDescriptionProps) => (
  <DialogPrimitive.Description
    data-slot='dialog-description'
    className={cn('text-sm text-muted-foreground', className)}
    {...props}
  />
);
