import { cirUrlForCell, parseCirXml } from './cirWfs.utils';

describe('parseCirXml', () => {
  // One square of ~1.1 km × 0.7 km with a hole, one feature without geometry
  const xml = `<?xml version='1.0' encoding='UTF-8'?>
<wfs:FeatureCollection>
  <gml:featureMember>
    <app:btlncir_fl gml:id="btlncir_fl_1">
      <app:biotoptyp8>08480000</app:biotoptyp8>
      <app:biotoptyp8_t>Kiefernbestand (Deckungsgrad &lt; 10%) &amp; Co</app:biotoptyp8_t>
      <app:the_geom>
        <gml:MultiPolygon srsName="urn:ogc:def:crs:EPSG::4326">
          <gml:polygonMember>
            <gml:Polygon>
              <gml:exterior><gml:LinearRing>
                <gml:posList>52.00 13.00 52.01 13.00 52.01 13.01 52.00 13.01 52.00 13.00</gml:posList>
              </gml:LinearRing></gml:exterior>
              <gml:interior><gml:LinearRing>
                <gml:posList>52.002 13.002 52.004 13.002 52.004 13.004 52.002 13.004 52.002 13.002</gml:posList>
              </gml:LinearRing></gml:interior>
            </gml:Polygon>
          </gml:polygonMember>
        </gml:MultiPolygon>
      </app:the_geom>
    </app:btlncir_fl>
  </gml:featureMember>
  <gml:featureMember>
    <app:btlncir_fl gml:id="btlncir_fl_2">
      <app:biotoptyp8>09130000</app:biotoptyp8>
      <app:biotoptyp8_t>Acker</app:biotoptyp8_t>
    </app:btlncir_fl>
  </gml:featureMember>
</wfs:FeatureCollection>`;

  it('reads code, decoded text, area minus holes and the bounding box', () => {
    const features = parseCirXml(xml);

    expect(features).toHaveLength(1);
    const [f] = features;
    expect(f.code).toBe('08480000');
    expect(f.text).toBe('Kiefernbestand (Deckungsgrad < 10%) & Co');
    // 0.01° lat ≈ 1113 m, 0.01° lng ≈ 685 m → ~762,000 m², minus a 0.002° hole (~30,500 m²)
    expect(f.areaM2).toBeGreaterThan(720_000);
    expect(f.areaM2).toBeLessThan(740_000);
    expect(f.bbox).toEqual({
      minLat: 52,
      minLng: 13,
      maxLat: 52.01,
      maxLng: 13.01,
    });
  });

  it('returns nothing for an empty collection', () => {
    expect(parseCirXml('<wfs:FeatureCollection/>')).toEqual([]);
  });
});

describe('cirUrlForCell', () => {
  it('asks for the cell box in WGS84 with only the needed properties', () => {
    const url = cirUrlForCell({ lat: 52.4, lng: 13.06 });

    expect(url).toContain(
      'BBOX=52.3875%2C13.0425%2C52.4125%2C13.0775%2Curn%3Aogc%3Adef%3Acrs%3AEPSG%3A%3A4326',
    );
    expect(url).toContain('PROPERTYNAME=biotoptyp8%2Cbiotoptyp8_t%2Cthe_geom');
    expect(url).toContain('SRSNAME=urn%3Aogc%3Adef%3Acrs%3AEPSG%3A%3A4326');
  });
});
