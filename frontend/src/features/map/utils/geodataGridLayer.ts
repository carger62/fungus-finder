import type { CellGeodata } from '@fungus-finder/shared/interfaces';
import type { Coords, DoneCallback, GridLayerOptions } from 'leaflet';
import { GridLayer } from 'leaflet';
import { createTileCanvas, drawCellsOnTile } from './gridtile.utils';

export interface GeodataGridLayerOptions extends GridLayerOptions {
  cells: CellGeodata[];
}

// Leaflet 2 extends layers via `extends GridLayer`; all drawing logic lives in gridTile.utils
export class GeodataGridLayer extends GridLayer<GeodataGridLayerOptions> {
  // Called by Leaflet for every newly visible tile; the result is cached until redraw()
  createTile(coords: Coords, done: DoneCallback): HTMLElement {
    const tileSize = this.getTileSize();
    const tile = createTileCanvas(tileSize);
    drawCellsOnTile(tile, this.options.cells, coords, tileSize);
    done(undefined, tile);
    return tile;
  }

  setCells(cells: CellGeodata[]) {
    this.options.cells = cells;
    // Cached tiles still show the old cells
    this.redraw();
  }
}
