import React, { useState, useEffect, useMemo } from 'react';
import { Product } from '../types';
import { ProductCard } from './ProductCard';
import {
  loadFunkoDatabase,
  searchAllFunkos,
  FunkoDbRecord,
  SearchFacet,
  SearchSort
} from '../services/funkoDatabase';
import { Layers, Database, Sparkles, Loader2, Search, X } from 'lucide-react';

interface CatalogViewProps {
  products: Product[];
  searchQuery?: string;
  initialCategory?: 'all' | 'marvel' | 'disney';
}

export const CatalogView: React.FC<CatalogViewProps> = ({
  products,
  searchQuery = '',
  initialCategory = 'all'
}) => {
  const [sourceMode, setSourceMode] = useState<'store' | 'full_db'>('store');
  const [activeCategory, setActiveCategory] = useState<SearchFacet>(initialCategory);
  const [localQuery, setLocalQuery] = useState(searchQuery);
  const [onlyExclusive, setOnlyExclusive] = useState(false);
  const [sort, setSort] = useState<SearchSort>('relevance');
  const [visibleLimit, setVisibleLimit] = useState(36);
  const [db, setDb] = useState<FunkoDbRecord[]>([]);
  const [isLoadingDb, setIsLoadingDb] = useState(false);

  useEffect(() => {
    setActiveCategory(initialCategory);
  }, [initialCategory]);

  useEffect(() => {
    setLocalQuery(searchQuery);
  }, [searchQuery]);

  useEffect(() => {
    if (sourceMode === 'full_db' && db.length === 0) {
      setIsLoadingDb(true);
      loadFunkoDatabase()
        .then((records) => {
          setDb(records);
          setIsLoadingDb(false);
        })
        .catch(() => setIsLoadingDb(false));
    }
  }, [sourceMode, db.length]);

  useEffect(() => {
    setVisibleLimit(36);
  }, [sourceMode, activeCategory, localQuery, onlyExclusive, sort]);

  const result = useMemo(() => {
    if (sourceMode === 'store') {
      return searchAllFunkos([], {
        query: localQuery,
        facet: activeCategory === 'all' ? 'in_stock' : activeCategory,
        sort,
        onlyExclusive,
        limit: 200,
        storeProducts: products
      });
    }
    return searchAllFunkos(db, {
      query: localQuery,
      facet: activeCategory,
      sort,
      onlyExclusive,
      limit: visibleLimit,
      storeProducts: products
    });
  }, [sourceMode, db, products, localQuery, activeCategory, sort, onlyExclusive, visibleLimit]);

  const storeFilters: { id: SearchFacet; label: string }[] = [
    { id: 'all', label: 'Всі фігурки' },
    { id: 'marvel', label: 'Marvel' },
    { id: 'disney', label: 'Disney & Stitch' }
  ];

  const fullDbFilters: { id: SearchFacet; label: string }[] = [
    { id: 'all', label: 'Уся база' },
    { id: 'marvel', label: 'Marvel' },
    { id: 'disney', label: 'Disney' },
    { id: 'star_wars', label: 'Star Wars' },
    { id: 'animation', label: 'Аніме' },
    { id: 'movies', label: 'Фільми' },
    { id: 'television', label: 'Серіали' },
    { id: 'games', label: 'Ігри' },
    { id: 'heroes', label: 'DC Heroes' }
  ];

  const filters = sourceMode === 'store' ? storeFilters : fullDbFilters;

  return (
    <main className="main-content">
      {/* Header bar */}
      <div className="glass-panel p-5 sm:p-6 space-y-4 mb-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[var(--text-primary)]">
                Каталог фігурок
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-mono bg-[#FF6B00]/15 text-[#FF6B00] border border-[#FF6B00]/35 font-bold tabular-numbers">
                {result.totalMatched.toLocaleString('uk-UA')} позицій
              </span>
            </div>
            <p className="text-xs text-[var(--text-secondary)] mt-1">
              Вітрина наявних фігурок та повна світова база Funko POP! (23 939+ моделей)
            </p>
          </div>

          {/* Source Switcher: Store vs Full Global DB */}
          <div className="inline-flex bg-[var(--pill-bg)] p-1 rounded-2xl border border-[var(--glass-border)] self-start">
            <button
              type="button"
              onClick={() => {
                setSourceMode('store');
                if (!['all', 'marvel', 'disney'].includes(activeCategory)) setActiveCategory('all');
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                sourceMode === 'store'
                  ? 'bg-[#FF6B00] text-white shadow-sm'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              Вітрина ({products.length})
            </button>
            <button
              type="button"
              onClick={() => setSourceMode('full_db')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all inline-flex items-center gap-1.5 cursor-pointer ${
                sourceMode === 'full_db'
                  ? 'bg-[#FF6B00] text-white shadow-sm'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Database className="w-3.5 h-3.5" />
              <span>Уся база (23 950)</span>
            </button>
          </div>
        </div>

        {/* Inline Search + Sort + Exclusives */}
        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#FF6B00] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={localQuery}
              onChange={(e) => setLocalQuery(e.target.value)}
              placeholder="Розумний пошук: Людина-павук, Batman, Naruto, Stitch..."
              className="glass-input w-full h-10 text-xs"
              style={{ paddingLeft: '2.4rem', paddingRight: '2.4rem' }}
            />
            {localQuery && (
              <button
                type="button"
                onClick={() => setLocalQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                aria-label="Очистити"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setOnlyExclusive((v) => !v)}
            className={`px-3.5 h-10 rounded-xl text-xs font-bold border transition-all inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0 ${
              onlyExclusive
                ? 'bg-[#FF6B00] text-white border-transparent'
                : 'bg-[var(--pill-bg)] text-[var(--text-secondary)] border-[var(--glass-border)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Chase / Exclusive</span>
          </button>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SearchSort)}
            aria-label="Сортування"
            className="glass-input h-10 text-xs font-bold cursor-pointer shrink-0"
          >
            <option value="relevance" className="text-black">За релевантністю</option>
            <option value="price_asc" className="text-black">Дешевші спочатку</option>
            <option value="price_desc" className="text-black">Дорожчі спочатку</option>
            <option value="title_asc" className="text-black">За назвою (А–Я)</option>
          </select>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-0.5" style={{ scrollbarWidth: 'none' }}>
          {filters.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setActiveCategory(f.id)}
              className={`filter-btn shrink-0 ${activeCategory === f.id ? 'active' : ''}`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {isLoadingDb ? (
        <div className="glass-panel p-12 text-center max-w-md mx-auto my-12 flex flex-col items-center gap-3">
          <Loader2 className="w-9 h-9 text-[#FF6B00] animate-spin" />
          <p className="text-sm font-bold">Завантаження повної бази 23 939 фігурок...</p>
        </div>
      ) : (
        <>
          {/* Grid of Cards */}
          <div className="product-grid">
            {result.items.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>

          {result.items.length < result.totalMatched && (
            <div className="text-center mt-4 mb-6">
              <button
                type="button"
                onClick={() => setVisibleLimit((prev) => prev + 36)}
                className="btn-secondary px-6 py-2.5 text-xs"
              >
                Показати ще (показано {result.items.length} із {result.totalMatched.toLocaleString('uk-UA')})
              </button>
            </div>
          )}

          {result.items.length === 0 && (
            <div className="glass-panel p-10 text-center max-w-md mx-auto my-12">
              <Layers className="w-12 h-12 text-[#FF6B00] mx-auto mb-3 opacity-70" />
              <h3 className="text-lg font-bold mb-1">Нічого не знайдено</h3>
              <p className="text-xs text-[var(--text-secondary)]">
                За запитом «{localQuery}» немає відповідних товарів. Спробуйте змінити фільтр або переключитись на «Уся база».
              </p>
              <button
                type="button"
                onClick={() => {
                  setLocalQuery('');
                  setActiveCategory('all');
                  setOnlyExclusive(false);
                }}
                className="btn-accent text-xs mt-4 py-2 px-5 mx-auto"
              >
                Скинути фільтри
              </button>
            </div>
          )}
        </>
      )}
    </main>
  );
};
