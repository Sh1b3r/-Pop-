import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import { ProductCard } from './ProductCard';
import { Heart, Package, LogOut, User, ShoppingBag, Trash2, Shield } from 'lucide-react';

interface ProfileViewProps {
  onGoToCatalog: () => void;
  onGoToAdmin?: () => void;
  onLoggedOut: () => void;
  initialTab?: 'wishlist' | 'orders';
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  onGoToCatalog,
  onGoToAdmin,
  onLoggedOut,
  initialTab = 'wishlist'
}) => {
  const { user, logout } = useAuth();
  const { wishlist, clearWishlist, orders } = useWishlist();
  const [activeTab, setActiveTab] = useState<'wishlist' | 'orders'>(initialTab);

  const isStaff = user && (user.role === 'SuperAdmin' || user.role === 'Manager');

  const handleLogout = () => {
    logout();
    onLoggedOut();
  };

  return (
    <main className="main-content max-w-5xl mx-auto">
      {/* Profile Header */}
      <div className="glass-panel p-5 sm:p-6 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-[#FF6B00]/15 border border-[#FF6B00]/35 text-[#FF6B00] flex items-center justify-center shrink-0">
            <User className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl sm:text-2xl font-black tracking-tight text-[var(--text-primary)]">
                {user ? user.name : 'Обране та замовлення'}
              </h1>
              {user && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-[#FF6B00]/15 text-[#FF6B00] border border-[#FF6B00]/35">
                  {user.role}
                </span>
              )}
            </div>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              {user ? user.email : 'Ваші збережені фігурки Funko POP! та історія замовлень'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {isStaff && onGoToAdmin && (
            <button type="button" onClick={onGoToAdmin} className="btn-secondary text-xs py-2 px-3.5">
              <Shield className="w-3.5 h-3.5 text-[#FF6B00]" />
              <span>Admin панель</span>
            </button>
          )}
          {user && (
            <button
              type="button"
              onClick={handleLogout}
              className="btn-secondary text-xs py-2 px-3.5 hover:text-red-500"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Вийти</span>
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center justify-between gap-3 mb-6 flex-wrap">
        <div className="inline-flex bg-[var(--pill-bg)] p-1 rounded-2xl border border-[var(--glass-border)]">
          <button
            type="button"
            onClick={() => setActiveTab('wishlist')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all inline-flex items-center gap-2 cursor-pointer ${
              activeTab === 'wishlist'
                ? 'bg-[#FF6B00] text-white shadow-sm'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Heart className="w-3.5 h-3.5" />
            <span>Обране ({wishlist.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('orders')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all inline-flex items-center gap-2 cursor-pointer ${
              activeTab === 'orders'
                ? 'bg-[#FF6B00] text-white shadow-sm'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Package className="w-3.5 h-3.5" />
            <span>Історія замовлень ({orders.length})</span>
          </button>
        </div>

        {activeTab === 'wishlist' && wishlist.length > 0 && (
          <button
            type="button"
            onClick={clearWishlist}
            className="text-xs font-bold text-red-500 hover:text-red-400 inline-flex items-center gap-1.5 py-1.5 px-3 rounded-xl hover:bg-red-500/10 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Очистити обране</span>
          </button>
        )}
      </div>

      {/* Wishlist Tab */}
      {activeTab === 'wishlist' ? (
        wishlist.length === 0 ? (
          <div className="glass-panel p-12 text-center max-w-md mx-auto my-8">
            <Heart className="w-12 h-12 text-[#FF6B00] mx-auto mb-3 opacity-75" />
            <h3 className="text-lg font-bold mb-1">Список обраного порожній</h3>
            <p className="text-xs text-[var(--text-secondary)] mb-5">
              Натискайте на сердечко на будь-якій фігурці, щоб зберегти її у свою колекцію бажань.
            </p>
            <button type="button" onClick={onGoToCatalog} className="btn-accent text-xs py-2.5 px-6">
              Перейти до каталогу
            </button>
          </div>
        ) : (
          <div className="product-grid">
            {wishlist.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )
      ) : orders.length === 0 ? (
        <div className="glass-panel p-12 text-center max-w-md mx-auto my-8">
          <ShoppingBag className="w-12 h-12 text-[#FF6B00] mx-auto mb-3 opacity-75" />
          <h3 className="text-lg font-bold mb-1">Ще немає замовлень</h3>
          <p className="text-xs text-[var(--text-secondary)] mb-5">
            Після оформлення замовлення воно автоматично з'явиться тут із номером та складом.
          </p>
          <button type="button" onClick={onGoToCatalog} className="btn-accent text-xs py-2.5 px-6">
            Обрати фігурку
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((ord) => (
            <div key={ord.orderId} className="glass-panel p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--divider-color)]">
                <div>
                  <span className="font-mono font-black text-sm text-[#FF6B00]">
                    #{ord.orderId}
                  </span>
                  <span className="text-xs text-[var(--text-muted)] ml-3">
                    {new Date(ord.createdAt).toLocaleString('uk-UA')}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-green-500/15 text-green-500 border border-green-500/30">
                    Прийнято
                  </span>
                  <span className="font-black text-base tabular-numbers">
                    {ord.totalFormatted}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {ord.items.map((it) => (
                  <div
                    key={it.id}
                    className="flex items-center gap-3 p-2.5 rounded-xl bg-[var(--pill-bg)] border border-[var(--glass-border)]"
                  >
                    <img
                      src={it.image}
                      alt={it.title}
                      referrerPolicy="no-referrer"
                      className="w-11 h-11 rounded-lg object-contain bg-white/90 p-1 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold truncate">{it.title}</div>
                      <div className="text-[11px] text-[var(--text-muted)]">
                        Кількість: {it.quantity} шт.
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
};
