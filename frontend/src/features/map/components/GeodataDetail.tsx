import { DetailItem } from '@/components/DetailItem';
import { DetailList } from '@/components/DetailList';
import { Badge } from '@/components/ui/Badge';
import { Collapsible, CollapsibleContent } from '@/components/ui/Collapsible';
import { InfoToggleButton } from '@/features/mushroomSelect/components/InfoToggleButton';
import { TreeBadges } from '@/features/mushroomSelect/components/TreeBadges';
import { LAND_TYPE_LABELS } from '@/features/mushroomSelect/utils/labels.utils';
import type { CellGeodata } from '@fungus-finder/shared/interfaces';
import {
  EMPTY_VALUE,
  formatDistance,
  formatNumber,
} from '../utils/format.utils';
import { PhScale } from './PhScale';

type GeodataDetailProps = {
  geodata: CellGeodata;
};

export const GeodataDetail = ({ geodata }: GeodataDetailProps) => {
  const { landType, treeSpecies, phValue, soc } = geodata;

  return (
    <Collapsible className='flex flex-col gap-1.5'>
      <div className='flex items-center gap-2'>
        <span className='flex-1 font-medium'>Rasterzelle</span>
        <span className='text-xs text-muted-foreground tabular-nums'>
          {`${geodata.lat.toFixed(3)}, ${geodata.lng.toFixed(3)}`}
        </span>
        <InfoToggleButton label='Standortdaten der Rasterzelle' />
      </div>
      <CollapsibleContent>
        <DetailList>
          <DetailItem label='Gebiet'>
            {landType ? (
              <Badge variant='outline'>{LAND_TYPE_LABELS[landType]}</Badge>
            ) : (
              EMPTY_VALUE
            )}
          </DetailItem>
          <DetailItem label='Bäume'>
            {treeSpecies.length > 0 ? (
              <TreeBadges trees={treeSpecies} primaryTrees={[]} />
            ) : (
              EMPTY_VALUE
            )}
          </DetailItem>
          <DetailItem label='pH-Wert'>
            {phValue === null ? EMPTY_VALUE : <PhScale value={phValue} />}
          </DetailItem>
          <DetailItem label='Humus' className='tabular-nums'>
            {soc === null ? EMPTY_VALUE : `${formatNumber(soc)} g/kg`}
          </DetailItem>
          <DetailItem label='Gewässer'>
            {formatDistance(geodata.waterDistKm)}
          </DetailItem>
          <DetailItem label='Obstwiese'>
            {formatDistance(geodata.orchardDistKm)}
          </DetailItem>
        </DetailList>
      </CollapsibleContent>
    </Collapsible>
  );
};
