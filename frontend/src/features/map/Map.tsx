import type { Occurrence } from '@fungus-finder/shared';
import type { UseQueryResult } from '@tanstack/react-query';
import 'leaflet/styles.css';
import { MapContainer } from 'react-leaflet';
import { FetchingIndicator } from './components/FetchingIndicator';
import { OccurrenceMarkers } from './components/OccurrenceMarkers';
import { OsmTileLayer } from './components/OsmTileLayer';
import { WeatherStationMarkers } from './components/WeatherStationMarkers';
import {
  MAP_BOUNDS,
  MAP_CENTER,
  MAP_MIN_ZOOM,
  MAP_ZOOM,
} from './utils/mapConfig.utils';

type MapProps = {
  queriesINaturalist: UseQueryResult<Occurrence[]>[];
  queriesGbif: UseQueryResult<Occurrence[]>[];
  showWeatherStations: boolean;
};

export const Map = ({
  queriesINaturalist,
  queriesGbif,
  showWeatherStations,
}: MapProps) => {
  const queries = [...queriesINaturalist, ...queriesGbif];
  const occurrences = queries.flatMap((q) => q.data ?? []);
  const isFetching = queries.some((q) => q.isFetching);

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
        <OccurrenceMarkers occurrences={occurrences} />
        {showWeatherStations && <WeatherStationMarkers />}
      </MapContainer>
      {isFetching && <FetchingIndicator />}
    </div>
  );
};
