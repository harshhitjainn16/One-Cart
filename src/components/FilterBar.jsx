export default function FilterBar({ sortBy, setSortBy }) {
  const filters = [
    { id: 'default', label: 'Default', icon: '📋' },
    { id: 'cheapest', label: 'Cheapest First', icon: '💰' },
    { id: 'fastest', label: 'Fastest Delivery', icon: '⚡' },
  ];

  return (
    <div className="filter-bar">
      <span className="filter-label">Sort by:</span>
      <div className="filter-buttons">
        {filters.map((f) => (
          <button
            key={f.id}
            className={`filter-btn ${sortBy === f.id ? 'filter-btn-active' : ''}`}
            onClick={() => setSortBy(f.id)}
          >
            <span>{f.icon}</span> {f.label}
          </button>
        ))}
      </div>
    </div>
  );
}
