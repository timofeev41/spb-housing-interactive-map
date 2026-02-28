import { useState } from "react";
import Header from "./components/Header";
import MapView from "./components/MapView";
import CardList from "./components/CardList";
import "./App.css";

export default function App() {
  const [buildings, setBuildings] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [loading, setLoading] = useState(false);

  return (
    <div className="app">
      <Header />
      <div className="layout">
        <MapView
          buildings={buildings}
          selectedId={selectedId}
          onBuildingsLoad={setBuildings}
          onSelect={setSelectedId}
          loading={loading}
          setLoading={setLoading}
        />
        <CardList
          buildings={buildings}
          selectedId={selectedId}
          onSelect={setSelectedId}
          loading={loading}
        />
      </div>
    </div>
  );
}
