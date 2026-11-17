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
import type { MushroomScores } from '../utils/prediction.utils';
import { isSamePrediction } from '../utils/prediction.utils';

// Same shape as react-leaflet's own TileLayerProps
type GeodataGridProps = GridLayerOptions &
  LayerProps & { cells: CellGeodata[]; predictions: MushroomScores[] };

export const GeodataGrid = createTileLayerComponent<
  GeodataGridLayer,
  GeodataGridProps
>(
  // Runs once on mount
  ({ cells, predictions, ...options }, context) => {
    const layer = new GeodataGridLayer({
      ...withPane(options, context),
      cells,
      predictions,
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
    if (!isSamePrediction(props.predictions, prevProps.predictions)) {
      layer.setPredictions(props.predictions);
    }
  },
);
