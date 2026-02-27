import { useState } from "react";
import Header from "./components/Header";
import MapView from "./components/MapView";
import CardList from "./components/CardList";
import "./App.css";

export default function App() {
  const [selectedBuilding, setSelectedBuilding] = useState(null);

  return (
    <div className="app">
      <Header />
      <div className="layout">
        <MapView
          selectedBuilding={selectedBuilding}
          onBuildingSelect={setSelectedBuilding}
        />
        <CardList building={selectedBuilding} />
      </div>
    </div>
  );
}
