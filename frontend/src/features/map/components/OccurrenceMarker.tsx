import type { Mushroom, Occurrence } from '@fungus-finder/shared/interfaces';
import { memo } from 'react';
import { Marker, Popup } from 'react-leaflet';
import { occurrenceIcon } from '../utils/occurrenceIcon.utils';
import { OccurrencePopup } from './OccurrencePopup';

type OccurrenceMarkerProps = {
  mushroom: Mushroom;
  occurrence: Occurrence;
};

const OccurrenceMarkerComponent = ({
  mushroom,
  occurrence,
}: OccurrenceMarkerProps) => (
  <Marker
    position={[occurrence.lat, occurrence.lng]}
    icon={occurrenceIcon(mushroom.color, occurrence.source)}
  >
    <Popup>
      <OccurrencePopup mushroom={mushroom} occurrence={occurrence} />
    </Popup>
  </Marker>
);

// Memoized: props are stable references (query data + memoized mushroom map),
// so markers are skipped when other species are toggled.
export const OccurrenceMarker = memo(OccurrenceMarkerComponent);
