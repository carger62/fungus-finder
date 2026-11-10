// In-memory cache value with the time it was stored
export interface CacheEntry<T> {
  data: T;
  ts: number;
}
