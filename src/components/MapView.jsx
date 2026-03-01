import { useEffect, useRef } from "react";
import { MapContainer, TileLayer, Polygon, Tooltip, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import "./MapView.css";

const CENTER = [59.991802, 30.30702];
const ZOOM = 18;
const MIN_ZOOM = 16;

async function fetchBuildingsInBounds(bounds) {
  const sw = bounds.getSouthWest();
  const ne = bounds.getNorthEast();
  const query = `[out:json][timeout:15];way(${sw.lat},${sw.lng},${ne.lat},${ne.lng})[building~"^(apartments|residential)$"];out geom tags;`;
  const res = await fetch("https://overpass-api.de/api/interpreter", {
    method: "POST",
    body: query,
  });
  const data = await res.json();
  return (data.elements || []).map((el) => ({
    id: el.id,
    polygon: (el.geometry || []).map((n) => [n.lat, n.lon]),
    tags: el.tags || {},
  }));
}

function MapEventsHandler({ onBuildingsLoad, setLoading }) {
  const debounceRef = useRef(null);

  const load = async (map) => {
    if (map.getZoom() < MIN_ZOOM) {
      onBuildingsLoad([]);
      return;
    }
    setLoading(true);
    try {
      const buildings = await fetchBuildingsInBounds(map.getBounds());
      onBuildingsLoad(buildings);
    } catch {
      // keep previous buildings on error
    } finally {
      setLoading(false);
    }
  };

  const map = useMapEvents({
    moveend: () => {
      clearTimeout(debounceRef.current);
debounceRef.current = setTimeout(() => load(map), 1000);
      },
      zoomend: () => {
        clearTimeout(debounceRef.current);
        debounceRef.current = setTimeout(() => load(map), 1000);
    },
  });

  // Initial load on mount
  useEffect(() => {
    load(map);
    return () => clearTimeout(debounceRef.current);
  }, []);

  return null;
}

function buildingTitle(tags) {
  return [tags["addr:street"], tags["addr:housenumber"]]
    .filter(Boolean)
    .join(", ") || "Здание";
}

// Priority: panel > brick > mixed > concrete > default
const MATERIAL_STYLES = [
  {
    match: "panel",
    normal:   { color: "#222", weight: 2, fillColor: "#888", fillOpacity: 0.25 },
    selected: { color: "#000", weight: 3, fillColor: "#555", fillOpacity: 0.5 },
  },
  {
    match: "brick",
    normal:   { color: "#c0392b", weight: 2, fillColor: "#e74c3c", fillOpacity: 0.15 },
    selected: { color: "#c0392b", weight: 3, fillColor: "#e74c3c", fillOpacity: 0.4 },
  },
  {
    match: "mixed",
    normal:   { color: "#e67e22", weight: 2, fillColor: "#f39c12", fillOpacity: 0.2 },
    selected: { color: "#d35400", weight: 3, fillColor: "#f39c12", fillOpacity: 0.45 },
  },
  {
    match: "concrete",
    normal:   { color: "#888", weight: 2, fillColor: "#aaa", fillOpacity: 0.2 },
    selected: { color: "#666", weight: 3, fillColor: "#999", fillOpacity: 0.45 },
  },
];

const DEFAULT_STYLE = {
  normal:   { color: "#e05", weight: 2, fillColor: "#e05", fillOpacity: 0.08 },
  selected: { color: "#ff0000", weight: 3, fillColor: "#ff0000", fillOpacity: 0.3 },
};

function getBuildingStyle(tags, isSelected) {
  const raw = [tags["building:material"], tags["building:cladding"]]
    .filter(Boolean)
    .join("; ")
    .toLowerCase();

  const matched = MATERIAL_STYLES.find((s) => raw.includes(s.match));
  const style = matched ? matched : DEFAULT_STYLE;
  return isSelected ? style.selected : style.normal;
}

export default function MapView({ buildings, selectedId, onBuildingsLoad, onSelect, loading, setLoading }) {
  return (
    <div className="map-wrapper">
      {loading && <div className="map-loader">Загрузка зданий...</div>}
      <MapContainer center={CENTER} zoom={ZOOM} className="leaflet-map">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapEventsHandler onBuildingsLoad={onBuildingsLoad} setLoading={setLoading} />
        {buildings.map((b) => {
          const isSelected = b.id === selectedId;
          return (
            <Polygon
              key={b.id}
              positions={b.polygon}
              pathOptions={getBuildingStyle(b.tags, isSelected)}
              eventHandlers={{ click: () => onSelect(b.id) }}
            >
              <Tooltip sticky>{buildingTitle(b.tags)}</Tooltip>
            </Polygon>
          );
        })}
      </MapContainer>
    </div>
  );
}
