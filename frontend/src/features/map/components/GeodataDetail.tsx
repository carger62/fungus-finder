import { DetailItem } from '@/components/DetailItem';
import { DetailList } from '@/components/DetailList';
import { Separator } from '@/components/ui/Separator';
import type { CellGeodata } from '@fungus-finder/shared/interfaces';

type GeodataDetailProps = {
  geodata: CellGeodata;
};

const EMPTY = '–';

export const GeodataDetail = ({ geodata }: GeodataDetailProps) => {
  return (
    <>
      {' '}
      <div className='flex flex-col'>
        <span className='font-medium'>Rasterzelle</span>
        <span className='text-muted-foreground text-xs'>
          {`${geodata.lat.toFixed(3)}, ${geodata.lng.toFixed(3)}`}
        </span>
      </div>
      <Separator />
      <DetailList>
        <DetailItem label='Gebiet' className='capitalize'>
          {geodata.landType ?? EMPTY}
        </DetailItem>
        <DetailItem label='Bäume' className='capitalize'>
          {geodata.treeSpecies.length > 0
            ? geodata.treeSpecies.join(', ')
            : EMPTY}
        </DetailItem>
        <DetailItem label='pH-Wert'>{geodata.phValue ?? EMPTY}</DetailItem>
        <DetailItem label='Humus'>{geodata.soc ?? EMPTY}</DetailItem>
        <DetailItem label='Wasser'>{`${geodata.waterDistKm} km`}</DetailItem>
        <DetailItem label='Obstwiese'>{`${geodata.orchardDistKm} km`}</DetailItem>
      </DetailList>
    </>
  );
};
