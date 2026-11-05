import type { Month } from "@fungus-finder/shared";
import { useGetMushrooms } from "../../hooks/useGetMushrooms";

type MushroomSelectProps = {
  selectedNames: string[];
  toggleName: (scientificName: string) => void;
};

export const MushroomSelect = ({
  selectedNames,
  toggleName,
}: MushroomSelectProps) => {
  const { data, error, status } = useGetMushrooms();
  const isInSeason = (season: Month[]) => {
    const sortedMonths = [...season].sort((a, b) => a - b);
    const startMonth = sortedMonths[0];
    const endMonth = sortedMonths[sortedMonths.length - 1];

    const curMonth = new Date().getMonth() + 1;

    if (!startMonth || !endMonth) return false;

    return curMonth >= startMonth && curMonth <= endMonth;
  };

  if (status === "pending") return <p>Loading…</p>;
  if (status === "error") return <p>Error: {error?.message}</p>;

  return (
    <ul>
      {data?.map((m) => (
        <li key={m.id}>
          <label>
            {m.name}
            <input
              type="checkbox"
              checked={selectedNames.includes(m.scientificName)}
              onChange={() => toggleName(m.scientificName)}
            />
          </label>
          <label> Is season:{isInSeason(m.season) ? "ja" : "nein"}</label>
        </li>
      ))}
    </ul>
  );
};
