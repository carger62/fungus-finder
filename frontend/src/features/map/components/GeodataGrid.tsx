import type { CellGeodata } from '@fungus-finder/shared/interfaces';
import type { LayerProps } from '@react-leaflet/core';
import {
  createElementObject,
  createTileLayerComponent,
  updateGridLayer,
  withPane,
} from '@react-leaflet/core';
import type { GridLayerOptions } from 'leaflet';
import { GeodataGridLayer } from '../utils/geodataGridLayer';
import { GRID_MIN_ZOOM } from '../utils/gridCell.utils';

// Same shape as react-leaflet's own TileLayerProps
type GeodataGridProps = GridLayerOptions &
  LayerProps & { cells: CellGeodata[] };

export const GeodataGrid = createTileLayerComponent<
  GeodataGridLayer,
  GeodataGridProps
>(
  // Runs once on mount
  ({ cells, ...options }, context) => {
    const layer = new GeodataGridLayer({
      minZoom: GRID_MIN_ZOOM,
      ...withPane(options, context),
      cells,
    });
    return createElementObject(layer, context);
  },
  // Runs after every re-render of the parent
  (layer, props, prevProps) => {
    updateGridLayer(layer, props, prevProps);
    // Query data keeps its reference until it really changes, so this avoids needless redraws
    if (props.cells !== prevProps.cells) {
      layer.setCells(props.cells);
    }
  },
);
