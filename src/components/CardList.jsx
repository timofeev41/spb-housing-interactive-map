import "./CardList.css";

const BUILDING = {
  title: "Ланское шоссе, 10 к1",
  address: "Санкт-Петербург, Приморский район",
  photo: "https://picsum.photos/seed/lanskoe10/400/200",
  details: [
    { label: "Тип", value: "Панельный дом" },
    { label: "Этажей", value: "6" },
    { label: "Квартир", value: "80" },
    { label: "Серия", value: "1ЛГ-507" },
    { label: "Материал", value: "Железобетонные панели" },
    { label: "Индекс", value: "197342" },
  ],
};

export default function CardList() {
  return (
    <aside className="card-list">
      <article className="card card--single">
        <h2 className="card__title">{BUILDING.title}</h2>
        <p className="card__address">{BUILDING.address}</p>
        <ul className="card__details">
          {BUILDING.details.map(({ label, value }) => (
            <li key={label} className="card__detail-row">
              <span className="card__detail-label">{label}</span>
              <span className="card__detail-value">{value}</span>
            </li>
          ))}
        </ul>
      </article>
    </aside>
  );
}
