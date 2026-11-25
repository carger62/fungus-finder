import { useState } from 'react';
import { Auth } from './auth/Auth';
import { Map } from './features/map/Map';
import { MushroomSelect } from './features/mushroomSelect/MushroomSelect';
import { useGetOccurrences } from './hooks/useGetOccurrences';
import { useGetPredictions } from './hooks/useGetPredictions';
import { Footer } from './layout/Footer';
import { NavBar } from './layout/NavBar';
import { SideBar } from './layout/SideBar';

export const App = () => {
  const [selectedNames, setSelectedNames] = useState<string[]>([]);
  const [isInspectMode, setIsInspectMode] = useState(false);

  const toggleName = (scientificName: string) => {
    setSelectedNames((prev) =>
      prev.includes(scientificName)
        ? prev.filter((n) => n !== scientificName)
        : [...prev, scientificName],
    );
  };

  const { queriesINaturalist, queriesGbif } = useGetOccurrences(selectedNames);
  const queriesPrediction = useGetPredictions(selectedNames, isInspectMode);

  return (
    <Auth>
      <div className='flex h-dvh flex-col'>
        <NavBar />
        <main className='flex min-h-0 flex-1'>
          <SideBar>
            <MushroomSelect
              selectedNames={selectedNames}
              toggleName={toggleName}
              isInspectMode={isInspectMode}
              onInspectModeChange={setIsInspectMode}
            />
          </SideBar>
          <div className='min-w-0 flex-1'>
            <Map
              queriesINaturalist={queriesINaturalist}
              queriesGbif={queriesGbif}
              queriesPrediction={queriesPrediction}
              isInspectMode={isInspectMode}
            />
          </div>
        </main>
        <Footer />
      </div>
    </Auth>
  );
};
