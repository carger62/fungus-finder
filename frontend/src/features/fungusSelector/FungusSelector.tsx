import type { Month } from "@fungus-finder/shared";
import { useQuery } from "@tanstack/react-query";
import { fetchMushrooms } from "../../api/mushrooms.api";

export const FungusSelector = () => {
  const { status, data, error } = useQuery({
    queryKey: ["mushrooms"],
    queryFn: fetchMushrooms,
  });

  const isInSeason = (season: Month[]) => {
    const sortedMonths = [...season].sort((a, b) => a - b);
    const startMonth = sortedMonths[0];
    const endMonth = sortedMonths[sortedMonths.length - 1];

    const curMonth = new Date().getMonth() + 1;

    if (!startMonth || !endMonth) return false;

    return curMonth >= startMonth && curMonth <= endMonth;
  };

  if (status === "pending") return <p>Loading…</p>;
  if (status === "error") return <p>Error: {error.message}</p>;

  return (
    <ul>
      {data.map((m) => (
        <li key={m.id}>
          {m.name} Is season:{isInSeason(m.season) ? "ja" : "nein"}
        </li>
      ))}
    </ul>
  );
};
