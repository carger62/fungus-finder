import type { LatLng } from '@fungus-finder/shared/interfaces';

export interface GridCell extends LatLng {
  id: string;
}

export interface BoundingBox {
  minLat: number;
  minLng: number;
  maxLat: number;
  maxLng: number;
}

// One biotope polygon of the CIR survey
export interface CirFeature {
  // 8 digit Brandenburg biotope code, e.g. 08480000 = Kiefernbestand
  code: string;
  text: string;
  areaM2: number;
  bbox: BoundingBox;
}

export interface SoilRaster {
  data: ArrayLike<number>;
  width: number;
  height: number;
  bbox: BoundingBox;
}

export type SoilProperty = 'phValue' | 'soc';

export type SoilRasters = Record<SoilProperty, SoilRaster>;
