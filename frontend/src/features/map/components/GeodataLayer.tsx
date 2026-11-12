import type { CellGeodata } from '@fungus-finder/shared/interfaces';
import { useState } from 'react';
import { Popup, useMap, useMapEvents } from 'react-leaflet';
import { useGetGeodata } from '../hooks/useGetGeodata';
import { cellIdAt, GRID_MIN_ZOOM } from '../utils/gridCell.utils';
import { GeodataGrid } from './GeodataGrid';
import { GeodataPopup } from './GeodataPopup';

type LatLng = {
  latlng: {
    lat: number;
    lng: number;
  };
};

export const GeodataLayer = () => {
  const map = useMap();
  const { data: cells } = useGetGeodata();
  const [selectedCell, setSelectedCell] = useState<CellGeodata | null>(null);

  // A canvas can't report which box was hit, so the cell is computed from the click position.
  // Marker clicks don't bubble to the map, so marker popups are unaffected.
  useMapEvents({
    click: ({ latlng }: LatLng) => {
      if (map.getZoom() < GRID_MIN_ZOOM) {
        return;
      }
      const cellId = cellIdAt(latlng);
      const cell = cells?.find((c) => c.id === cellId);
      // Clicks outside Brandenburg produce an unknown id, so no popup opens
      setSelectedCell(cell ?? null);
    },
  });

  if (!cells) {
    return null;
  }

  return (
    <>
      <GeodataGrid cells={cells} />
      {selectedCell && (
        <Popup
          position={[selectedCell.lat, selectedCell.lng]}
          // Keeps state in sync when Leaflet closes the popup (× button, Esc)
          eventHandlers={{ remove: () => setSelectedCell(null) }}
        >
          <GeodataPopup cell={selectedCell} />
        </Popup>
      )}
    </>
  );
};
