import { useMushroomsByName } from "@/hooks/useMushroomsByName";
import type { Occurrence } from "@fungus-finder/shared";
import { OccurrenceMarker } from "./OccurrenceMarker";

type OccurrenceMarkersProps = {
  occurrences: Occurrence[];
};

export const OccurrenceMarkers = ({ occurrences }: OccurrenceMarkersProps) => {
  const mushroomsByName = useMushroomsByName();
  console.log(occurrences.length);
  return occurrences.map((o) => {
    const mushroom = mushroomsByName.get(o.scientificName);
    if (!mushroom) return null;

    return (
      <OccurrenceMarker
        key={`${o.source}-${o.scientificName}-${o.lat}-${o.lng}`}
        mushroom={mushroom}
        occurrence={o}
      />
    );
  });
};
