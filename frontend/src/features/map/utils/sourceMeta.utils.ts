import type { OccurrenceSource } from '@fungus-finder/shared/interfaces';

interface SourceMeta {
  label: string;
  emoji: string;
}

export const SOURCE_META: Record<OccurrenceSource, SourceMeta> = {
  inaturalist: { label: 'iNaturalist', emoji: '🔬' },
  gbif: { label: 'GBIF', emoji: '🍄' },
};
