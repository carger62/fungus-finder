import { useGetMushrooms } from '@/hooks/useGetMushrooms';
import { MushroomList } from './components/MushroomList';
import { MushroomListError } from './components/MushroomListError';
import { MushroomListSkeleton } from './components/MushroomListSkeleton';

type MushroomSelectProps = {
  selectedNames: string[];
  toggleName: (scientificName: string) => void;
};

export const MushroomSelect = ({
  selectedNames,
  toggleName,
}: MushroomSelectProps) => {
  const { data, error, status } = useGetMushrooms();

  if (status === 'pending') {
    return <MushroomListSkeleton />;
  }
  if (status === 'error') {
    return <MushroomListError message={error?.message} />;
  }

  return (
    <MushroomList
      mushrooms={data ?? []}
      selectedNames={selectedNames}
      toggleName={toggleName}
    />
  );
};
