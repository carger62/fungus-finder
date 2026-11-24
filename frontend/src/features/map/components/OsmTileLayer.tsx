import { TileLayer } from 'react-leaflet';

export const OsmTileLayer = () => (
  <TileLayer
    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    // OSMF tile policy: use this exact host, the a/b/c subdomains may be withdrawn
    url='https://tile.openstreetmap.org/{z}/{x}/{y}.png'
  />
);
