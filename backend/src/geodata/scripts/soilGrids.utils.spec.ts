import { readFileSync } from 'node:fs';
import type { SoilRaster } from './interfaces/geodata.interface';
import { sampleSoil, toSoilRaster } from './soilGrids.utils';

describe('sampleSoil', () => {
  // 2×2 pixels over 52–53°N, 13–14°E; row 0 is the north
  const raster: SoilRaster = {
    data: [55, 0, 62, 71],
    width: 2,
    height: 2,
    bbox: { minLat: 52, minLng: 13, maxLat: 53, maxLng: 14 },
  };

  it('converts the pixel value of the point to its unit', () => {
    expect(sampleSoil(raster, { lat: 52.9, lng: 13.1 })).toBe(5.5);
    expect(sampleSoil(raster, { lat: 52.1, lng: 13.9 })).toBe(7.1);
  });

  it('returns null for missing data and points outside the raster', () => {
    expect(sampleSoil(raster, { lat: 52.9, lng: 13.9 })).toBeNull();
    expect(sampleSoil(raster, { lat: 51.9, lng: 13.5 })).toBeNull();
  });
});

describe('toSoilRaster', () => {
  it('decodes a tiled, deflate-compressed SoilGrids GeoTIFF', async () => {
    const file = readFileSync(
      new URL('./fixtures/phh2o.sample.tif', import.meta.url),
    );
    const raster = await toSoilRaster(
      file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength),
    );

    expect(raster.width).toBe(44);
    expect(raster.height).toBe(42);
    expect(raster.bbox.minLng).toBeCloseTo(13.0, 5);
    expect(raster.bbox.maxLat).toBeCloseTo(52.45, 5);
    // Top-left pixel is pH 6.2 in the fixture, the 5th pixel in the row is water
    expect(sampleSoil(raster, { lat: 52.449, lng: 13.001 })).toBe(6.2);
    expect(sampleSoil(raster, { lat: 52.449, lng: 13.0102 })).toBeNull();
  });
});
