import { MapContainer, TileLayer, Marker, Popup, Polygon, Tooltip } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { locations } from "../data/locations";
import "./MapView.css";

// Fix default marker icon broken by Webpack/Vite asset bundling
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: new URL(
    "leaflet/dist/images/marker-icon-2x.png",
    import.meta.url
  ).href,
  iconUrl: new URL("leaflet/dist/images/marker-icon.png", import.meta.url)
    .href,
  shadowUrl: new URL("leaflet/dist/images/marker-shadow.png", import.meta.url)
    .href,
});

const CENTER = [59.991802, 30.30702];
const ZOOM = 18;

// Контур здания: Ланское шоссе, 10 к1 (OSM way 126521700)
const BUILDING_POLYGON = [
  [59.9915346, 30.3062795],
  [59.9916285, 30.306158],
  [59.9916682, 30.3062805],
  [59.9917591, 30.3065616],
  [59.9918527, 30.3068508],
  [59.9919469, 30.3071421],
  [59.9919823, 30.3072514],
  [59.9918883, 30.3073729],
];

export default function MapView() {
  return (
    <div className="map-wrapper">
      <MapContainer center={CENTER} zoom={ZOOM} className="leaflet-map">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Polygon
          positions={BUILDING_POLYGON}
          pathOptions={{ color: "#ff0000", weight: 3, fillOpacity: 0.15, fillColor: "#ff0000" }}
        >
          <Tooltip sticky>Ланское 10к1 · 6 этажей · панельный дом</Tooltip>
        </Polygon>
        {locations.map((loc) => (
          <Marker key={loc.id} position={[loc.lat, loc.lng]}>
            <Popup>
              <strong>{loc.title}</strong>
              <br />
              {loc.description}
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
