import Header from "./components/Header";
import MapView from "./components/MapView";
import CardList from "./components/CardList";
import "./App.css";

export default function App() {
  return (
    <div className="app">
      <Header />
      <div className="layout">
        <MapView />
        <CardList />
      </div>
    </div>
  );
}
