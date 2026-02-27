import { useState } from "react";
import {
  MapContainer,
  TileLayer,
  Polygon,
  Tooltip,
  useMapEvents,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import "./MapView.css";

const CENTER = [59.991802, 30.30702];
const ZOOM = 18;

async function fetchBuilding(lat, lng) {
  const query = `[out:json];way(around:20,${lat},${lng})[building];out geom tags;`;
  const res = await fetch("https://overpass-api.de/api/interpreter", {
    method: "POST",
    body: query,
  });
  const data = await res.json();
  if (!data.elements || data.elements.length === 0) return null;
  const el = data.elements[0];
  return {
    polygon: el.geometry.map((n) => [n.lat, n.lon]),
    tags: el.tags || {},
  };
}

function MapClickHandler({ onBuildingSelect, setLoading }) {
  useMapEvents({
    click: async (e) => {
      setLoading(true);
      try {
        const building = await fetchBuilding(e.latlng.lat, e.latlng.lng);
        onBuildingSelect(building);
      } finally {
        setLoading(false);
      }
    },
  });
  return null;
}

export default function MapView({ selectedBuilding, onBuildingSelect }) {
  const [loading, setLoading] = useState(false);

  return (
    <div className="map-wrapper">
      {loading && <div className="map-loader">Загрузка...</div>}
      <MapContainer center={CENTER} zoom={ZOOM} className="leaflet-map">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapClickHandler
          onBuildingSelect={onBuildingSelect}
          setLoading={setLoading}
        />
        {selectedBuilding && (
          <Polygon
            positions={selectedBuilding.polygon}
            pathOptions={{
              color: "#ff0000",
              weight: 3,
              fillOpacity: 0.15,
              fillColor: "#ff0000",
            }}
          >
            <Tooltip sticky>
              {[
                selectedBuilding.tags["addr:street"],
                selectedBuilding.tags["addr:housenumber"],
              ]
                .filter(Boolean)
                .join(", ") || "Здание"}
            </Tooltip>
          </Polygon>
        )}
      </MapContainer>
    </div>
  );
}
