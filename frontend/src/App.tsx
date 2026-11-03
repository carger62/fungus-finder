import type { Mushroom } from "@fungus-score/shared";
import { useEffect, useState } from "react";
import { FungusSelector } from "./features/fungusSelector/FungusSelector";
import { Map } from "./features/map/Map";
import { NavBar } from "./layout/NavBar";
import { SideBar } from "./layout/SideBar";

function App() {
  const [mushrooms, setMushrooms] = useState<Mushroom[]>([]);

  useEffect(() => {
    fetch("/api/mushrooms")
      .then((res) => res.json() as Promise<Mushroom[]>)
      .then(setMushrooms)
      .catch(() => console.error("Backend not reachable"));
  }, []);

  useEffect(() => {
    console.log(mushrooms);
  }, [mushrooms]);

  return (
    <>
      <NavBar />
      <Map />
      <SideBar>
        <FungusSelector />
      </SideBar>
    </>
  );
}

export default App;
