import type { CellGeodata } from '@fungus-finder/shared/interfaces';
import type { Coords, GridLayerOptions } from 'leaflet';
import { GridLayer } from 'leaflet';
import { createTileCanvas, drawCellsOnTile } from './gridTile.utils';
import type { MushroomScores } from './prediction.utils';

export interface GeodataGridLayerOptions extends GridLayerOptions {
  cells: CellGeodata[];
  predictions: MushroomScores[];
}

// Leaflet 2 extends layers via `extends GridLayer`; all drawing logic lives in gridTile.utils
export class GeodataGridLayer extends GridLayer<GeodataGridLayerOptions> {
  // Called by Leaflet for every newly visible tile; the result is cached until redraw().
  // No `done` parameter: Leaflet then marks the tile as ready itself. Calling done()
  // synchronously runs before the tile is registered, so it stays `visibility: hidden`.
  createTile(coords: Coords): HTMLElement {
    const tileSize = this.getTileSize();
    const tile = createTileCanvas(tileSize);
    drawCellsOnTile(
      tile,
      this.options.cells,
      this.options.predictions,
      coords,
      tileSize,
    );
    return tile;
  }

  setCells(cells: CellGeodata[]) {
    this.options.cells = cells;
    // Cached tiles still show the old cells
    this.redraw();
  }

  setPredictions(predictions: MushroomScores[]) {
    this.options.predictions = predictions;
    this.redraw();
  }
}
