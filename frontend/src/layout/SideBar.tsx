import { ListFilter } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { ScrollArea } from '@/components/ui/ScrollArea';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/Sheet';

type SideBarProps = {
  children: React.ReactNode;
};

const TITLE = 'Pilze';
const DESCRIPTION = 'Wähle Arten aus, um ihre Fundorte zu sehen.';

export const SideBar = ({ children }: SideBarProps) => (
  <>
    {/* Desktop: fixed column next to the map */}
    <aside className='hidden w-80 shrink-0 flex-col border-r md:flex lg:w-96'>
      <div className='flex flex-col gap-1 p-4'>
        <h2 className='font-heading text-base font-medium'>{TITLE}</h2>
        <p className='text-sm text-muted-foreground'>{DESCRIPTION}</p>
      </div>
      <ScrollArea className='min-h-0 flex-1 px-4 pb-4'>{children}</ScrollArea>
    </aside>

    {/* Mobile: button over the map that opens a bottom sheet */}
    <Sheet>
      <SheetTrigger asChild>
        <Button
          size='lg'
          // Sits above the footer, which would otherwise be covered on phones
          className='fixed bottom-14 left-1/2 z-10 -translate-x-1/2 shadow-lg md:hidden'
        >
          <ListFilter />
          Pilze auswählen
        </Button>
      </SheetTrigger>
      <SheetContent side='bottom' className='max-h-[80dvh] md:hidden'>
        <SheetHeader>
          <SheetTitle>{TITLE}</SheetTitle>
          <SheetDescription>{DESCRIPTION}</SheetDescription>
        </SheetHeader>
        <div className='min-h-0 overflow-y-auto px-4 pb-4'>{children}</div>
      </SheetContent>
    </Sheet>
  </>
);
