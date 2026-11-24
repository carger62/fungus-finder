import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/Dialog';

type LegalDialogProps = {
  title: string;
  description: string;
  children: React.ReactNode;
};

export const LegalDialog = ({
  title,
  description,
  children,
}: LegalDialogProps) => (
  <Dialog>
    <DialogTrigger className='cursor-pointer hover:text-foreground hover:underline'>
      {title}
    </DialogTrigger>
    <DialogContent className='max-h-[85dvh]'>
      <DialogHeader>
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>{description}</DialogDescription>
      </DialogHeader>
      {/* Long legal text scrolls inside the dialog, the header stays visible */}
      <div className='-mx-5 flex min-h-0 flex-col gap-4 overflow-y-auto px-5'>
        {children}
      </div>
    </DialogContent>
  </Dialog>
);
