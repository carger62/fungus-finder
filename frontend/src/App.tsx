import { useState } from 'react';
import { Switch } from './components/ui/Switch';
import { Map } from './features/map/Map';
import { MushroomSelect } from './features/mushroomSelect/MushroomSelect';
import { useGetOccurrences } from './hooks/useGetOccurrences';
import { NavBar } from './layout/NavBar';
import { SideBar } from './layout/SideBar';

export const App = () => {
  const { selectedNames, toggleName, queriesINaturalist, queriesGbif } =
    useGetOccurrences();

  const [showWeatherStations, setShowWeatherStations] = useState(false);

  return (
    <div className='flex h-dvh flex-col'>
      <NavBar />
      <main className='flex min-h-0 flex-1'>
        <SideBar>
          <Switch
            label='Wetterstationen anzeigen'
            checked={showWeatherStations}
            onCheckedChange={setShowWeatherStations}
          />
          <MushroomSelect
            selectedNames={selectedNames}
            toggleName={toggleName}
          />
        </SideBar>
        <div className='min-w-0 flex-1'>
          <Map
            showWeatherStations={showWeatherStations}
            queriesINaturalist={queriesINaturalist}
            queriesGbif={queriesGbif}
          />
        </div>
      </main>
    </div>
  );
};
