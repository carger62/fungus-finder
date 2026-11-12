import { DetailItem } from '@/components/DetailItem';
import { DetailList } from '@/components/DetailList';
import { Separator } from '@/components/ui/Separator';
import type { CellGeodata } from '@fungus-finder/shared/interfaces';

type GeodataPopupProps = {
  cell: CellGeodata;
};

const EMPTY = '–';

export const GeodataPopup = ({ cell }: GeodataPopupProps) => (
  <div className='flex min-w-48 flex-col gap-2 text-sm'>
    <div className='flex flex-col'>
      <span className='font-medium'>Rasterzelle</span>
      <span className='text-muted-foreground text-xs'>
        {`${cell.lat.toFixed(3)}, ${cell.lng.toFixed(3)}`}
      </span>
    </div>
    <Separator />
    <DetailList>
      <DetailItem label='Gebiet' className='capitalize'>
        {cell.landType ?? EMPTY}
      </DetailItem>
      <DetailItem label='Bäume' className='capitalize'>
        {cell.treeSpecies.length > 0 ? cell.treeSpecies.join(', ') : EMPTY}
      </DetailItem>
      <DetailItem label='pH-Wert'>{cell.phValue ?? EMPTY}</DetailItem>
      <DetailItem label='Humus'>{cell.soc ?? EMPTY}</DetailItem>
      <DetailItem label='Wasser'>{`${cell.waterDistKm} km`}</DetailItem>
      <DetailItem label='Obstwiese'>{`${cell.orchardDistKm} km`}</DetailItem>
    </DetailList>
  </div>
);
