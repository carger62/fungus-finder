export interface WeatherStation {
  /** Bright Sky source id (historical, else current, else synop) */
  id: number;
  name: string;
  lat: number;
  lng: number;
}
