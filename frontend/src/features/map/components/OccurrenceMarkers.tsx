import type { Occurrence } from '@fungus-finder/shared/interfaces';
import { useMushroomsByName } from '../hooks/useMushroomsByName';
import { OccurrenceMarker } from './OccurrenceMarker';

type OccurrenceMarkersProps = {
  occurrences: Occurrence[];
  isInspectMode: boolean;
};

export const OccurrenceMarkers = ({
  occurrences,
  isInspectMode,
}: OccurrenceMarkersProps) => {
  const mushroomsByName = useMushroomsByName();

  return occurrences.map((o) => {
    const mushroom = mushroomsByName.get(o.scientificName);
    if (!mushroom) {
      return null;
    }

    return (
      <OccurrenceMarker
        key={`${o.source}-${o.scientificName}-${o.lat}-${o.lng}`}
        mushroom={mushroom}
        occurrence={o}
        // A primitive, so markers only re-render when the mode is toggled
        isInspectMode={isInspectMode}
      />
    );
  });
};
