import type { OccurrenceSource } from '@fungus-finder/shared/interfaces';
import { DivIcon } from 'leaflet';
import { SOURCE_META } from './sourceMeta.utils';

// One icon per color and source: the same instance lets react-leaflet skip
// setIcon, which would rebuild the marker's DOM element on every re-render
const iconCache = new Map<string, DivIcon>();

export const occurrenceIcon = (
  color: string,
  source: OccurrenceSource,
): DivIcon => {
  const key = `${color}-${source}`;
  const cached = iconCache.get(key);
  if (cached) {
    return cached;
  }

  const icon = new DivIcon({
    className: '',
    html: `<div class="flex size-6 items-center justify-center rounded-full border-2 text-xs shadow-md" style="background-color:${color}">${SOURCE_META[source].emoji}</div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });
  iconCache.set(key, icon);
  return icon;
};
