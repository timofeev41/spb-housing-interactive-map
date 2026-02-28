import { useEffect, useRef } from "react";
import "./CardList.css";

function buildingTitle(tags) {
  return [tags["addr:street"], tags["addr:housenumber"]]
    .filter(Boolean)
    .join(", ") || "Здание";
}

function BuildingCard({ building, isSelected, onSelect, cardRef }) {
  const { tags } = building;
  const series = tags["design:ref"] || tags["design:code:SPb"] || null;
  const material = tags["building:material"] || tags["building:cladding"] || null;
  const rows = [
    tags["building"] && { label: "Тип", value: tags["building"] },
    { label: "Материал", value: material || "—" },
    tags["building:levels"] && { label: "Этажей", value: tags["building:levels"] },
    tags["building:flats"] && { label: "Квартир", value: tags["building:flats"] },
    { label: "Серия", value: series || "—" },
    tags["addr:city"] && { label: "Город", value: tags["addr:city"] },
  ].filter(Boolean);

  return (
    <article
      ref={cardRef}
      className={`card ${isSelected ? "card--selected" : ""}`}
      onClick={() => onSelect(building.id)}
    >
      <h2 className="card__title">{buildingTitle(tags)}</h2>
      {rows.length > 0 && (
        <ul className="card__details">
          {rows.map(({ label, value }) => (
            <li key={label} className="card__detail-row">
              <span className="card__detail-label">{label}</span>
              <span className="card__detail-value">{value}</span>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}

export default function CardList({ buildings, selectedId, onSelect, loading }) {
  const cardRefs = useRef({});

  useEffect(() => {
    if (selectedId && cardRefs.current[selectedId]) {
      cardRefs.current[selectedId].scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    }
  }, [selectedId]);

  if (loading && buildings.length === 0) {
    return (
      <aside className="card-list card-list--empty">
        <p className="card-list__hint">Загрузка зданий...</p>
      </aside>
    );
  }

  if (!loading && buildings.length === 0) {
    return (
      <aside className="card-list card-list--empty">
        <p className="card-list__hint">Нет зданий в текущей области. Приблизьте карту.</p>
      </aside>
    );
  }

  return (
    <aside className="card-list">
      <p className="card-list__count">{buildings.length} зданий в области</p>
      {buildings.map((b) => (
        <BuildingCard
          key={b.id}
          building={b}
          isSelected={b.id === selectedId}
          onSelect={onSelect}
          cardRef={(el) => { cardRefs.current[b.id] = el; }}
        />
      ))}
    </aside>
  );
}
