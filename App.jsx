// ─────────────────────────────────────────────────────────────
//  CineTrack — Movie Search & Watchlist
//  Single-file React app  |  TMDB API
// ─────────────────────────────────────────────────────────────

const { useState, useEffect, useCallback, useRef } = React;

// ── API config ──────────────────────────────────────────────
const BEARER_TOKEN =
  "eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiIzZGZlYzkwNDQ5ODQ0NjQwZGJlNWZmZWM2ZDJkNmJjZiIsIm5iZiI6MTc3MzgzMjE0MS42ODQsInN1YiI6IjY5YmE4N2NkMjlkMjMzNTY3NDY3NTBhNyIsInNjb3BlcyI6WyJhcGlfcmVhZCJdLCJ2ZXJzaW9uIjoxfQ.EBTv9YxkhmVaiuftPYDq9lxsRinMKFoJQqhJWc_trZo";

const BASE_URL = "https://api.themoviedb.org/3";
const FALLBACK_IMG = "https://placehold.co/300x450/1c1c1c/555?text=No+Poster";

const headers = {
  Authorization: `Bearer ${BEARER_TOKEN}`,
  "Content-Type": "application/json",
};

async function tmdb(path, params = {}) {
  const url = new URL(BASE_URL + path);
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`TMDB error ${res.status}`);
  return res.json();
}

// ── Custom hooks ─────────────────────────────────────────────
function useDebounce(value, delay) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

function useLocalStorage(key, initial) {
  const [val, setVal] = useState(() => {
    try {
      const stored = localStorage.getItem(key);
      return stored ? JSON.parse(stored) : initial;
    } catch {
      return initial;
    }
  });
  const setAndStore = useCallback(
    (v) => {
      const next = typeof v === "function" ? v(val) : v;
      setVal(next);
      localStorage.setItem(key, JSON.stringify(next));
    },
    [key, val]
  );
  return [val, setAndStore];
}

// ── SkeletonCard ─────────────────────────────────────────────
function SkeletonCard() {
  return (
    <div className="rounded-xl overflow-hidden bg-surface-card" style={{ animationDelay: "0ms" }}>
      <div className="shimmer" style={{ height: 280 }} />
      <div className="p-3 space-y-2">
        <div className="shimmer rounded h-4 w-3/4" />
        <div className="shimmer rounded h-3 w-1/2" />
        <div className="shimmer rounded h-3 w-1/3" />
      </div>
    </div>
  );
}

// ── StarRating ───────────────────────────────────────────────
function StarRating({ rating }) {
  const score = ((rating || 0) / 10) * 5; // convert to /5
  return (
    <div className="flex items-center gap-0.5 text-yellow-400" title={`${rating?.toFixed(1)} / 10`}>
      {[1, 2, 3, 4, 5].map((i) => {
        const filled = score >= i;
        const half = !filled && score >= i - 0.5;
        return (
          <svg key={i} className="w-3 h-3" viewBox="0 0 20 20" fill="currentColor">
            {filled ? (
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            ) : half ? (
              <>
                <defs>
                  <linearGradient id={`h${i}`}>
                    <stop offset="50%" stopColor="currentColor" />
                    <stop offset="50%" stopColor="#4B5563" />
                  </linearGradient>
                </defs>
                <path
                  fill={`url(#h${i})`}
                  d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"
                />
              </>
            ) : (
              <path
                fill="#4B5563"
                d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"
              />
            )}
          </svg>
        );
      })}
      <span className="ml-1 text-xs text-gray-400">{rating ? rating.toFixed(1) : "N/A"}</span>
    </div>
  );
}

// ── MovieCard ─────────────────────────────────────────────────
function MovieCard({ movie, imageBase, inWatchlist, onToggle, onSelect, index }) {
  const [popped, setPopped] = useState(false);
  const posterUrl = movie.poster_path
    ? `${imageBase}w342${movie.poster_path}`
    : FALLBACK_IMG;

  const year = movie.release_date ? movie.release_date.slice(0, 4) : "N/A";

  const handleToggle = (e) => {
    e.stopPropagation();
    setPopped(true);
    onToggle(movie);
    setTimeout(() => setPopped(false), 400);
  };

  return (
    <div
      id={`card-${movie.id}`}
      onClick={() => onSelect(movie)}
      className="relative rounded-xl overflow-hidden bg-surface-card cursor-pointer group"
      style={{
        animation: `fadeSlideUp 0.4s ease forwards`,
        animationDelay: `${Math.min(index * 60, 400)}ms`,
        opacity: 0,
        transition: "transform 0.25s ease, box-shadow 0.25s ease",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = "scale(1.04)";
        e.currentTarget.style.boxShadow = "0 8px 32px rgba(0,0,0,0.6)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "scale(1)";
        e.currentTarget.style.boxShadow = "none";
      }}
    >
      {/* Poster */}
      <div className="relative overflow-hidden" style={{ height: 280 }}>
        <img
          src={posterUrl}
          alt={movie.title}
          className="w-full h-full object-cover"
          onError={(e) => { e.target.src = FALLBACK_IMG; }}
        />
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />

        {/* Watchlist toggle */}
        <button
          id={`watchlist-btn-${movie.id}`}
          onClick={handleToggle}
          className="absolute top-2 right-2 z-10 p-1.5 rounded-full bg-black/50 backdrop-blur-sm"
          style={{ animation: popped ? "heartPop 0.35s ease" : "none" }}
          title={inWatchlist ? "Remove from watchlist" : "Add to watchlist"}
        >
          {inWatchlist ? (
            <svg className="w-5 h-5 text-red-500" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
          ) : (
            <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </button>

        {/* Rating pill */}
        <div className="absolute bottom-2 left-2 px-2 py-0.5 bg-black/70 backdrop-blur-sm rounded-full text-xs font-semibold text-yellow-400">
          ★ {movie.vote_average ? movie.vote_average.toFixed(1) : "N/A"}
        </div>
      </div>

      {/* Info */}
      <div className="p-3 space-y-1">
        <p className="font-semibold text-sm leading-tight line-clamp-2 text-white">
          {movie.title}
        </p>
        <p className="text-xs text-gray-400">{year}</p>
        <StarRating rating={movie.vote_average} />
      </div>
    </div>
  );
}

// ── MovieModal ────────────────────────────────────────────────
function MovieModal({ movie, imageBase, inWatchlist, onToggle, onClose }) {
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    tmdb(`/movie/${movie.id}`)
      .then(setDetails)
      .catch(() => setDetails(movie))
      .finally(() => setLoading(false));
  }, [movie.id]);

  const data = details || movie;
  const posterUrl = data.poster_path
    ? `${imageBase}w500${data.poster_path}`
    : FALLBACK_IMG;
  const backdropUrl = data.backdrop_path
    ? `${imageBase}w1280${data.backdrop_path}`
    : null;
  const year = data.release_date ? data.release_date.slice(0, 4) : "N/A";
  const genres = data.genres ? data.genres.map((g) => g.name) : [];
  const runtime = data.runtime;
  const overview = data.overview || "No overview available.";

  // Close on Escape
  useEffect(() => {
    const handler = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.85)", backdropFilter: "blur(6px)" }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className="relative w-full max-w-3xl rounded-2xl overflow-hidden bg-surface-modal"
        style={{ animation: "fadeSlideUp 0.3s ease forwards", maxHeight: "90vh" }}
      >
        {/* Backdrop */}
        {backdropUrl && (
          <div
            className="absolute inset-0 z-0 opacity-20"
            style={{
              backgroundImage: `url(${backdropUrl})`,
              backgroundSize: "cover",
              backgroundPosition: "center top",
            }}
          />
        )}
        {/* Close button */}
        <button
          id="modal-close-btn"
          onClick={onClose}
          className="absolute top-3 right-3 z-20 p-1.5 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
        >
          <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        <div className="relative z-10 flex flex-col sm:flex-row overflow-y-auto" style={{ maxHeight: "90vh" }}>
          {/* Poster */}
          <div className="flex-shrink-0 sm:w-52">
            <img
              src={posterUrl}
              alt={data.title}
              className="w-full h-64 sm:h-full object-cover"
              onError={(e) => { e.target.src = FALLBACK_IMG; }}
            />
          </div>

          {/* Details */}
          <div className="p-6 flex flex-col gap-4 flex-1">
            {loading ? (
              <div className="space-y-3">
                <div className="shimmer h-7 rounded w-3/4" />
                <div className="shimmer h-4 rounded w-1/3" />
                <div className="shimmer h-4 rounded w-full" />
                <div className="shimmer h-4 rounded w-full" />
              </div>
            ) : (
              <>
                <div>
                  <h2 className="text-2xl font-bold text-white leading-tight">{data.title}</h2>
                  <p className="text-gray-400 text-sm mt-1">
                    {year}
                    {runtime ? ` · ${Math.floor(runtime / 60)}h ${runtime % 60}m` : ""}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <StarRating rating={data.vote_average} />
                  <span className="text-sm text-gray-400">
                    {data.vote_count ? `${data.vote_count.toLocaleString()} reviews` : ""}
                  </span>
                </div>

                {genres.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {genres.map((g) => (
                      <span
                        key={g}
                        className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-white/10 text-gray-300"
                      >
                        {g}
                      </span>
                    ))}
                  </div>
                )}

                <p className="text-gray-300 text-sm leading-relaxed">{overview}</p>

                {/* Watchlist toggle */}
                <button
                  id={`modal-watchlist-btn-${movie.id}`}
                  onClick={() => onToggle(data)}
                  className={`mt-auto flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm transition-all ${
                    inWatchlist
                      ? "bg-red-600 hover:bg-red-700 text-white"
                      : "bg-white/10 hover:bg-white/20 text-white"
                  }`}
                >
                  {inWatchlist ? (
                    <>
                      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                      </svg>
                      Remove from Watchlist
                    </>
                  ) : (
                    <>
                      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      Add to Watchlist
                    </>
                  )}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ── WatchlistFilters ──────────────────────────────────────────
function WatchlistFilters({ sort, onChange }) {
  const opts = [
    { value: "rating", label: "Rating ↓" },
    { value: "year", label: "Year ↓" },
    { value: "title", label: "Title A→Z" },
  ];
  return (
    <div className="flex flex-wrap gap-2 mb-4">
      {opts.map((o) => (
        <button
          key={o.value}
          id={`filter-${o.value}`}
          onClick={() => onChange(o.value)}
          className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
            sort === o.value
              ? "bg-brand text-white"
              : "bg-white/5 text-gray-400 hover:bg-white/10"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

// ── Pagination ────────────────────────────────────────────────
function Pagination({ page, totalPages, onPrev, onNext }) {
  if (totalPages <= 1) return null;
  return (
    <div className="flex items-center justify-center gap-4 mt-8">
      <button
        id="prev-page-btn"
        onClick={onPrev}
        disabled={page <= 1}
        className="flex items-center gap-1 px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-sm font-medium disabled:opacity-30 disabled:cursor-not-allowed transition-all"
      >
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <polyline points="15 18 9 12 15 6" />
        </svg>
        Prev
      </button>
      <span className="text-sm text-gray-400">
        Page {page} of {Math.min(totalPages, 500)}
      </span>
      <button
        id="next-page-btn"
        onClick={onNext}
        disabled={page >= Math.min(totalPages, 500)}
        className="flex items-center gap-1 px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-sm font-medium disabled:opacity-30 disabled:cursor-not-allowed transition-all"
      >
        Next
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <polyline points="9 18 15 12 9 6" />
        </svg>
      </button>
    </div>
  );
}

// ── Main App ──────────────────────────────────────────────────
function App() {
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query, 300);

  const [movies, setMovies] = useState([]);
  const [totalPages, setTotalPages] = useState(0);
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [imageBase, setImageBase] = useState("https://image.tmdb.org/t/p/");
  const [activeTab, setActiveTab] = useState("search");

  const [watchlist, setWatchlist] = useLocalStorage("cinetrack_watchlist", []);
  const [watchlistSort, setWatchlistSort] = useState("rating");

  const [selectedMovie, setSelectedMovie] = useState(null);

  const searchRef = useRef(null);

  // ── Fetch image configuration ──
  useEffect(() => {
    tmdb("/configuration")
      .then((cfg) => {
        const base = cfg?.images?.secure_base_url || "https://image.tmdb.org/t/p/";
        setImageBase(base);
      })
      .catch(() => {}); // silently fall back
  }, []);

  // ── Fetch movies on query/page change ──
  useEffect(() => {
    if (!debouncedQuery.trim()) {
      setMovies([]);
      setTotalPages(0);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    tmdb("/search/movie", { query: debouncedQuery, page, include_adult: false })
      .then((data) => {
        if (cancelled) return;
        setMovies(data.results || []);
        setTotalPages(data.total_pages || 0);
      })
      .catch((err) => {
        if (cancelled) return;
        setError("Couldn't load results. Please check your connection and try again.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [debouncedQuery, page]);

  // Reset to page 1 when query changes
  useEffect(() => { setPage(1); }, [debouncedQuery]);

  // ── Watchlist helpers ──
  const isInWatchlist = useCallback(
    (id) => watchlist.some((m) => m.id === id),
    [watchlist]
  );

  const toggleWatchlist = useCallback(
    (movie) => {
      setWatchlist((prev) =>
        prev.some((m) => m.id === movie.id)
          ? prev.filter((m) => m.id !== movie.id)
          : [movie, ...prev]
      );
    },
    [setWatchlist]
  );

  // ── Sorted watchlist ──
  const sortedWatchlist = [...watchlist].sort((a, b) => {
    if (watchlistSort === "rating") return (b.vote_average || 0) - (a.vote_average || 0);
    if (watchlistSort === "year") {
      return (b.release_date || "").localeCompare(a.release_date || "");
    }
    return (a.title || "").localeCompare(b.title || "");
  });

  // ── Scroll to top on page change ──
  useEffect(() => { window.scrollTo({ top: 0, behavior: "smooth" }); }, [page]);

  // ── Render ──
  return (
    <>
      {/* Global keyframe styles */}
      <style>{`
        @keyframes fadeSlideUp {
          from { opacity: 0; transform: translateY(20px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes heartPop {
          0%   { transform: scale(1); }
          40%  { transform: scale(1.45); }
          70%  { transform: scale(0.9); }
          100% { transform: scale(1); }
        }
        @keyframes shimmer {
          0%   { background-position: -400px 0; }
          100% { background-position:  400px 0; }
        }
        .shimmer {
          background: linear-gradient(90deg, #1c1c1c 25%, #2a2a2a 50%, #1c1c1c 75%);
          background-size: 400px 100%;
          animation: shimmer 1.5s infinite;
        }
        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      `}</style>

      <div className="min-h-screen bg-[#141414] text-white font-sans">
        {/* ── Header ── */}
        <header className="sticky top-0 z-30 bg-[#141414]/90 backdrop-blur-md border-b border-white/5">
          <div className="max-w-6xl mx-auto px-4 py-4 flex flex-col sm:flex-row items-center gap-4">
            {/* Logo */}
            <div className="flex items-center gap-2 flex-shrink-0">
              <div className="w-8 h-8 rounded-lg bg-red-600 flex items-center justify-center">
                <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M8 5v14l11-7z" />
                </svg>
              </div>
              <span className="text-lg font-bold tracking-tight">CineTrack</span>
            </div>

            {/* Search bar */}
            <div className="flex-1 relative w-full sm:max-w-lg">
              <svg
                className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none"
                viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
              >
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                ref={searchRef}
                id="search-input"
                type="text"
                value={query}
                onChange={(e) => { setQuery(e.target.value); setActiveTab("search"); }}
                onFocus={() => setActiveTab("search")}
                placeholder="Search movies…"
                className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-600/60 focus:border-red-600/40 transition-all"
              />
              {query && (
                <button
                  id="clear-search-btn"
                  onClick={() => { setQuery(""); searchRef.current?.focus(); }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              )}
            </div>

            {/* Tabs */}
            <div className="flex bg-white/5 rounded-xl p-1 gap-1">
              <button
                id="tab-search"
                onClick={() => setActiveTab("search")}
                className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  activeTab === "search"
                    ? "bg-red-600 text-white shadow"
                    : "text-gray-400 hover:text-white"
                }`}
              >
                Search
              </button>
              <button
                id="tab-watchlist"
                onClick={() => setActiveTab("watchlist")}
                className={`relative px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  activeTab === "watchlist"
                    ? "bg-red-600 text-white shadow"
                    : "text-gray-400 hover:text-white"
                }`}
              >
                Watchlist
                {watchlist.length > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center">
                    {watchlist.length}
                  </span>
                )}
              </button>
            </div>
          </div>
        </header>

        {/* ── Main content ── */}
        <main className="max-w-6xl mx-auto px-4 py-8">

          {/* ══ SEARCH TAB ══ */}
          {activeTab === "search" && (
            <div>
              {/* Error banner */}
              {error && (
                <div className="mb-6 p-4 rounded-xl bg-red-900/30 border border-red-800/50 text-red-300 text-sm flex items-center gap-3">
                  <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
                  </svg>
                  {error}
                </div>
              )}

              {/* No query state */}
              {!query.trim() && !loading && (
                <div className="flex flex-col items-center justify-center py-24 text-center">
                  <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mb-4">
                    <svg className="w-10 h-10 text-gray-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
                    </svg>
                  </div>
                  <p className="text-gray-400 font-medium">Start typing to discover movies</p>
                  <p className="text-gray-600 text-sm mt-1">Search from millions of titles</p>
                </div>
              )}

              {/* Skeleton loading */}
              {loading && (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                  {Array.from({ length: 10 }).map((_, i) => (
                    <SkeletonCard key={i} />
                  ))}
                </div>
              )}

              {/* No results */}
              {!loading && query.trim() && movies.length === 0 && !error && (
                <div className="flex flex-col items-center justify-center py-24 text-center">
                  <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mb-4">
                    <svg className="w-10 h-10 text-gray-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path d="M7 21h10M12 3v1M3.5 7.5l.7.7M20.5 7.5l-.7.7M3 13h1M20 13h1M6.3 18.7l-.7.7M17.7 18.7l.7.7M12 7a5 5 0 100 10 5 5 0 000-10z" strokeLinecap="round" />
                    </svg>
                  </div>
                  <p className="text-gray-400 font-medium">No movies found for "{query}"</p>
                  <p className="text-gray-600 text-sm mt-1">Try a different title or keyword</p>
                </div>
              )}

              {/* Results grid */}
              {!loading && movies.length > 0 && (
                <>
                  <p className="text-xs text-gray-500 mb-4">
                    Showing results for <span className="text-gray-300 font-medium">"{debouncedQuery}"</span>
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                    {movies.map((movie, idx) => (
                      <MovieCard
                        key={movie.id}
                        movie={movie}
                        imageBase={imageBase}
                        inWatchlist={isInWatchlist(movie.id)}
                        onToggle={toggleWatchlist}
                        onSelect={setSelectedMovie}
                        index={idx}
                      />
                    ))}
                  </div>
                  <Pagination
                    page={page}
                    totalPages={totalPages}
                    onPrev={() => setPage((p) => Math.max(1, p - 1))}
                    onNext={() => setPage((p) => p + 1)}
                  />
                </>
              )}
            </div>
          )}

          {/* ══ WATCHLIST TAB ══ */}
          {activeTab === "watchlist" && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold">
                  My Watchlist
                  <span className="ml-2 text-sm text-gray-500 font-normal">
                    ({watchlist.length} {watchlist.length === 1 ? "movie" : "movies"})
                  </span>
                </h2>
              </div>

              {watchlist.length > 0 && (
                <WatchlistFilters sort={watchlistSort} onChange={setWatchlistSort} />
              )}

              {watchlist.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-24 text-center">
                  <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mb-4">
                    <svg className="w-10 h-10 text-gray-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                  <p className="text-gray-400 font-medium">Your watchlist is empty</p>
                  <p className="text-gray-600 text-sm mt-1">
                    Tap the ♡ on any movie to save it here
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                  {sortedWatchlist.map((movie, idx) => (
                    <MovieCard
                      key={movie.id}
                      movie={movie}
                      imageBase={imageBase}
                      inWatchlist={isInWatchlist(movie.id)}
                      onToggle={toggleWatchlist}
                      onSelect={setSelectedMovie}
                      index={idx}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </main>

        {/* ── Footer ── */}
        <footer className="mt-16 border-t border-white/5 py-6 text-center text-xs text-gray-600">
          Powered by{" "}
          <a href="https://www.themoviedb.org" target="_blank" rel="noreferrer" className="text-gray-500 hover:text-white transition-colors">
            TMDB
          </a>
          {" "}· CineTrack
        </footer>
      </div>

      {/* ── Movie Detail Modal ── */}
      {selectedMovie && (
        <MovieModal
          movie={selectedMovie}
          imageBase={imageBase}
          inWatchlist={isInWatchlist(selectedMovie.id)}
          onToggle={(m) => { toggleWatchlist(m); }}
          onClose={() => setSelectedMovie(null)}
        />
      )}
    </>
  );
}

// ── Mount ─────────────────────────────────────────────────────
const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<App />);
