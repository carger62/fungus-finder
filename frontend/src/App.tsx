import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MushroomSelect } from "./features/mushroomSelect/MushroomSelect";
import { Map } from "./features/map/Map";
import { NavBar } from "./layout/NavBar";
import { SideBar } from "./layout/SideBar";
const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <NavBar />
      <Map />
      <SideBar>
        <MushroomSelect />
      </SideBar>
    </QueryClientProvider>
  );
}

export default App;
