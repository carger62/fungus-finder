import { useQuery } from "@tanstack/react-query";
import { fetchMushrooms } from "../api/mushrooms.api";

export const useGetMushrooms = () => {
  const { data, error, status } = useQuery({
    queryKey: ["mushrooms"],
    queryFn: fetchMushrooms,
  });
  return { data, error, status };
};
