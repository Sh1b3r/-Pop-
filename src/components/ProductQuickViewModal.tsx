import React, { useState, useEffect } from 'react';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { usePricing } from '../context/PricingContext';
import { sounds } from '../three/audioEffects';
import { X, Heart, ShoppingBag, Check, Plus, Minus, ShieldCheck, Truck } from 'lucide-react';

export const ProductQuickViewModal: React.FC = () => {
  const { quickViewProduct, closeQuickView, isInWishlist, toggleWishlist } = useWishlist();
  const { addToCart } = useCart();
  const { getProductPrice, formatPrice, currency } = usePricing();

  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    setQty(1);
    setAdded(false);
  }, [quickViewProduct?.id]);

  useEffect(() => {
    if (!quickViewProduct) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeQuickView();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [quickViewProduct, closeQuickView]);

  if (!quickViewProduct) return null;

  const { price } = getProductPrice(quickViewProduct);
  const liked = isInWishlist(quickViewProduct.id);
  const isStudioPhoto = quickViewProduct.image.startsWith('http');

  const handleAdd = () => {
    for (let i = 0; i < qty; i++) {
      addToCart(quickViewProduct);
    }
    sounds.playAddToCart();
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  };

  return (
    <div className="modal-overlay" onClick={closeQuickView}>
      <div
        className="glass-modal w-full max-w-2xl p-5 sm:p-7 relative max-h-[92vh] overflow-y-auto"
        style={{ color: 'var(--text-primary)' }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="quick-view-title"
      >
        <button
          type="button"
          onClick={closeQuickView}
          className="glass-icon-btn absolute top-4 right-4 z-10"
          aria-label="Закрити"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          {/* Left: Showcase Stage */}
          <div
            className={`rounded-2xl p-5 flex items-center justify-center min-h-[260px] border border-[var(--divider-color)] ${
              isStudioPhoto ? 'bg-white' : ''
            }`}
            style={!isStudioPhoto ? { background: 'var(--stage-bg)' } : undefined}
          >
            <img
              src={quickViewProduct.image}
              alt={quickViewProduct.title}
              referrerPolicy="no-referrer"
              className="max-h-[260px] max-w-full object-contain drop-shadow-xl"
            />
          </div>

          {/* Right: Details & Actions */}
          <div className="flex flex-col gap-3.5">
            <div>
              <span className="inline-block text-[11px] font-bold px-2.5 py-1 rounded-lg bg-[var(--pill-bg)] border border-[var(--glass-border)] text-[var(--text-secondary)] mb-2">
                {quickViewProduct.subtitle}
              </span>
              <h2 id="quick-view-title" className="text-xl sm:text-2xl font-black leading-tight">
                {quickViewProduct.title}
              </h2>
            </div>

            <p className="text-xs sm:text-sm leading-relaxed text-[var(--text-secondary)]">
              {quickViewProduct.description}
            </p>

            {quickViewProduct.tags && quickViewProduct.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {quickViewProduct.tags.map((tag) => (
                  <span
                    key={tag}
                    className="text-[10.5px] font-bold px-2 py-0.5 rounded-full bg-[#FF6B00]/12 text-[#FF6B00] border border-[#FF6B00]/30"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}

            <div className="flex items-center justify-between pt-2 border-t border-[var(--divider-color)]">
              <div>
                <span className="text-[10px] uppercase tracking-wider font-bold text-[var(--text-muted)] block">
                  Ціна
                </span>
                <span className="text-2xl font-black text-[#FF6B00] tabular-numbers">
                  {formatPrice(price * qty, currency)}
                </span>
              </div>

              {/* Quantity Stepper */}
              <div className="flex items-center gap-2 bg-[var(--pill-bg)] p-1 rounded-xl border border-[var(--glass-border)]">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="p-1.5 rounded-lg hover:bg-[var(--glass-bg-elevated)] transition-colors"
                  aria-label="Зменшити кількість"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-6 text-center text-sm font-bold tabular-numbers">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(20, q + 1))}
                  className="p-1.5 rounded-lg hover:bg-[var(--glass-bg-elevated)] transition-colors"
                  aria-label="Збільшити кількість"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={handleAdd}
                className="btn-accent flex-1 py-3 text-xs sm:text-sm"
              >
                {added ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Додано до кошика!</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" />
                    <span>Додати в кошик</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(quickViewProduct)}
                className={`glass-icon-btn w-11 h-11 shrink-0 ${
                  liked ? 'text-[#FF6B00] border-[#FF6B00]' : ''
                }`}
                aria-label={liked ? 'Видалити з обраного' : 'Додати в обране'}
                title={liked ? 'В обраному' : 'Додати в обране'}
              >
                <Heart className={`w-4 h-4 ${liked ? 'fill-[#FF6B00] text-[#FF6B00]' : ''}`} />
              </button>
            </div>

            <div className="flex items-center gap-4 text-[11px] text-[var(--text-muted)] pt-1">
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-[#FF6B00]" />
                100% Оригінал Funko
              </span>
              <span className="inline-flex items-center gap-1">
                <Truck className="w-3.5 h-3.5 text-[#FF6B00]" />
                Швидка доставка
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
