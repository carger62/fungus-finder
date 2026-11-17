import type { CellGeodata } from '@fungus-finder/shared/interfaces';
import { useState } from 'react';
import { Popup, useMapEvents } from 'react-leaflet';
import { useGetGeodata } from '../hooks/useGetGeodata';
import { cellIdAt } from '../utils/gridCell.utils';
import type { MushroomScores } from '../utils/prediction.utils';
import { GeodataGrid } from './GeodataGrid';
import { GeodataPopup } from './GeodataPopup';

type LatLng = {
  latlng: {
    lat: number;
    lng: number;
  };
};

type GeodataLayerProps = {
  predictions: MushroomScores[];
};

export const GeodataLayer = ({ predictions }: GeodataLayerProps) => {
  const { data: cells } = useGetGeodata();
  const [selectedCell, setSelectedCell] = useState<CellGeodata | null>(null);

  // A canvas can't report which box was hit, so the cell is computed from the click position.
  // Marker clicks don't bubble to the map, so marker popups are unaffected.
  useMapEvents({
    click: ({ latlng }: LatLng) => {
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
      <GeodataGrid cells={cells} predictions={predictions} />
      {selectedCell && (
        <Popup
          position={[selectedCell.lat, selectedCell.lng]}
          // Keeps state in sync when Leaflet closes the popup (× button, Esc)
          eventHandlers={{ remove: () => setSelectedCell(null) }}
        >
          <GeodataPopup cell={selectedCell} predictions={predictions} />
        </Popup>
      )}
    </>
  );
};
