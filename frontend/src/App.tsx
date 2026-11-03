import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { FungusSelector } from "./features/fungusSelector/FungusSelector";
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
        <FungusSelector />
      </SideBar>
    </QueryClientProvider>
  );
}

export default App;
