import type { LatLng } from '@fungus-finder/shared/interfaces';
import {
  GRID_CELL_HEIGHT,
  GRID_CELL_WIDTH,
} from '@fungus-finder/shared/constants';
import {
  CIR_FEATURE_TYPE,
  CIR_WFS_URL,
  MAX_FEATURES,
  REQUEST_TIMEOUT_MS,
  RETRIES,
  RETRY_DELAY_MS,
  WGS84_CRS,
} from './geodata.constants';
import { boundingBoxOf, parsePosList, ringAreaM2 } from './geometry.utils';
import type { CirFeature } from './interfaces/geodata.interface';

const FEATURE_MEMBER_RE = /<gml:featureMember>([\s\S]*?)<\/gml:featureMember>/g;
// Each polygon has one exterior ring and any number of interior rings (holes)
const RING_RE =
  /<gml:(exterior|interior)>[\s\S]*?<gml:posList>([^<]*)<\/gml:posList>/g;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const decodeXmlEntities = (text: string): string =>
  text
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&');

const readTag = (xml: string, tag: string): string | null => {
  const match = xml.match(new RegExp(`<app:${tag}>([^<]*)</app:${tag}>`));
  return match ? decodeXmlEntities(match[1]).trim() : null;
};

export const fetchXml = async (url: string): Promise<string> => {
  for (let attempt = 1; attempt <= RETRIES; attempt++) {
    try {
      const res = await fetch(url, {
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      return await res.text();
    } catch (err) {
      if (attempt === RETRIES) {
        throw err;
      }
      await sleep(RETRY_DELAY_MS * attempt);
    }
  }
  throw new Error('unreachable');
};

// The biotope polygons that touch the cell's box, with only the fields we need
export const cirUrlForCell = ({ lat, lng }: LatLng): string => {
  const cellBox = [
    lat - GRID_CELL_HEIGHT / 2,
    lng - GRID_CELL_WIDTH / 2,
    lat + GRID_CELL_HEIGHT / 2,
    lng + GRID_CELL_WIDTH / 2,
  ]
    .map((v) => v.toFixed(4))
    .join(',');

  const params = new URLSearchParams({
    SERVICE: 'WFS',
    VERSION: '1.1.0',
    REQUEST: 'GetFeature',
    TYPENAME: CIR_FEATURE_TYPE,
    PROPERTYNAME: 'biotoptyp8,biotoptyp8_t,the_geom',
    SRSNAME: WGS84_CRS,
    MAXFEATURES: String(MAX_FEATURES),
    BBOX: `${cellBox},${WGS84_CRS}`,
  });
  return `${CIR_WFS_URL}?${params}`;
};

const parseFeature = (member: string): CirFeature | null => {
  const code = readTag(member, 'biotoptyp8');
  const text = readTag(member, 'biotoptyp8_t');
  if (!code || !text) {
    return null;
  }

  let areaM2 = 0;
  const outline: LatLng[] = [];
  for (const [, ringKind, posList] of member.matchAll(RING_RE)) {
    const ring = parsePosList(posList);
    if (ringKind === 'exterior') {
      areaM2 += ringAreaM2(ring);
      outline.push(...ring);
    } else {
      areaM2 -= ringAreaM2(ring);
    }
  }
  if (outline.length === 0) {
    return null;
  }

  return {
    code,
    text,
    areaM2: Math.max(areaM2, 0),
    bbox: boundingBoxOf(outline),
  };
};

export const parseCirXml = (xml: string): CirFeature[] => {
  const features: CirFeature[] = [];
  for (const [, member] of xml.matchAll(FEATURE_MEMBER_RE)) {
    const feature = parseFeature(member);
    if (feature) {
      features.push(feature);
    }
  }
  return features;
};

export const fetchCirFeatures = async (cell: LatLng): Promise<CirFeature[]> =>
  parseCirXml(await fetchXml(cirUrlForCell(cell)));
