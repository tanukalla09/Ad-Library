import { useState, useRef } from "react";
import { searchAds } from "./api";
import "./App.css";

const MAX_LOAD_MORE = 5;
const LOAD_MORE_DELAY = 3000;

const PLATFORM_ICONS = {
  facebook: "ti-brand-facebook",
  instagram: "ti-brand-instagram",
  messenger: "ti-message-circle",
  whatsapp: "ti-brand-whatsapp",
  threads: "ti-at",
  audience_network: "ti-world",
};

const COUNTRIES = [
  { code: "ALL", name: "All Countries" },
  { code: "IN", name: "India" },
  { code: "US", name: "United States" },
  { code: "GB", name: "United Kingdom" },
  { code: "AU", name: "Australia" },
  { code: "CA", name: "Canada" },
  { code: "DE", name: "Germany" },
  { code: "FR", name: "France" },
  { code: "SG", name: "Singapore" },
  { code: "AE", name: "UAE" },
  { code: "JP", name: "Japan" },
];

const AD_CATEGORIES = [
  { value: "", label: "All ads" },
  { value: "EMPLOYMENT", label: "Employment" },
  { value: "HOUSING", label: "Housing" },
  { value: "CREDIT", label: "Credit" },
  { value: "ISSUES_ELECTIONS_POLITICS", label: "Politics" },
];

function getInitials(name) {
  if (!name) return "?";
  return name
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

function formatDate(dateStr) {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

const AVATAR_COLORS = [
  "#1877f2", "#e4405f", "#25d366", "#0088cc",
  "#6c5ce7", "#e17055", "#00b894", "#fdcb6e",
  "#fd79a8", "#00cec9", "#a29bfe", "#fab1a0",
];

function getAvatarColor(name) {
  if (!name) return AVATAR_COLORS[0];
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash += name.charCodeAt(i);
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
}

// ── Relevance filter ──────────────────────────────────────────────────────────
function isRelevant(ad, query) {
  if (!query) return true;
  const words = query.toLowerCase().trim().split(/\s+/);
  const haystack = [
    (ad.page_name || "").toLowerCase(),
    ...(ad.ad_creative_bodies || []).map((b) => b.toLowerCase()),
    ...(ad.ad_creative_link_titles || []).map((t) => t.toLowerCase()),
  ].join(" ");
  return words.some((w) => haystack.includes(w));
}


// ── FIX 4: Sort helper ────────────────────────────────────────────────────────
function sortAds(ads, sortMode) {
  if (sortMode === "newest") {
    return [...ads].sort(
      (a, b) => new Date(b.ad_creation_time) - new Date(a.ad_creation_time)
    );
  }
  return ads; // "relevance" = API order, no change
}
// ─────────────────────────────────────────────────────────────────────────────

function AdCard({ ad, onSave, onRemove, saved }) {
  const [expanded, setExpanded] = useState(false);
  const [variationIdx, setVariationIdx] = useState(0);

  const variations = ad._variations || [ad];
  const varCount = variations.length;
  const currentVariation = variations[variationIdx];

  const initials = getInitials(ad.page_name);
  const bodies = ad.ad_creative_bodies || [];
  const titles = ad.ad_creative_link_titles || [];
  const body = bodies[variationIdx] || bodies[0] || "";
  const title = titles[variationIdx] || titles[0] || "";
  const platforms = ad.publisher_platforms || [];
  const avatarBg = getAvatarColor(ad.page_name);
  const isLongBody = body.length > 180;

  // Use the current variation's snapshot URL if browsing variations
  const snapshotUrl = currentVariation?.ad_snapshot_url || ad.ad_snapshot_url;

  return (
    <div className="ad-card">
      {/* Card Top */}
      <div className="ad-card-top">
        <div className="page-avatar" style={{ background: avatarBg }}>
          {initials}
        </div>

        <div className="page-meta">
          {/* FIX 2: Removed fake verified checkmark — no verification data in public API */}
          <div className="page-name">{ad.page_name || "Unknown Page"}</div>
          <div className="page-sub">Sponsored</div>
          <div className="ad-status-row">
            <span className="status-badge active">
              <span className="status-dot"></span>
              Active
            </span>
            <span className="ad-library-id">Library ID: {ad.id}</span>
          </div>
        </div>

        <div className="card-actions-top">
          <button
            className={`icon-btn ${saved ? "saved" : ""}`}
            onClick={() => (saved ? onRemove(ad) : onSave(ad))}
            title={saved ? "Remove from saved" : "Save ad"}
          >
            <i
              className={saved ? "ti ti-bookmark-filled" : "ti ti-bookmark"}
              aria-hidden="true"
            ></i>
          </button>
          {snapshotUrl && (
            <a
              className="icon-btn"
              href={snapshotUrl}
              target="_blank"
              rel="noreferrer"
              title="Open on Facebook"
            >
              <i className="ti ti-external-link" aria-hidden="true"></i>
            </a>
          )}
        </div>
      </div>



      {/* Card Body */}
      <div className="ad-card-body">
        {title && <div className="ad-title">{title}</div>}

        {body && (
          <div className="ad-body-wrap">
            <p className={`ad-body-text ${expanded ? "expanded" : ""}`}>
              {body}
            </p>
            {isLongBody && (
              <button
                className="see-more-btn"
                onClick={() => setExpanded(!expanded)}
              >
                {expanded ? "See less" : "See more"}
              </button>
            )}
          </div>
        )}

        <div className="ad-image-placeholder">
          <i className="ti ti-photo-off" aria-hidden="true"></i>
          <span>Ad creative not available via public API</span>
        </div>

        {platforms.length > 0 && (
          <div className="platforms-row">
            {platforms.map((p) => (
              <span className="platform-chip" key={p}>
                <i
                  className={`ti ${
                    PLATFORM_ICONS[p.toLowerCase()] || "ti-device-mobile"
                  }`}
                  aria-hidden="true"
                ></i>
                {p.charAt(0).toUpperCase() + p.slice(1).toLowerCase()}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Card Footer */}
      <div className="ad-card-footer">
        <div className="ad-meta-info">
          <div className="meta-item">
            <span className="meta-label">STARTED</span>
            <span className="meta-value">{formatDate(ad.ad_creation_time)}</span>
          </div>
          <div className="meta-divider"></div>
          <div className="meta-item">
            <span className="meta-label">PLATFORMS</span>
            <span className="meta-value">
              {platforms.length > 0 ? platforms.length : "—"}
            </span>
          </div>
          
        </div>
        {snapshotUrl && (
          <a
            className="see-ad-btn"
            href={snapshotUrl}
            target="_blank"
            rel="noreferrer"
          >
            <i className="ti ti-eye" aria-hidden="true"></i>
            See ad
          </a>
        )}
      </div>
    </div>
  );
}

export default function App() {
  const [ads, setAds] = useState([]);
  const [savedAds, setSavedAds] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [showSaved, setShowSaved] = useState(false);
  const [cursor, setCursor] = useState(null);
  const [loadMoreCount, setLoadMoreCount] = useState(0);
  const [cooldown, setCooldown] = useState(false);
  const [currentQuery, setCurrentQuery] = useState("");
  const [inputVal, setInputVal] = useState("");
  const [hasSearched, setHasSearched] = useState(false);
  // FIX 4: Sort state
  const [sortMode, setSortMode] = useState("relevance");
  const [filters, setFilters] = useState({
    // FIX 3: countries is now an array (multi-select)
    countries: ["ALL"],
    adCategory: "",
    startDate: "",
    endDate: "",
  });

  const cooldownTimer = useRef(null);

  // FIX 3: Toggle a country in/out of the selected array
  const toggleCountry = (code) => {
    setFilters((prev) => {
      const already = prev.countries.includes(code);
      if (already && prev.countries.length === 1) return prev; // must keep at least one
      return {
        ...prev,
        countries: already
          ? prev.countries.filter((c) => c !== code)
          : [...prev.countries, code],
      };
    });
  };

  const handleSearch = async (q) => {
    const query = (q || inputVal).trim();
    if (!query) return;
    setLoading(true);
    setError("");
    setAds([]);
    setCursor(null);
    setLoadMoreCount(0);
    setCurrentQuery(query);
    setShowSaved(false);
    setHasSearched(true);
    setSortMode("relevance");

    try {
      // FIX 3: Pass comma-joined countries string to API
      const filtersForApi = {
        ...filters,
        country: filters.countries.join(","),
      };
      const data = await searchAds(query, filtersForApi);
      const raw = data.data || [];
      const relevant = raw.filter((ad) => isRelevant(ad, query));
setAds(relevant);
      setCursor(data.paging?.cursors?.after || null);
      if (relevant.length === 0)
        setError("No relevant ads found. Try a different keyword or country.");
    } catch {
      setError("Failed to fetch ads. Please check your connection and try again.");
    }
    setLoading(false);
  };

  const handleLoadMore = async () => {
    if (!cursor || loadMoreCount >= MAX_LOAD_MORE || cooldown) return;
    setLoadingMore(true);
    setCooldown(true);
    try {
      const filtersForApi = {
        ...filters,
        country: filters.countries.join(","),
      };
      const data = await searchAds(currentQuery, filtersForApi, cursor);
      const raw = data.data || [];
      const more = raw.filter((ad) => isRelevant(ad, currentQuery));
      // Merge new batch into existing grouped ads
      setAds((prev) => [...prev, ...more]);
      setCursor(data.paging?.cursors?.after || null);
      setLoadMoreCount((c) => c + 1);
    } catch {
      setError("Failed to load more ads.");
    }
    setLoadingMore(false);
    cooldownTimer.current = setTimeout(() => setCooldown(false), LOAD_MORE_DELAY);
  };

  const handleSave = (ad) => {
    if (!savedAds.find((a) => a.id === ad.id))
      setSavedAds((p) => [...p, ad]);
  };

  const handleRemove = (ad) => {
    setSavedAds((p) => p.filter((a) => a.id !== ad.id));
  };

  const handleExport = () => {
    if (savedAds.length === 0) return alert("No saved ads to export.");
    const headers = ["Library ID", "Page Name", "Started", "Platforms", "Ad Title", "Ad Body", "Variations"];
    const rows = savedAds.map((ad) => [
      ad.id,
      `"${(ad.page_name || "").replace(/"/g, "'")}"`,
      ad.ad_creation_time || "",
      (ad.publisher_platforms || []).join("|"),
      `"${((ad.ad_creative_link_titles || [""])[0] || "").replace(/"/g, "'")}"`,
      `"${((ad.ad_creative_bodies || [""])[0] || "").replace(/"/g, "'")}"`,
      (ad._variations || [ad]).length,
    ]);
    const csv = [headers, ...rows].map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "saved_ads.csv";
    a.click();
  };

  // FIX 4: Apply sort before rendering
  const sortedAds = sortAds(ads, sortMode);
  const displayAds = showSaved ? savedAds : sortedAds;
  const reachedLimit = loadMoreCount >= MAX_LOAD_MORE;

  return (
    <div className="app-root">
      {/* TOP BAR */}
      <header className="topbar">
        <div className="topbar-brand">
          <div className="brand-icon">
            <i className="ti ti-layout-grid" aria-hidden="true"></i>
          </div>
          <div>
            <div className="topbar-title">Ad Library</div>
            <div className="topbar-subtitle">Meta Ad Intelligence</div>
          </div>
        </div>
        <div className="topbar-right">
          {savedAds.length > 0 && (
            <button
              className={`topbar-saved-btn ${showSaved ? "active" : ""}`}
              onClick={() => setShowSaved(!showSaved)}
            >
              <i className="ti ti-bookmark" aria-hidden="true"></i>
              {savedAds.length} saved
            </button>
          )}
        </div>
      </header>

      <div className="page-layout">
        {/* SIDEBAR */}
        <aside className="sidebar">
          <div className="sidebar-section">
            <div className="sidebar-section-title">Search ads</div>
            <div className="search-wrap">
              <i className="ti ti-search search-icon" aria-hidden="true"></i>
              <input
                type="text"
                className="search-input"
                placeholder="Keyword or advertiser…"
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearch(inputVal)}
              />
              {inputVal && (
                <button
                  className="search-clear"
                  onClick={() => setInputVal("")}
                  title="Clear"
                >
                  <i className="ti ti-x" aria-hidden="true"></i>
                </button>
              )}
            </div>
          </div>

          <div className="sidebar-divider"></div>

          <div className="sidebar-section">
            {/* FIX 3: Multi-country checkboxes */}
            <div className="filter-group">
              <label className="filter-label">Country</label>
              <div className="country-list">
                {COUNTRIES.map((c) => {
                  const checked = filters.countries.includes(c.code);
                  return (
                    <label key={c.code} className={`country-option ${checked ? "selected" : ""}`}>
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleCountry(c.code)}
                      />
                      <span className="country-name">{c.name}</span>
                      {checked && (
                        <i className="ti ti-check country-check" aria-hidden="true"></i>
                      )}
                    </label>
                  );
                })}
              </div>
              {filters.countries.length > 1 && (
                <div className="country-count-note">
                  {filters.countries.length} countries selected
                </div>
              )}
            </div>

            <div className="filter-group">
              <label className="filter-label">Ad category</label>
              <div className="select-wrap">
                <select
                  className="filter-select"
                  value={filters.adCategory}
                  onChange={(e) =>
                    setFilters({ ...filters, adCategory: e.target.value })
                  }
                >
                  {AD_CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
                <i className="ti ti-chevron-down select-arrow" aria-hidden="true"></i>
              </div>
            </div>

            <div className="filter-group">
              <label className="filter-label">Date range</label>
              <div className="date-row">
                <div className="date-input-wrap">
                  <input
                    type="date"
                    className="date-input"
                    value={filters.startDate}
                    onChange={(e) =>
                      setFilters({ ...filters, startDate: e.target.value })
                    }
                  />
                </div>
                <span className="date-sep">—</span>
                <div className="date-input-wrap">
                  <input
                    type="date"
                    className="date-input"
                    value={filters.endDate}
                    onChange={(e) =>
                      setFilters({ ...filters, endDate: e.target.value })
                    }
                  />
                </div>
              </div>
            </div>

            <button
              className="search-btn"
              onClick={() => handleSearch(inputVal)}
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="btn-spinner"></span>
                  Searching…
                </>
              ) : (
                <>
                  <i className="ti ti-search" aria-hidden="true"></i>
                  Search
                </>
              )}
            </button>
          </div>

          <div className="sidebar-divider"></div>

          <div className="sidebar-section">
            <button
              className={`saved-toggle-btn ${showSaved ? "active" : ""}`}
              onClick={() => setShowSaved(!showSaved)}
            >
              <i className="ti ti-bookmark" aria-hidden="true"></i>
              <span>Saved ads</span>
              {savedAds.length > 0 && (
                <span className="badge">{savedAds.length}</span>
              )}
            </button>

            <button className="export-btn" onClick={handleExport}>
              <i className="ti ti-download" aria-hidden="true"></i>
              Export CSV
            </button>
          </div>

          <div className="api-note">
            <i className="ti ti-info-circle" aria-hidden="true"></i>
            <span>
              Powered by Meta Ad Library API. Ad images are not available via the public API.
            </span>
          </div>
        </aside>

        {/* MAIN CONTENT */}
        <main className="content-area">
          {error && (
            <div className="error-banner">
              <i className="ti ti-alert-circle" aria-hidden="true"></i>
              {error}
            </div>
          )}

          {/* Results bar */}
          {!loading && !showSaved && ads.length > 0 && (
            <div className="results-bar">
              <div className="results-info">
                Showing <strong>{ads.length}</strong> ads for
                <strong>"{currentQuery}"</strong>
                {filters.countries.length > 1 && (
                  <span className="results-countries">
                    {" "}· {filters.countries.join(", ")}
                  </span>
                )}
              </div>
              {/* FIX 4: Sort dropdown now wired to sortMode state */}
              <div className="sort-wrap">
                <span className="sort-label">Sort by:</span>
                <div className="select-wrap inline">
                  <select
                    className="sort-select"
                    value={sortMode}
                    onChange={(e) => setSortMode(e.target.value)}
                  >
                    <option value="relevance">Relevance</option>
                    <option value="newest">Newest first</option>
                  </select>
                  <i className="ti ti-chevron-down select-arrow" aria-hidden="true"></i>
                </div>
              </div>
            </div>
          )}

          {showSaved && (
            <div className="results-bar">
              <div className="results-info">
                <strong>{savedAds.length}</strong> saved ad
                {savedAds.length !== 1 ? "s" : ""}
              </div>
              <button className="back-btn" onClick={() => setShowSaved(false)}>
                <i className="ti ti-arrow-left" aria-hidden="true"></i>
                Back to results
              </button>
            </div>
          )}

          {/* States */}
          {loading ? (
            <div className="loading-state">
              <div className="loading-ring">
                <div></div><div></div><div></div><div></div>
              </div>
              <div className="loading-text">Searching ads…</div>
              <div className="loading-sub">Fetching from Meta Ad Library</div>
            </div>
          ) : displayAds.length === 0 && !error ? (
            <div className="empty-state">
              {!hasSearched || showSaved ? (
                <>
                  <div className="empty-icon-wrap">
                    <i className="ti ti-books" aria-hidden="true"></i>
                  </div>
                  <div className="empty-title">
                    {showSaved ? "No saved ads yet" : "Search the Ad Library"}
                  </div>
                  <div className="empty-sub">
                    {showSaved
                      ? "Bookmark ads from your search results to save them here."
                      : "Enter a keyword or advertiser name to discover ads running across Meta platforms."}
                  </div>
                  {showSaved && (
                    <button
                      className="empty-action-btn"
                      onClick={() => setShowSaved(false)}
                    >
                      Browse results
                    </button>
                  )}
                </>
              ) : (
                <>
                  <div className="empty-icon-wrap">
                    <i className="ti ti-mood-empty" aria-hidden="true"></i>
                  </div>
                  <div className="empty-title">No results found</div>
                  <div className="empty-sub">
                    Try a different keyword, or change the country filter.
                  </div>
                </>
              )}
            </div>
          ) : (
            <>
              <div className="ads-list">
                {displayAds.map((ad) => (
                  <AdCard
                    key={ad.id}
                    ad={ad}
                    onSave={handleSave}
                    onRemove={handleRemove}
                    saved={!!savedAds.find((a) => a.id === ad.id)}
                  />
                ))}
              </div>

              {!showSaved && ads.length > 0 && (
                <div className="load-more-wrap">
                  {reachedLimit ? (
                    <p className="load-limit-msg">
                      <i className="ti ti-info-circle" aria-hidden="true"></i>
                      Showing up to {ads.length} ads. Refine your search for more targeted results.
                    </p>
                  ) : cursor ? (
                    cooldown ? (
                      <p className="load-limit-msg">
                        <i className="ti ti-clock" aria-hidden="true"></i>
                        Please wait a moment before loading more…
                      </p>
                    ) : (
                      <button
                        className="load-more-btn"
                        onClick={handleLoadMore}
                        disabled={loadingMore}
                      >
                        {loadingMore ? (
                          <>
                            <span className="btn-spinner dark"></span>
                            Loading…
                          </>
                        ) : (
                          <>
                            <i className="ti ti-refresh" aria-hidden="true"></i>
                            Load more ({MAX_LOAD_MORE - loadMoreCount} remaining)
                          </>
                        )}
                      </button>
                    )
                  ) : (
                    <p className="load-limit-msg">
                      All results loaded — {ads.length} ads total.
                    </p>
                  )}
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}