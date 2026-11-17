/** Weather of one grid cell, each field from the nearest station that measures it */
export interface CellWeather {
  /** Source id of the station for temperature and humidity; null if none has data */
  tempStationId: number | null;
  tempMean7d: number | null;
  tempMin7d: number | null;
  humidityMean7d: number | null;
  /** Source id of the station for rain; null if none has data */
  precipStationId: number | null;
  precipLagged: number | null;
}
