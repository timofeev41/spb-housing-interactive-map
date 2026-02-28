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
  const query = `[out:json][timeout:15];way(${sw.lat},${sw.lng},${ne.lat},${ne.lng})[building];out geom tags;`;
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
              pathOptions={
                isSelected
                  ? { color: "#ff0000", weight: 3, fillOpacity: 0.3, fillColor: "#ff0000" }
                  : { color: "#e05", weight: 2, fillOpacity: 0.08, fillColor: "#e05" }
              }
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
