import React, { useState, useEffect, useRef } from 'react';
import { Product } from '../types';
import { ProductCard } from './ProductCard';
import { Search, ArrowLeft, X, Clock, Flame, Layers } from 'lucide-react';

interface SearchViewProps {
  products: Product[];
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  onBack: () => void;
  onSelectCategory: (cat: 'all' | 'marvel' | 'disney') => void;
}

const RECENT_KEY = 'pop_recent_searches';
const TRENDING_QUERIES = ['Spider-man', 'Ironman', 'Stitch', 'Black Panther', 'Carnage', 'Blacklight'];

export const SearchView: React.FC<SearchViewProps> = ({
  products,
  searchQuery,
  setSearchQuery,
  onBack,
  onSelectCategory
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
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
  }, []);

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

  const q = searchQuery.trim().toLowerCase();
  const filteredProducts = q
    ? products.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.subtitle.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.popNumber.includes(q) ||
          p.franchise.toLowerCase().includes(q)
      )
    : [];

  return (
    <main className="main-content">
      {/* Top Search Bar Row */}
      <form
        className="flex items-center gap-2.5 mb-6"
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
            placeholder="Пошук фігурок, персонажів, номерів POP!..."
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

      {/* Active Results or Discovery Panel */}
      {q ? (
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-[var(--text-secondary)]">
              Результати для «{searchQuery}»
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-mono bg-[#FF6B00]/15 text-[#FF6B00] border border-[#FF6B00]/35 font-bold">
              {filteredProducts.length}
            </span>
          </div>

          {filteredProducts.length > 0 ? (
            <div className="product-grid">
              {filteredProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          ) : (
            <div className="glass-panel p-10 text-center max-w-md mx-auto my-8">
              <Layers className="w-11 h-11 text-[#FF6B00] mx-auto mb-3 opacity-75" />
              <h3 className="text-base font-bold mb-1">Нічого не знайдено</h3>
              <p className="text-xs text-[var(--text-secondary)] mb-4">
                Спробуйте іншу назву персонажа або номер фігурки Funko POP!
              </p>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="btn-accent text-xs py-2 px-5"
              >
                Скинути запит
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
              <span>Популярне зараз</span>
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

          {/* Quick Franchise Filters */}
          <section className="glass-panel p-4 sm:p-5">
            <div className="text-xs font-extrabold uppercase tracking-wider text-[var(--text-muted)] mb-3">
              Швидкі колекції
            </div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <button
                type="button"
                onClick={() => onSelectCategory('all')}
                className="filter-btn"
              >
                Усі фігурки ({products.length})
              </button>
              <button
                type="button"
                onClick={() => onSelectCategory('marvel')}
                className="filter-btn"
              >
                Marvel Universe
              </button>
              <button
                type="button"
                onClick={() => onSelectCategory('disney')}
                className="filter-btn"
              >
                Disney & Stitch
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
};
