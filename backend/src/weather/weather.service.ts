import type { WeatherStation } from '@fungus-finder/shared';
import { BadGatewayException, Injectable } from '@nestjs/common';

const BRIGHT_SKY_API = 'https://api.brightsky.dev';
// Center and radius around Berlin that cover Brandenburg
const SEARCH_AREA = { lat: 52.52, lon: 13.405, maxDistMeters: 150_000 };
const CACHE_TTL = 24 * 60 * 60 * 1000;
// Stations without a record in this window no longer send data
const ACTIVE_WITHIN_DAYS = 3;
const DAY_MS = 24 * 60 * 60 * 1000;

// Only the fields of a Bright Sky `/sources` entry that we use
interface BrightSkySource {
  id: number;
  observation_type: 'forecast' | 'current' | 'synop' | 'historical';
  wmo_station_id: string | null;
  station_name: string;
  lat: number;
  lon: number;
  last_record: string | null;
}

@Injectable()
export class WeatherService {
  private cache: { data: WeatherStation[]; ts: number } | null = null;

  async findStations(): Promise<WeatherStation[]> {
    if (this.cache && Date.now() - this.cache.ts < CACHE_TTL) {
      return this.cache.data;
    }

    const params = new URLSearchParams({
      lat: String(SEARCH_AREA.lat),
      lon: String(SEARCH_AREA.lon),
      max_dist: String(SEARCH_AREA.maxDistMeters),
    });

    const res = await fetch(`${BRIGHT_SKY_API}/sources?${params}`, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(15_000),
    });

    if (!res.ok) {
      throw new BadGatewayException(`Bright Sky responded ${res.status}`);
    }

    const { sources } = (await res.json()) as { sources: BrightSkySource[] };

    const activeSince = Date.now() - ACTIVE_WITHIN_DAYS * DAY_MS;
    const seenStationIds = new Set<string>();

    const activeStations = sources.filter((s) => {
      const isActive =
        s.last_record !== null &&
        new Date(s.last_record).getTime() >= activeSince;
      // Main stations have a 5 digit WMO id
      const isMainStation = s.wmo_station_id?.length === 5;

      if (
        s.observation_type === 'forecast' ||
        !isActive ||
        !isMainStation ||
        s.wmo_station_id === null
      ) {
        return false;
      }

      // A station has one entry per observation type; keep only the first
      // valid one. Registered after the checks, so an invalid entry can't
      // block the station's valid entry.
      if (seenStationIds.has(s.wmo_station_id)) {
        return false;
      }
      seenStationIds.add(s.wmo_station_id);

      return true;
    });

    // Bright Sky calls longitude `lon`, our types use `lng`
    const stations: WeatherStation[] = activeStations.map((s) => ({
      id: s.id,
      name: s.station_name,
      lat: s.lat,
      lng: s.lon,
    }));

    this.cache = { data: stations, ts: Date.now() };
    return stations;
  }
}
