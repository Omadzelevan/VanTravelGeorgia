import "../../styles/tourfilter.css";
import { useLanguage } from "../../context/LanguageContext";

export default function TourFilters({ activeFilter, setFilter, categories = [] }) {
  const { t } = useLanguage();
  const filters = [
    { id: "all", label: t.tours.filters.all },
    ...categories.map((id) => ({ id, label: t.tours.filters[id] || id[0].toUpperCase() + id.slice(1) })),
  ];

  return (
    <div className="tour-filters">
      {filters.map((filter) => (
        <button
          key={filter.id}
          onClick={() => setFilter(filter.id)}
          className={activeFilter === filter.id ? "active" : ""}
          data-filter={filter.id}
          aria-pressed={activeFilter === filter.id}
        >
          <span className="filter-icon">{filter.icon}</span>
          {filter.label}
        </button>
      ))}
    </div>
  );
}

// TourFilters.propTypes = {
//   activeFilter: PropTypes.string.isRequired,
//   setFilter: PropTypes.func.isRequired,
// };
