import type {
  MushroomPrediction,
  Occurrence,
} from '@fungus-finder/shared/interfaces';
import type { UseQueryResult } from '@tanstack/react-query';
import 'leaflet/styles.css';
import { MapContainer } from 'react-leaflet';
import { FetchingIndicator } from './components/FetchingIndicator';
import { GeodataLayer } from './components/GeodataLayer';
import { OccurrenceMarkers } from './components/OccurrenceMarkers';
import { OsmTileLayer } from './components/OsmTileLayer';
import { useMushroomsByName } from './hooks/useMushroomsByName';
import {
  MAP_BOUNDS,
  MAP_CENTER,
  MAP_MIN_ZOOM,
  MAP_ZOOM,
} from './utils/mapConfig.utils';
import type { MushroomScores } from './utils/prediction.utils';

type MapProps = {
  queriesINaturalist: UseQueryResult<Occurrence[]>[];
  queriesGbif: UseQueryResult<Occurrence[]>[];
  queriesPrediction: UseQueryResult<MushroomPrediction>[];
  isInspectMode: boolean;
};

export const Map = ({
  queriesINaturalist,
  queriesGbif,
  queriesPrediction,
  isInspectMode,
}: MapProps) => {
  const mushroomsByName = useMushroomsByName();

  const occurrenceQueries = [...queriesINaturalist, ...queriesGbif];
  const occurrences = occurrenceQueries.flatMap((q) => q.data ?? []);
  const predictions = queriesPrediction.flatMap(
    ({ data }): MushroomScores[] => {
      const mushroom = data && mushroomsByName.get(data.scientificName);
      return mushroom
        ? [{ mushroom, cells: data.cells, isInspectMode: data.isInspectMode }]
        : [];
    },
  );
  const isFetching = [...occurrenceQueries, ...queriesPrediction].some(
    (q) => q.isFetching,
  );

  return (
    // `isolate` keeps Leaflet's high z-indexes from covering dialogs/sheets
    <div className='relative isolate h-full w-full'>
      <MapContainer
        className='h-full w-full'
        center={MAP_CENTER}
        zoom={MAP_ZOOM}
        minZoom={MAP_MIN_ZOOM}
        maxBounds={MAP_BOUNDS}
        maxBoundsViscosity={1.0}
      >
        <OsmTileLayer />
        <GeodataLayer predictions={predictions} />
        <OccurrenceMarkers
          occurrences={occurrences}
          isInspectMode={isInspectMode}
        />
      </MapContainer>
      {isFetching && <FetchingIndicator />}
    </div>
  );
};
