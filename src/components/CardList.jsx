import "./CardList.css";

function buildDetails(tags) {
  const rows = [];

  const street = tags["addr:street"];
  const house = tags["addr:housenumber"];
  if (street || house) rows.push({ label: "Адрес", value: [street, house].filter(Boolean).join(", ") });

  const city = tags["addr:city"];
  if (city) rows.push({ label: "Город", value: city });

  const postcode = tags["addr:postcode"];
  if (postcode) rows.push({ label: "Индекс", value: postcode });

  const type = tags["building"];
  if (type) rows.push({ label: "Тип здания", value: type });

  const levels = tags["building:levels"];
  if (levels) rows.push({ label: "Этажей", value: levels });

  const flats = tags["building:flats"];
  if (flats) rows.push({ label: "Квартир", value: flats });

  const material = tags["building:material"];
  if (material) rows.push({ label: "Материал", value: material });

  const series = tags["design:ref"];
  if (series) rows.push({ label: "Серия", value: series });

  const roof = tags["roof:shape"];
  if (roof) rows.push({ label: "Крыша", value: roof });

  return rows;
}

export default function CardList({ building }) {
  if (!building) {
    return (
      <aside className="card-list card-list--empty">
        <p className="card-list__hint">Нажмите на здание на карте, чтобы увидеть информацию о нём</p>
      </aside>
    );
  }

  const { tags } = building;
  const street = tags["addr:street"] || "";
  const house = tags["addr:housenumber"] || "";
  const title = [street, house].filter(Boolean).join(", ") || "Здание";
  const details = buildDetails(tags);

  return (
    <aside className="card-list">
      <article className="card card--single">
        <h2 className="card__title">{title}</h2>
        <ul className="card__details">
          {details.length > 0 ? (
            details.map(({ label, value }) => (
              <li key={label} className="card__detail-row">
                <span className="card__detail-label">{label}</span>
                <span className="card__detail-value">{value}</span>
              </li>
            ))
          ) : (
            <li className="card__no-data">Данные не найдены в OpenStreetMap</li>
          )}
        </ul>
      </article>
    </aside>
  );
}
