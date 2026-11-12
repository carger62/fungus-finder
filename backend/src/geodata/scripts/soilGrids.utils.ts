import type { LatLng } from '@fungus-finder/shared/interfaces';
import { fromArrayBuffer } from 'geotiff';
import {
  BRANDENBURG_BBOX,
  REQUEST_TIMEOUT_MS,
  SOILGRIDS_DEPTH,
  SOILGRIDS_LAYERS,
  SOILGRIDS_WCS_URL,
  SOIL_FACTOR,
  SOIL_NODATA,
} from './geodata.constants';
import type {
  SoilProperty,
  SoilRaster,
  SoilRasters,
} from './interfaces/geodata.interface';

const WGS84_WCS_CRS = 'http://www.opengis.net/def/crs/EPSG/0/4326';

export const toSoilRaster = async (
  buffer: ArrayBuffer,
): Promise<SoilRaster> => {
  const image = await (await fromArrayBuffer(buffer)).getImage();
  const rasters = await image.readRasters();
  const [minLng, minLat, maxLng, maxLat] = image.getBoundingBox();

  return {
    data: rasters[0] as ArrayLike<number>,
    width: image.getWidth(),
    height: image.getHeight(),
    bbox: { minLat, minLng, maxLat, maxLng },
  };
};

const wcsUrl = (layer: string): string => {
  const { minLat, minLng, maxLat, maxLng } = BRANDENBURG_BBOX;
  // mapserv needs the `map` parameter first and raw parentheses in SUBSET
  return (
    `${SOILGRIDS_WCS_URL}?map=/map/${layer}.map&SERVICE=WCS&VERSION=2.0.1` +
    `&REQUEST=GetCoverage&COVERAGEID=${layer}_${SOILGRIDS_DEPTH}&FORMAT=image/tiff` +
    `&SUBSET=long(${minLng},${maxLng})&SUBSET=lat(${minLat},${maxLat})` +
    `&SUBSETTINGCRS=${WGS84_WCS_CRS}&OUTPUTCRS=${WGS84_WCS_CRS}`
  );
};

const downloadRaster = async (layer: string): Promise<SoilRaster> => {
  const res = await fetch(wcsUrl(layer), {
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  if (!res.ok) {
    throw new Error(`SoilGrids ${layer} responded ${res.status}`);
  }
  return toSoilRaster(await res.arrayBuffer());
};

// One raster per property for all of Brandenburg; point queries take 25–80 s each
export const downloadSoilRasters = async (): Promise<SoilRasters> => {
  const entries = Object.entries(SOILGRIDS_LAYERS) as [SoilProperty, string][];
  const rasters = await Promise.all(
    entries.map(
      async ([property, layer]) =>
        [property, await downloadRaster(layer)] as const,
    ),
  );
  return Object.fromEntries(rasters) as SoilRasters;
};

// Value of the pixel that contains the point, converted to its unit
export const sampleSoil = (
  raster: SoilRaster,
  { lat, lng }: LatLng,
): number | null => {
  const { bbox, width, height, data } = raster;
  const col = Math.floor(
    ((lng - bbox.minLng) / (bbox.maxLng - bbox.minLng)) * width,
  );
  const row = Math.floor(
    ((bbox.maxLat - lat) / (bbox.maxLat - bbox.minLat)) * height,
  );
  if (col < 0 || col >= width || row < 0 || row >= height) {
    return null;
  }

  const value = data[row * width + col];
  if (value <= SOIL_NODATA) {
    return null;
  }
  return Number((value * SOIL_FACTOR).toFixed(1));
};
