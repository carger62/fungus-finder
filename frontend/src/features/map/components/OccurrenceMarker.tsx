import type { Mushroom, Occurrence } from '@fungus-finder/shared/interfaces';
import { memo, useMemo } from 'react';
import { Marker, Popup } from 'react-leaflet';
import { occurrenceIcon } from '../utils/occurrenceIcon.utils';
import { OccurrencePopup } from './OccurrencePopup';

type OccurrenceMarkerProps = {
  mushroom: Mushroom;
  occurrence: Occurrence;
  isInspectMode: boolean;
};

const OccurrenceMarkerComponent = ({
  mushroom,
  occurrence,
  isInspectMode,
}: OccurrenceMarkerProps) => {
  const { lat, lng } = occurrence;
  // Stable position, so a re-render doesn't call setLatLng
  const position = useMemo<[number, number]>(() => [lat, lng], [lat, lng]);

  return (
    <Marker
      position={position}
      icon={occurrenceIcon(mushroom.color, occurrence.source)}
    >
      <Popup>
        <OccurrencePopup
          mushroom={mushroom}
          occurrence={occurrence}
          isInspectMode={isInspectMode}
        />
      </Popup>
    </Marker>
  );
};

// Memoized: props are stable references (query data + memoized mushroom map)
// and a boolean, so markers are skipped when other species are toggled or
// predictions load; they only re-render when the inspect mode changes.
export const OccurrenceMarker = memo(OccurrenceMarkerComponent);
