import type {
  CellPrediction,
  Occurrence,
} from '@fungus-finder/shared/interfaces';
import type { UseQueryResult } from '@tanstack/react-query';
import 'leaflet/styles.css';
import { MapContainer } from 'react-leaflet';
import { FetchingIndicator } from './components/FetchingIndicator';
import { GeodataLayer } from './components/GeodataLayer';
import { OccurrenceMarkers } from './components/OccurrenceMarkers';
import { OsmTileLayer } from './components/OsmTileLayer';
import {
  MAP_BOUNDS,
  MAP_CENTER,
  MAP_MIN_ZOOM,
  MAP_ZOOM,
} from './utils/mapConfig.utils';

type MapProps = {
  queriesINaturalist: UseQueryResult<Occurrence[]>[];
  queriesGbif: UseQueryResult<Occurrence[]>[];
  // Not drawn yet, only shown in the fetching indicator
  queriesPrediction: UseQueryResult<CellPrediction[]>[];
};

export const Map = ({
  queriesINaturalist,
  queriesGbif,
  queriesPrediction,
}: MapProps) => {
  const occurrenceQueries = [...queriesINaturalist, ...queriesGbif];
  const occurrences = occurrenceQueries.flatMap((q) => q.data ?? []);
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
        <GeodataLayer />
        <OccurrenceMarkers occurrences={occurrences} />
      </MapContainer>
      {isFetching && <FetchingIndicator />}
    </div>
  );
};
