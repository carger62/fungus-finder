import type { OccurrenceSource } from "@fungus-finder/shared";

export const SOURCE_META: Record<
  OccurrenceSource,
  { label: string; emoji: string }
> = {
  inaturalist: { label: "iNaturalist", emoji: "🔬" },
  gbif: { label: "GBIF", emoji: "🍄" },
};
