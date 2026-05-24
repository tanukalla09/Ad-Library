const platformColors = {
  facebook: "#1877f2",
  instagram: "#e1306c",
  messenger: "#00b2ff",
  whatsapp: "#25d366",
  audience_network: "#8b5cf6",
  threads: "#000000",
};

const platformIcons = {
  facebook: "f",
  instagram: "📸",
  messenger: "💬",
  whatsapp: "💚",
};

export default function AdCard({ ad, onSave, onRemove, saved, showRemove }) {
  const platforms = ad.publisher_platforms || [];
  const body = (ad.ad_creative_bodies || ["No content available"])[0];
  const title = (ad.ad_creative_link_titles || [])[0];
  const date = ad.ad_creation_time
    ? new Date(ad.ad_creation_time).toLocaleDateString("en-IN", {
        day: "numeric", month: "short", year: "numeric",
      })
    : "Unknown date";

  return (
    <div className="ad-card">
      <div className="ad-card-header">
        <div className="page-avatar">
          {(ad.page_name || "?")[0].toUpperCase()}
        </div>
        <div className="page-info">
          <strong className="page-name">{ad.page_name || "Unknown Page"}</strong>
          <span className="ad-date">📅 {date}</span>
        </div>
        <div className="ad-id">#{ad.id?.slice(-6)}</div>
      </div>

      {title && <div className="ad-title">{title}</div>}

      <p className="ad-body">{body}</p>

      <div className="platform-tags">
        {platforms.map((p) => (
          <span
            key={p}
            className="platform-tag"
            style={{ background: platformColors[p.toLowerCase()] + "22", color: platformColors[p.toLowerCase()] || "#666", border: `1px solid ${platformColors[p.toLowerCase()] || "#ccc"}44` }}
          >
            {p.charAt(0).toUpperCase() + p.slice(1)}
          </span>
        ))}
      </div>

      {(ad.impressions || ad.spend) && (
        <div className="ad-stats">
          {ad.impressions && (
            <div className="stat">
              <span className="stat-label">👁️ Impressions</span>
              <span className="stat-value">{ad.impressions}</span>
            </div>
          )}
          {ad.spend && (
            <div className="stat">
              <span className="stat-label">💰 Spend</span>
              <span className="stat-value">{ad.spend}</span>
            </div>
          )}
        </div>
      )}

      <div className="ad-actions">
        {ad.ad_snapshot_url && (
          <a href={ad.ad_snapshot_url} target="_blank" rel="noreferrer" className="btn btn-outline">
            View Ad ↗
          </a>
        )}
        {showRemove ? (
          <button className="btn btn-danger" onClick={() => onRemove(ad.id)}>
            Remove
          </button>
        ) : (
          <button
            className={`btn ${saved ? "btn-saved" : "btn-primary"}`}
            onClick={() => onSave(ad)}
            disabled={saved}
          >
            {saved ? "✓ Saved" : "🔖 Save"}
          </button>
        )}
      </div>
    </div>
  );
}