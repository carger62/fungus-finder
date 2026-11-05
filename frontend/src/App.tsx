import { Map } from "./features/map/Map";
import { useGetOccurrences } from "./features/mushroomSelect/hooks/useGetOccurrences";
import { MushroomSelect } from "./features/mushroomSelect/MushroomSelect";
import { NavBar } from "./layout/NavBar";
import { SideBar } from "./layout/SideBar";

function App() {
  const { selectedNames, toggleName, queriesINaturalist, queriesGbif } =
    useGetOccurrences();

  return (
    <>
      <NavBar />
      <Map queriesINaturalist={queriesINaturalist} queriesGbif={queriesGbif} />
      <SideBar>
        <MushroomSelect selectedNames={selectedNames} toggleName={toggleName} />
      </SideBar>
    </>
  );
}

export default App;
