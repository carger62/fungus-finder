import { useEffect, useState } from "react";
import "./App.css";
import { FungusSelector } from "./features/fungusSelector/FungusSelector";
import { Map } from "./features/map/Map";
import { NavBar } from "./layout/NavBar";
import { SideBar } from "./layout/SideBar";

function App() {
  const [apiMessage, setApiMessage] = useState("Loading…");

  useEffect(() => {
    fetch("/api")
      .then((res) => res.text())
      .then(setApiMessage)
      .catch(() => setApiMessage("Backend not reachable"));
  }, []);

  useEffect(() => {
    console.log(apiMessage);
  }, [apiMessage]);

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
