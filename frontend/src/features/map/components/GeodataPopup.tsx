import type { CellGeodata } from '@fungus-finder/shared/interfaces';
import { GeodataDetail } from './GeodataDetail';

type GeodataPopupProps = {
  cell: CellGeodata;
};

export const GeodataPopup = ({ cell }: GeodataPopupProps) => (
  <div className='flex min-w-48 flex-col gap-2 text-sm'>
    <GeodataDetail geodata={cell} />
  </div>
);
