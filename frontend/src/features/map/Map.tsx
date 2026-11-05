import type { Occurrence } from "@fungus-finder/shared";
import type { UseQueryResult } from "@tanstack/react-query";

type MapProps = {
  queriesINaturalist: UseQueryResult<Occurrence[]>[];
  queriesGbif: UseQueryResult<Occurrence[]>[];
};

// Sum of all loaded points; queries still loading count as 0.
const countPoints = (queries: UseQueryResult<Occurrence[]>[]) =>
  queries.reduce((sum, q) => sum + (q.data?.length ?? 0), 0);

// Placeholder until the Leaflet map is added.
export const Map = ({ queriesINaturalist, queriesGbif }: MapProps) => (
  <p>
    Map: {countPoints(queriesINaturalist)} iNaturalist,{" "}
    {countPoints(queriesGbif)} GBIF points
  </p>
);
