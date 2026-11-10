import { Map } from './features/map/Map';
import { MushroomSelect } from './features/mushroomSelect/MushroomSelect';
import { useGetOccurrences } from './hooks/useGetOccurrences';
import { NavBar } from './layout/NavBar';
import { SideBar } from './layout/SideBar';

export const App = () => {
  const { selectedNames, toggleName, queriesINaturalist, queriesGbif } =
    useGetOccurrences();

  return (
    <div className='flex h-dvh flex-col'>
      <NavBar />
      <main className='flex min-h-0 flex-1'>
        <SideBar>
          <MushroomSelect
            selectedNames={selectedNames}
            toggleName={toggleName}
          />
        </SideBar>
        <div className='min-w-0 flex-1'>
          <Map
            queriesINaturalist={queriesINaturalist}
            queriesGbif={queriesGbif}
          />
        </div>
      </main>
    </div>
  );
};
