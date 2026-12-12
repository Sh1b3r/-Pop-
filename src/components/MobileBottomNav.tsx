import React from 'react';
import { Home, Search, LayoutGrid, ShoppingBag, User, Shield, LogOut } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

interface MobileBottomNavProps {
  currentView: string;
  setCurrentView: (view: string) => void;
  onOpenAuth: () => void;
  isAuthOpen: boolean;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  currentView,
  setCurrentView,
  onOpenAuth,
  isAuthOpen
}) => {
  const { totalCount } = useCart();
  const { user, logout } = useAuth();
  const isStaff = user && (user.role === 'SuperAdmin' || user.role === 'Manager');

  const navigate = (view: string) => {
    setCurrentView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <nav className="mobile-bottom-nav" aria-label="Мобільна навігація">
      <button
        type="button"
        onClick={() => navigate('home')}
        className={`mobile-bottom-tab ${currentView === 'home' && !isAuthOpen ? 'active' : ''}`}
        aria-label="Головна"
        title="Головна"
      >
        <Home className="w-5 h-5" />
        <span>Головна</span>
      </button>

      <button
        type="button"
        onClick={() => navigate('search')}
        className={`mobile-bottom-tab ${currentView === 'search' && !isAuthOpen ? 'active' : ''}`}
        aria-label="Пошук"
        title="Пошук"
      >
        <Search className="w-5 h-5" />
        <span>Пошук</span>
      </button>

      <button
        type="button"
        onClick={() => navigate('catalog')}
        className={`mobile-bottom-tab ${currentView === 'catalog' && !isAuthOpen ? 'active' : ''}`}
        aria-label="Каталог"
        title="Каталог"
      >
        <LayoutGrid className="w-5 h-5" />
        <span>Каталог</span>
      </button>

      <button
        type="button"
        onClick={() => navigate('cart')}
        className={`mobile-bottom-tab ${currentView === 'cart' && !isAuthOpen ? 'active' : ''}`}
        aria-label="Кошик"
        title="Кошик"
      >
        <span className="relative inline-flex">
          <ShoppingBag className="w-5 h-5" />
          {totalCount > 0 && (
            <span className="mobile-bottom-badge tabular-numbers">{totalCount}</span>
          )}
        </span>
        <span>Кошик</span>
      </button>

      {isStaff && (
        <button
          type="button"
          onClick={() => navigate('admin')}
          className={`mobile-bottom-tab ${currentView === 'admin' && !isAuthOpen ? 'active' : ''}`}
          aria-label="Admin"
          title="Admin"
        >
          <Shield className="w-5 h-5" />
          <span>Admin</span>
        </button>
      )}

      {user ? (
        <button
          type="button"
          onClick={() => navigate('profile')}
          className={`mobile-bottom-tab ${currentView === 'profile' ? 'active' : ''}`}
          aria-label="Профіль"
          title="Профіль"
        >
          <User className="w-5 h-5" />
          <span>Профіль</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={onOpenAuth}
          className={`mobile-bottom-tab ${isAuthOpen ? 'active' : ''}`}
          aria-label="Авторизація"
          title="Авторизація"
        >
          <User className="w-5 h-5" />
          <span>Увійти</span>
        </button>
      )}
    </nav>
  );
};
