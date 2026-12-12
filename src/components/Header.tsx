import React from 'react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { RegionCurrencySelector } from './pricing/RegionCurrencySelector';
import { ThemeToggle } from './ThemeToggle';
import { InstallAppButton } from './InstallAppButton';
import { Shield, LogOut, Search, ShoppingBag, User } from 'lucide-react';
import { getAssetUrl } from '../config/media';

interface HeaderProps {
  currentView: string;
  setCurrentView: (view: string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  onOpenAuth: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentView,
  setCurrentView,
  searchQuery,
  setSearchQuery,
  onOpenAuth
}) => {
  const { totalCount } = useCart();
  const { user, logout } = useAuth();
  const isStaff = user && (user.role === 'SuperAdmin' || user.role === 'Manager');

  const navItems = (
    <>
      <button
        type="button"
        onClick={() => setCurrentView('home')}
        className={`nav-link ${currentView === 'home' ? 'active' : ''}`}
      >
        Головна
      </button>
      <button
        type="button"
        onClick={() => setCurrentView('catalog')}
        className={`nav-link ${currentView === 'catalog' ? 'active' : ''}`}
      >
        Каталог
      </button>
      <button
        type="button"
        onClick={() => setCurrentView('cart')}
        className={`nav-link ${currentView === 'cart' ? 'active' : ''}`}
      >
        <ShoppingBag className="w-3.5 h-3.5" />
        <span>Кошик</span>
        {totalCount > 0 && (
          <span
            className={`px-1.5 py-0.5 rounded-full text-[10px] font-black leading-none tabular-numbers ${
              currentView === 'cart'
                ? 'bg-white text-[#FF6B00]'
                : 'bg-[#FF6B00] text-white'
            }`}
          >
            {totalCount}
          </span>
        )}
      </button>
      {isStaff && (
        <button
          type="button"
          onClick={() => setCurrentView('admin')}
          className={`nav-link ${currentView === 'admin' ? 'active' : ''}`}
        >
          <Shield className="w-3.5 h-3.5" />
          <span>Admin</span>
        </button>
      )}
    </>
  );

  return (
    <div className="header-container">
      <header id="header2">
        {/* Left: Brand */}
        <button
          type="button"
          className="headertext"
          id="headertext1"
          onClick={() => setCurrentView('home')}
        >
          <div className="logocontainer" id="logo">
            <img
              id="logoday"
              src={getAssetUrl('/pop-logo.webp')}
              alt="POP! Shop Logo"
            />
          </div>
          <div className="title">
            <h1>
              <span className="title-accent">POP!</span> Shop
            </h1>
          </div>
        </button>

        {/* Center: Unified Glass Pill Navigation */}
        <nav className="nav-center" id="desktop-nav" aria-label="Основна навігація">
          {navItems}
        </nav>

        {/* Right: Search, Theme, Region/Currency, Account */}
        <div className="header-right" id="desktop-controls">
          <form
            className="form"
            id="search-form"
            onSubmit={(e) => e.preventDefault()}
          >
            <label htmlFor="search">
              <input
                autoComplete="off"
                placeholder="Пошук фігурок..."
                id="search"
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (currentView !== 'search') setCurrentView('search');
                }}
                onFocus={() => {
                  if (searchQuery.trim() && currentView !== 'search') setCurrentView('search');
                }}
              />
              <span className="icon" aria-hidden="true">
                <Search className="w-4 h-4" />
              </span>
            </label>
          </form>

          <InstallAppButton variant="icon" />

          <ThemeToggle />

          <RegionCurrencySelector />

          <div className="header-auth-desktop">
            {user ? (
              <div className="flex items-center gap-2 pl-2 border-l border-[var(--divider-color)]">
                <div className="text-right hidden sm:block">
                  <span className="text-xs font-bold block leading-tight text-[var(--text-primary)]">
                    {user.name}
                  </span>
                  <span className="text-[10px] text-[#FF6B00] font-mono uppercase font-bold">
                    {user.role}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={logout}
                  className="glass-icon-btn hover:text-red-500"
                  title="Вийти"
                  aria-label="Вийти"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={onOpenAuth}
                className="price-button text-xs py-2 px-3.5"
              >
                <User className="w-3.5 h-3.5" />
                <span>Увійти</span>
              </button>
            )}
          </div>
        </div>
      </header>
    </div>
  );
};
