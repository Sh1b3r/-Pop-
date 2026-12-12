import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { usePricing } from './context/PricingContext';
import { useCart } from './context/CartContext';
import { useTheme } from './context/ThemeContext';
import {
  loadFunkoDatabase,
  searchAllFunkos,
  FunkoDbRecord,
  SearchFacet
} from './services/funkoDatabase';

// Components
import { Header } from './components/Header';
import { ProductCard } from './components/ProductCard';
import { DragScrollContainer } from './components/DragScrollContainer';
import { CatalogView } from './components/CatalogView';
import { CartView } from './components/CartView';
import { SearchView } from './components/SearchView';
import { MobileBottomNav } from './components/MobileBottomNav';
import { InstallAppButton } from './components/InstallAppButton';
import { ProfileView } from './components/ProfileView';
import { ProductQuickViewModal } from './components/ProductQuickViewModal';
import { AuthModal } from './components/auth/AuthModal';
import { CheckoutModal } from './components/checkout/CheckoutModal';
import { AdminDashboard } from './components/admin/AdminDashboard';
import {
  ShieldCheck,
  Truck,
  Award,
  Send,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Sparkles
} from 'lucide-react';
import { getAssetUrl } from './config/media';

interface HeroSlide {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  targetCategory: 'all' | 'marvel' | 'disney';
  image: string;
  imageAlt: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'c-section-1',
    eyebrow: 'Зимовий розпродаж • До -80%',
    title: 'Новорічний дроп вінілових колекцій Funko POP!',
    subtitle: 'Оригінальні ліцензійні фігурки у колекційних боксах зі швидкою доставкою по Україні та ЄС.',
    ctaLabel: 'Перейти до каталогу',
    targetCategory: 'all',
    image: '/christmas.webp',
    imageAlt: 'Новорічний розпродаж Funko POP!'
  },
  {
    id: 'c-section-2',
    eyebrow: 'Лімітована серія',
    title: "Знижки на Five Nights at Freddy's",
    subtitle: 'Поповнюйте полицю культовими персонажами FNAF — перевірена якість кожного екземпляра.',
    ctaLabel: 'Дивитись колекцію',
    targetCategory: 'all',
    image: '/freddy.webp',
    imageAlt: "Five Nights at Freddy's Funko POP!"
  },
  {
    id: 'c-section-3',
    eyebrow: 'Хіт продажів',
    title: 'Фігурки з серіалу Дивні дива',
    subtitle: 'Улюблені герої Гокінса у деталізованому вінілі — ідеальний подарунок для фанатів та колекціонерів.',
    ctaLabel: 'Обрати фігурку',
    targetCategory: 'all',
    image: '/stranger things.webp',
    imageAlt: 'Stranger Things Funko POP!'
  }
];

export function App() {
  const { products } = usePricing();
  const { isCheckoutOpen, setIsCheckoutOpen } = useCart();
  const { isDark } = useTheme();

  const [currentView, setCurrentView] = useState('home'); // 'home' | 'search' | 'catalog' | 'cart' | 'auth' | 'admin'
  const [catalogCategory, setCatalogCategory] = useState<SearchFacet>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSlide, setActiveSlide] = useState(0);
  const [isHeroPaused, setIsHeroPaused] = useState(false);
  const [funkoDb, setFunkoDb] = useState<FunkoDbRecord[]>([]);
  const [homeGridLimit, setHomeGridLimit] = useState(24);

  useEffect(() => {
    let mounted = true;
    loadFunkoDatabase()
      .then((records) => {
        if (mounted) setFunkoDb(records);
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  const heroTrackRef = useRef<HTMLDivElement>(null);
  const dragStateRef = useRef({
    isDown: false,
    startX: 0,
    scrollLeft: 0,
    hasMoved: false,
    velocity: 0,
    lastX: 0,
    lastTime: 0,
    rafId: 0
  });

  const marvelProducts = products.filter((p) => p.category === 'marvel');
  const stitchProducts = products.filter((p) => p.category === 'disney');

  const homeCollections = useMemo(() => {
    if (funkoDb.length === 0) return [];
    const specs: { id: string; title: string; badge: string; facet: SearchFacet }[] = [
      { id: 'star-wars-track', title: 'Зоряні війни', badge: 'STAR WARS', facet: 'star_wars' },
      { id: 'anime-track', title: 'Аніме та Манга', badge: 'ANIME', facet: 'animation' },
      { id: 'movies-track', title: 'Культове кіно', badge: 'MOVIES', facet: 'movies' },
      { id: 'tv-track', title: 'Популярні серіали', badge: 'TV SERIES', facet: 'television' },
      { id: 'games-track', title: 'Відеоігри', badge: 'GAMES', facet: 'games' },
      { id: 'heroes-track', title: 'Супергерої DC', badge: 'DC HEROES', facet: 'heroes' },
      { id: 'exclusives-track', title: 'Ексклюзиви та Chase', badge: 'LIMITED', facet: 'exclusives' }
    ];
    return specs.map((spec) => {
      const res = searchAllFunkos(funkoDb, {
        query: '',
        facet: spec.facet,
        sort: 'relevance',
        limit: 14
      });
      return { ...spec, items: res.items, total: res.totalMatched };
    });
  }, [funkoDb]);

  const homeAllGrid = useMemo(() => {
    if (funkoDb.length === 0) return [];
    return funkoDb.slice(0, homeGridLimit).map((r) => r.product);
  }, [funkoDb, homeGridLimit]);

  const openCatalogWithCategory = (category: SearchFacet) => {
    setCatalogCategory(category);
    setCurrentView('catalog');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToSlide = useCallback((index: number) => {
    const wrapped = (index + HERO_SLIDES.length) % HERO_SLIDES.length;
    setActiveSlide(wrapped);
    const el = heroTrackRef.current;
    if (!el) return;
    const slideWidth = el.clientWidth + 20;
    el.scrollTo({ left: wrapped * slideWidth, behavior: 'smooth' });
  }, []);

  // Auto-advance hero carousel every 5 seconds (pauses on hover/drag/reduced-motion)
  useEffect(() => {
    if (currentView !== 'home' || isHeroPaused) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const timer = window.setInterval(() => {
      setActiveSlide((prev) => {
        const next = (prev + 1) % HERO_SLIDES.length;
        const el = heroTrackRef.current;
        if (el) {
          el.scrollTo({ left: next * (el.clientWidth + 20), behavior: 'smooth' });
        }
        return next;
      });
    }, 5000);

    return () => window.clearInterval(timer);
  }, [currentView, isHeroPaused]);

  const handleHeroScroll = () => {
    const el = heroTrackRef.current;
    if (!el || el.clientWidth === 0) return;
    const index = Math.round(el.scrollLeft / (el.clientWidth + 20));
    if (index >= 0 && index < HERO_SLIDES.length && index !== activeSlide) {
      setActiveSlide(index);
    }
  };

  // Classic click-and-drag with momentum scrolling (identical feel to pop-shop-classic)
  const beginHeroMomentum = () => {
    const el = heroTrackRef.current;
    const st = dragStateRef.current;
    if (!el || Math.abs(st.velocity) < 0.2) return;
    el.scrollLeft -= st.velocity;
    st.velocity *= 0.95;
    st.rafId = requestAnimationFrame(beginHeroMomentum);
  };

  const handleHeroMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button, a')) return;
    const el = heroTrackRef.current;
    if (!el) return;
    const st = dragStateRef.current;
    cancelAnimationFrame(st.rafId);
    st.isDown = true;
    st.hasMoved = false;
    st.startX = e.pageX - el.offsetLeft;
    st.scrollLeft = el.scrollLeft;
    st.lastX = e.pageX;
    st.lastTime = Date.now();
    st.velocity = 0;
    el.style.cursor = 'grabbing';
    el.style.scrollBehavior = 'auto';
    el.style.scrollSnapType = 'none';
    setIsHeroPaused(true);
  };

  const handleHeroMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const st = dragStateRef.current;
    if (!st.isDown) return;
    const el = heroTrackRef.current;
    if (!el) return;
    const x = e.pageX - el.offsetLeft;
    const walk = x - st.startX;
    if (Math.abs(walk) > 3) {
      st.hasMoved = true;
      e.preventDefault();
      el.scrollLeft = st.scrollLeft - walk;
      const now = Date.now();
      const elapsed = now - st.lastTime;
      if (elapsed > 0) {
        st.velocity = (e.pageX - st.lastX) / (elapsed / 16);
        st.lastX = e.pageX;
        st.lastTime = now;
      }
    }
  };

  const endHeroDrag = () => {
    const st = dragStateRef.current;
    const el = heroTrackRef.current;
    if (el) el.style.cursor = 'grab';
    if (!st.isDown) return;
    st.isDown = false;
    if (st.hasMoved) {
      beginHeroMomentum();
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between selection:bg-[#FF6B00] selection:text-white">
      <div>
        {/* 1. Unified Glass Header */}
        <Header
          currentView={currentView}
          setCurrentView={setCurrentView}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          onOpenAuth={() => {
            setCurrentView('auth');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />

        {/* 2. View Controller */}
        {currentView === 'admin' ? (
          <AdminDashboard onBackToStore={() => setCurrentView('home')} />
        ) : currentView === 'profile' ? (
          <ProfileView
            onGoToCatalog={() => openCatalogWithCategory('all')}
            onGoToAdmin={() => setCurrentView('admin')}
            onLoggedOut={() => setCurrentView('home')}
          />
        ) : currentView === 'auth' ? (
          <AuthModal
            isOpen={true}
            onClose={() => setCurrentView('home')}
          />
        ) : currentView === 'search' ? (
          <SearchView
            products={products}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            onBack={() => setCurrentView('home')}
            onSelectCategory={(cat) => openCatalogWithCategory(cat)}
          />
        ) : currentView === 'catalog' ? (
          <CatalogView
            products={products}
            searchQuery={searchQuery}
            initialCategory={catalogCategory}
          />
        ) : currentView === 'cart' ? (
          <CartView
            onGoToCatalog={() => openCatalogWithCategory('all')}
            onOpenCheckout={() => setIsCheckoutOpen(true)}
          />
        ) : (
          /* 3. Unified Home Page Composition */
          <main className="main-content">
            {/* Editorial Promo Carousel */}
            <section
              className="hero-wrapper"
              aria-label="Актуальні пропозиції"
              onMouseEnter={() => setIsHeroPaused(true)}
              onMouseLeave={() => {
                endHeroDrag();
                setIsHeroPaused(false);
              }}
              onFocusCapture={() => setIsHeroPaused(true)}
              onBlurCapture={() => setIsHeroPaused(false)}
            >
              <div
                ref={heroTrackRef}
                onScroll={handleHeroScroll}
                onMouseDown={handleHeroMouseDown}
                onMouseMove={handleHeroMouseMove}
                onMouseUp={endHeroDrag}
                className="carousel-container"
                id="carousel-scroll"
                role="region"
                aria-label="Слайдер пропозицій"
              >
                {HERO_SLIDES.map((slide) => (
                  <div className="carousel-section glass-panel" id={slide.id} key={slide.id}>
                    <div className="hero-copy">
                      <span className="hero-eyebrow">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>{slide.eyebrow}</span>
                      </span>
                      <h2>{slide.title}</h2>
                      <p className="hero-subtitle">{slide.subtitle}</p>
                      <div className="hero-actions">
                        <button
                          type="button"
                          onClick={() => openCatalogWithCategory(slide.targetCategory)}
                          className="btn-accent"
                        >
                          <span>{slide.ctaLabel}</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="carousel-image-wrapper">
                      <img
                        src={getAssetUrl(slide.image)}
                        alt={slide.imageAlt}
                        draggable={false}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Carousel Indicators & Arrows */}
              <div className="hero-controls">
                <div className="hero-dots" role="tablist" aria-label="Вибір слайду">
                  {HERO_SLIDES.map((slide, idx) => (
                    <button
                      key={slide.id}
                      type="button"
                      role="tab"
                      aria-selected={activeSlide === idx}
                      aria-label={`Слайд ${idx + 1}: ${slide.title}`}
                      onClick={() => scrollToSlide(idx)}
                      className={`hero-dot ${activeSlide === idx ? 'active' : ''}`}
                    />
                  ))}
                </div>

                <div className="hero-nav-buttons">
                  <button
                    type="button"
                    onClick={() => scrollToSlide(activeSlide - 1)}
                    className="glass-icon-btn"
                    aria-label="Попередній слайд"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToSlide(activeSlide + 1)}
                    className="glass-icon-btn"
                    aria-label="Наступний слайд"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </section>

            {/* Products Section 1: Marvel Universe */}
            <section className="products-section" aria-labelledby="marvel-heading">
              <div className="section-header-bar">
                <div className="franchise-and-title">
                  <div className="franchise" id="franchise1">
                    <img
                      src={getAssetUrl('/Marvel_Logo.svg.webp')}
                      alt="Marvel"
                      draggable={false}
                    />
                  </div>
                  <h2 id="marvel-heading">Акції тижня</h2>
                </div>
                <button
                  type="button"
                  onClick={() => openCatalogWithCategory('marvel')}
                  className="section-meta-link"
                >
                  <span>Усі Marvel ({marvelProducts.length})</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <DragScrollContainer className="products" id="marvel-track">
                {marvelProducts.map((prod) => (
                  <ProductCard key={prod.id} product={prod} />
                ))}
              </DragScrollContainer>
            </section>

            {/* Products Section 2: Disney Stitch */}
            <section className="products-section" aria-labelledby="stitch-heading">
              <div className="section-header-bar">
                <div className="franchise-and-title">
                  <div className="franchise" id="franchise2">
                    <img
                      src={getAssetUrl(isDark ? '/Disney_Stitch_logo (1).webp' : '/Disney_Stitch_logo.webp')}
                      alt="Disney Stitch"
                      draggable={false}
                    />
                  </div>
                  <h2 id="stitch-heading">Купуй двох — третій у подарунок</h2>
                </div>
                <button
                  type="button"
                  onClick={() => openCatalogWithCategory('disney')}
                  className="section-meta-link"
                >
                  <span>Усі Stitch ({stitchProducts.length})</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <DragScrollContainer className="products" id="stitch-track">
                {stitchProducts.map((prod) => (
                  <ProductCard key={prod.id} product={prod} />
                ))}
              </DragScrollContainer>
            </section>

            {/* Dynamic Franchise Tracks from Full Pop! Vinyl Collection */}
            {homeCollections.map((col) => (
              <section className="products-section" key={col.id} aria-label={col.title}>
                <div className="section-header-bar">
                  <div className="franchise-and-title">
                    <span className="px-2.5 py-1 rounded-lg text-[11px] font-black tracking-wider bg-[#FF6B00]/15 text-[#FF6B00] border border-[#FF6B00]/30">
                      {col.badge}
                    </span>
                    <h2>{col.title}</h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => openCatalogWithCategory(col.facet)}
                    className="section-meta-link"
                  >
                    <span>Дивитись усі</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <DragScrollContainer className="products" id={col.id}>
                  {col.items.map((prod) => (
                    <ProductCard key={prod.id} product={prod} />
                  ))}
                </DragScrollContainer>
              </section>
            ))}

            {/* Full Collection Grid directly on Home */}
            {homeAllGrid.length > 0 && (
              <section className="products-section" aria-label="Уся колекція Funko POP!">
                <div className="section-header-bar">
                  <div className="franchise-and-title">
                    <h2>Уся колекція Funko POP!</h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => openCatalogWithCategory('all')}
                    className="section-meta-link"
                  >
                    <span>Відкрити каталог</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="product-grid">
                  {homeAllGrid.map((prod) => (
                    <ProductCard key={prod.id} product={prod} />
                  ))}
                </div>

                {homeAllGrid.length < funkoDb.length && (
                  <div className="text-center mt-4">
                    <button
                      type="button"
                      onClick={() => setHomeGridLimit((prev) => prev + 24)}
                      className="btn-secondary px-6 py-2.5 text-xs"
                    >
                      Показати ще
                    </button>
                  </div>
                )}
              </section>
            )}
          </main>
        )}
      </div>

      {/* Unified Glass Footer (hidden on dedicated Auth tab) */}
      {currentView !== 'auth' && (
      <footer className="site-footer py-10 px-6">
        <div className="max-w-[1312px] mx-auto">
          {/* 4 Calm Trust Tiles */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <div className="trust-tile">
              <div className="p-2.5 rounded-xl bg-[#FF6B00]/12 border border-[#FF6B00]/25 text-[#FF6B00] shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-sm text-[var(--text-primary)]">100% Оригінал</h4>
                <p className="text-xs text-[var(--text-secondary)]">
                  Офіційна ліцензійна продукція Funko POP!
                </p>
              </div>
            </div>

            <div className="trust-tile">
              <div className="p-2.5 rounded-xl bg-[#FF6B00]/12 border border-[#FF6B00]/25 text-[#FF6B00] shrink-0">
                <Truck className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-sm text-[var(--text-primary)]">Швидка доставка</h4>
                <p className="text-xs text-[var(--text-secondary)]">
                  По Україні та країнам Європейського Союзу
                </p>
              </div>
            </div>

            <div className="trust-tile">
              <div className="p-2.5 rounded-xl bg-[#FF6B00]/12 border border-[#FF6B00]/25 text-[#FF6B00] shrink-0">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-sm text-[var(--text-primary)]">Гарантія якості</h4>
                <p className="text-xs text-[var(--text-secondary)]">
                  Перевірка кожного боксу перед відправкою
                </p>
              </div>
            </div>

            <a
              href="https://t.me/popshop_orders_ua_bot"
              target="_blank"
              rel="noopener noreferrer"
              className="trust-tile trust-tile-interactive group"
            >
              <div className="p-2.5 rounded-xl bg-[#229ED9]/15 border border-[#229ED9]/30 text-[#229ED9] shrink-0 group-hover:scale-105 transition-transform">
                <Send className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h4 className="font-bold text-sm text-[var(--text-primary)]">Telegram Бот</h4>
                  <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-[#229ED9] text-white">
                    BOT
                  </span>
                </div>
                <p className="text-xs text-[#FF6B00] font-semibold group-hover:underline">
                  @popshop_orders_ua_bot
                </p>
              </div>
            </a>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between text-xs text-[var(--text-secondary)] border-t border-[var(--divider-color)] pt-6 gap-4">
            <div className="flex items-center gap-3">
              <img
                src={getAssetUrl('/pop-logo.webp')}
                alt="POP! Shop"
                className="w-9 h-9 object-contain"
              />
              <span className="font-bold text-sm text-[var(--text-primary)]">
                POP! Shop © 2026
              </span>
            </div>

            <div className="flex items-center gap-5">
              <button
                type="button"
                onClick={() => setCurrentView('home')}
                className="hover:text-[#FF6B00] transition-colors"
              >
                Головна
              </button>
              <button
                type="button"
                onClick={() => openCatalogWithCategory('all')}
                className="hover:text-[#FF6B00] transition-colors"
              >
                Каталог
              </button>
              <button
                type="button"
                onClick={() => setCurrentView('cart')}
                className="hover:text-[#FF6B00] transition-colors"
              >
                Кошик
              </button>
            </div>

            <InstallAppButton variant="button" />
          </div>
        </div>
      </footer>
      )}

      {/* Harmonious Frosted Glass Telegram Widget */}
      {currentView !== 'auth' && (
      <a
        href="https://t.me/popshop_orders_ua_bot"
        target="_blank"
        rel="noopener noreferrer"
        className="floating-tg-pill group"
        title="Замовити фігурку через Telegram бота"
      >
        <span className="w-7 h-7 rounded-full bg-[#229ED9] text-white flex items-center justify-center shrink-0">
          <Send className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </span>
        <span className="hidden sm:inline">Замовити в Telegram</span>
      </a>
      )}

      {/* Mobile Social-Style Bottom Navigation Bar (<= 960px) */}
      <MobileBottomNav
        currentView={currentView}
        setCurrentView={setCurrentView}
        onOpenAuth={() => {
          setCurrentView('auth');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        isAuthOpen={currentView === 'auth'}
      />

      {/* Quick View Modal */}
      <ProductQuickViewModal />

      {/* Checkout Modal */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
      />
    </div>
  );
}
