import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Product } from '../types';
import { ProductCard } from './ProductCard';
import {
  loadFunkoDatabase,
  searchAllFunkos,
  FunkoDbRecord,
  SearchFacet,
  SearchSort
} from '../services/funkoDatabase';
import {
  Search,
  ArrowLeft,
  X,
  Clock,
  Flame,
  Layers,
  Sparkles,
  Loader2,
  SlidersHorizontal,
  Database
} from 'lucide-react';

interface SearchViewProps {
  products: Product[];
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  onBack: () => void;
  onSelectCategory: (cat: 'all' | 'marvel' | 'disney') => void;
}

const RECENT_KEY = 'pop_recent_searches';

const TRENDING_QUERIES = [
  'Spider-man',
  'Batman',
  'Naruto',
  'Darth Vader',
  'Harry Potter',
  'Stitch',
  'Stranger Things',
  'Freddy',
  'Deadpool'
];

const FACETS: { id: SearchFacet; label: string }[] = [
  { id: 'all', label: 'Усі' },
  { id: 'in_stock', label: 'Вітрина' },
  { id: 'marvel', label: 'Marvel' },
  { id: 'disney', label: 'Disney' },
  { id: 'star_wars', label: 'Star Wars' },
  { id: 'animation', label: 'Аніме' },
  { id: 'movies', label: 'Фільми' },
  { id: 'television', label: 'Серіали' },
  { id: 'games', label: 'Ігри' },
  { id: 'heroes', label: 'DC Heroes' },
  { id: 'exclusives', label: 'Ексклюзиви' }
];

export const SearchView: React.FC<SearchViewProps> = ({
  products,
  searchQuery,
  setSearchQuery,
  onBack
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [db, setDb] = useState<FunkoDbRecord[]>([]);
  const [isLoadingDb, setIsLoadingDb] = useState(true);
  const [facet, setFacet] = useState<SearchFacet>('all');
  const [sort, setSort] = useState<SearchSort>('relevance');
  const [onlyExclusive, setOnlyExclusive] = useState(false);
  const [visibleLimit, setVisibleLimit] = useState(36);

  const [recent, setRecent] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(RECENT_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    inputRef.current?.focus();
    let mounted = true;
    loadFunkoDatabase()
      .then((records) => {
        if (mounted) {
          setDb(records);
          setIsLoadingDb(false);
        }
      })
      .catch(() => {
        if (mounted) setIsLoadingDb(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    setVisibleLimit(36);
  }, [searchQuery, facet, sort, onlyExclusive]);

  const saveRecent = (term: string) => {
    const clean = term.trim();
    if (!clean) return;
    setRecent((prev) => {
      const next = [clean, ...prev.filter((item) => item.toLowerCase() !== clean.toLowerCase())].slice(0, 6);
      localStorage.setItem(RECENT_KEY, JSON.stringify(next));
      return next;
    });
  };

  const removeRecent = (term: string) => {
    setRecent((prev) => {
      const next = prev.filter((item) => item !== term);
      localStorage.setItem(RECENT_KEY, JSON.stringify(next));
      return next;
    });
  };

  const clearRecent = () => {
    setRecent([]);
    localStorage.removeItem(RECENT_KEY);
  };

  const applyQuery = (term: string) => {
    setSearchQuery(term);
    saveRecent(term);
  };

  const hasActiveFilter = Boolean(searchQuery.trim()) || facet !== 'all' || onlyExclusive;

  const result = useMemo(() => {
    if (!hasActiveFilter) {
      return {
        items: [],
        totalMatched: products.length + db.length,
        expandedQuery: null,
        elapsedMs: 0
      };
    }
    return searchAllFunkos(db, {
      query: searchQuery,
      facet,
      sort,
      onlyExclusive,
      limit: visibleLimit,
      storeProducts: products
    });
  }, [db, products, searchQuery, facet, sort, onlyExclusive, visibleLimit, hasActiveFilter]);

  const totalCatalogCount = products.length + db.length;

  return (
    <main className="main-content">
      {/* Top Search Bar Row */}
      <form
        className="flex items-center gap-2.5 mb-4"
        onSubmit={(e) => {
          e.preventDefault();
          saveRecent(searchQuery);
        }}
      >
        <button
          type="button"
          onClick={onBack}
          className="glass-icon-btn w-11 h-11 shrink-0"
          aria-label="Назад"
          title="Назад"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#FF6B00] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            ref={inputRef}
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Пошук серед 23 950 фігурок: Людина-павук, Batman, Naruto, #1422..."
            className="glass-input w-full h-11 text-sm"
            style={{ paddingLeft: '2.5rem', paddingRight: '2.5rem' }}
            aria-label="Пошук фігурок"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                inputRef.current?.focus();
              }}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              aria-label="Очистити пошук"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </form>

      {/* Database Status + Facets + Sort Controls */}
      <div className="glass-panel p-3.5 sm:p-4 mb-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 text-[var(--text-secondary)]">
            {isLoadingDb ? (
              <>
                <Loader2 className="w-3.5 h-3.5 text-[#FF6B00] animate-spin" />
                <span>Завантаження повної бази Funko POP!...</span>
              </>
            ) : (
              <>
                <Database className="w-3.5 h-3.5 text-[#FF6B00]" />
                <span>
                  База підключена: <strong className="text-[var(--text-primary)] tabular-numbers">{totalCatalogCount.toLocaleString('uk-UA')}</strong> фігурок
                </span>
              </>
            )}
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => setOnlyExclusive((v) => !v)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all inline-flex items-center gap-1.5 cursor-pointer ${
                onlyExclusive
                  ? 'bg-[#FF6B00] text-white border-transparent'
                  : 'bg-[var(--pill-bg)] text-[var(--text-secondary)] border-[var(--glass-border)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Chase / Exclusive</span>
            </button>

            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[var(--pill-bg)] border border-[var(--glass-border)]">
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#FF6B00]" />
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SearchSort)}
                aria-label="Сортування"
                className="bg-transparent text-xs font-bold text-[var(--text-primary)] outline-none cursor-pointer"
              >
                <option value="relevance" className="text-black">За релевантністю</option>
                <option value="price_asc" className="text-black">Спочатку дешевші</option>
                <option value="price_desc" className="text-black">Спочатку дорожчі</option>
                <option value="title_asc" className="text-black">За назвою (А–Я)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Series Facet Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-0.5" style={{ scrollbarWidth: 'none' }}>
          {FACETS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFacet(f.id)}
              className={`filter-btn shrink-0 ${facet === f.id ? 'active' : ''}`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Results OR Discovery Mode */}
      {hasActiveFilter ? (
        <section>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-sm font-bold text-[var(--text-secondary)]">
                {searchQuery.trim()
                  ? `Результати для «${searchQuery.trim()}»`
                  : `Колекція: ${FACETS.find((x) => x.id === facet)?.label}`}
              </h2>
              {result.expandedQuery && result.expandedQuery !== searchQuery.trim().toLowerCase() && (
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-[var(--pill-bg)] border border-[var(--glass-border)] text-[var(--text-muted)]">
                  + автопереклад: <strong className="text-[#FF6B00]">{result.expandedQuery}</strong>
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[11px] text-[var(--text-muted)] tabular-numbers">
                {result.elapsedMs} мс
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-mono bg-[#FF6B00]/15 text-[#FF6B00] border border-[#FF6B00]/35 font-bold tabular-numbers">
                {result.totalMatched.toLocaleString('uk-UA')} знайдено
              </span>
            </div>
          </div>

          {result.items.length > 0 ? (
            <>
              <div className="product-grid">
                {result.items.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>

              {result.items.length < result.totalMatched && (
                <div className="text-center mt-6">
                  <button
                    type="button"
                    onClick={() => setVisibleLimit((prev) => prev + 36)}
                    className="btn-secondary px-6 py-2.5 text-xs"
                  >
                    Показати ще (показано {result.items.length} із {result.totalMatched.toLocaleString('uk-UA')})
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="glass-panel p-10 text-center max-w-md mx-auto my-8">
              <Layers className="w-11 h-11 text-[#FF6B00] mx-auto mb-3 opacity-75" />
              <h3 className="text-base font-bold mb-1">Нічого не знайдено</h3>
              <p className="text-xs text-[var(--text-secondary)] mb-4">
                Спробуйте іншу назву персонажа (українською, російською або англійською) чи скиньте фільтр.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setFacet('all');
                  setOnlyExclusive(false);
                }}
                className="btn-accent text-xs py-2 px-5"
              >
                Скинути фільтри
              </button>
            </div>
          )}
        </section>
      ) : (
        <div className="space-y-6">
          {/* Recent Searches */}
          {recent.length > 0 && (
            <section className="glass-panel p-4 sm:p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
                  <Clock className="w-3.5 h-3.5 text-[#FF6B00]" />
                  <span>Останній пошук</span>
                </div>
                <button
                  type="button"
                  onClick={clearRecent}
                  className="text-xs font-semibold text-[var(--text-muted)] hover:text-[#FF6B00] transition-colors"
                >
                  Очистити все
                </button>
              </div>
              <div className="divide-y divide-[var(--divider-color)]">
                {recent.map((term) => (
                  <div key={term} className="flex items-center justify-between py-2.5 gap-2">
                    <button
                      type="button"
                      onClick={() => applyQuery(term)}
                      className="text-sm font-medium text-[var(--text-primary)] hover:text-[#FF6B00] text-left flex-1 transition-colors"
                    >
                      {term}
                    </button>
                    <button
                      type="button"
                      onClick={() => removeRecent(term)}
                      className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                      aria-label={`Видалити ${term}`}
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Trending Queries */}
          <section className="glass-panel p-4 sm:p-5">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[var(--text-muted)] mb-3.5">
              <Flame className="w-3.5 h-3.5 text-[#FF6B00]" />
              <span>Популярне у світовій базі Funko POP!</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {TRENDING_QUERIES.map((term, idx) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => applyQuery(term)}
                  className="glass-subtle px-3.5 py-2.5 flex items-center gap-2.5 text-left hover:border-[#FF6B00]/45 transition-colors cursor-pointer"
                >
                  <span className="text-xs font-black text-[#FF6B00] tabular-numbers">
                    {idx + 1}
                  </span>
                  <span className="text-xs font-bold text-[var(--text-primary)] truncate">
                    {term}
                  </span>
                </button>
              ))}
            </div>
          </section>
        </div>
      )}
    </main>
  );
};
