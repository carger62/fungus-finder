import type { OccurrenceSource } from '@fungus-finder/shared/interfaces';
import { DivIcon } from 'leaflet';
import { SOURCE_META } from './sourceMeta.utils';

export const occurrenceIcon = (color: string, source: OccurrenceSource) =>
  new DivIcon({
    className: '',
    html: `<div class="flex size-6 items-center justify-center rounded-full border-2 text-xs shadow-md" style="background-color:${color}">${SOURCE_META[source].emoji}</div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });
