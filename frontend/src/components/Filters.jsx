export default function Filters({ filters, setFilters }) {
  const update = (key, value) => setFilters({ ...filters, [key]: value });

  return (
    <div className="filters">
      <div className="filter-item">
        <label>🌍 Country</label>
        <select value={filters.country} onChange={(e) => update("country", e.target.value)}>
          <option value="IN">🇮🇳 India</option>
          <option value="US">🇺🇸 USA</option>
          <option value="GB">🇬🇧 UK</option>
          <option value="AU">🇦🇺 Australia</option>
          <option value="CA">🇨🇦 Canada</option>
          <option value="ALL">🌐 All Countries</option>
        </select>
      </div>

      <div className="filter-item">
        <label>📱 Platform</label>
        <select value={filters.platform} onChange={(e) => update("platform", e.target.value)}>
          <option value="">All Platforms</option>
          <option value="facebook">Facebook</option>
          <option value="instagram">Instagram</option>
          <option value="messenger">Messenger</option>
          <option value="whatsapp">WhatsApp</option>
        </select>
      </div>

      <div className="filter-item">
        <label>📅 From Date</label>
        <input
          type="date"
          value={filters.startDate}
          onChange={(e) => update("startDate", e.target.value)}
        />
      </div>

      <div className="filter-item">
        <label>📅 To Date</label>
        <input
          type="date"
          value={filters.endDate}
          onChange={(e) => update("endDate", e.target.value)}
        />
      </div>
    </div>
  );
}