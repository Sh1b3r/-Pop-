import React, { useState } from 'react';
import { Product } from '../types';
import { useCart } from '../context/CartContext';
import { usePricing } from '../context/PricingContext';
import { sounds } from '../three/audioEffects';
import { ShoppingBag, Check } from 'lucide-react';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart } = useCart();
  const { getProductPrice, formatPrice, currency } = usePricing();
  const [isAdded, setIsAdded] = useState(false);

  const { price } = getProductPrice(product);

  const handleBuy = (e: React.MouseEvent) => {
    e.stopPropagation();
    addToCart(product);
    sounds.playAddToCart();
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 1400);
  };

  return (
    <article className="product-card glass-card">
      {/* 1. Top Meta: Serial Badge */}
      <div className="card-top-meta">
        <span className="card-serial" title={product.subtitle}>
          {product.subtitle}
        </span>
      </div>

      {/* 2. Figure Stage */}
      <div className="card-image-container">
        <img
          src={product.image}
          alt={product.title}
          className="product-image"
          draggable={false}
          loading="lazy"
          onError={(e) => {
            const img = e.currentTarget;
            if (!img.dataset.fallback) {
              img.dataset.fallback = '1';
              img.src = '/pop-logo.webp';
            }
          }}
        />
      </div>

      {/* 3. Title & Short Description */}
      <div className="card-body">
        <h3 className="product-title" title={product.title}>
          {product.title}
        </h3>
        <p className="product-description">{product.description}</p>
      </div>

      {/* 4. Integrated Price & Single Tactile Action */}
      <div className="card-footer-row">
        <div className="card-price-block">
          <span className="card-price-label">Ціна</span>
          <span className="card-price-value tabular-numbers">
            {formatPrice(price, currency)}
          </span>
        </div>

        <button
          type="button"
          onClick={handleBuy}
          className="price-button"
          title="Додати в кошик"
        >
          {isAdded ? (
            <>
              <Check className="w-4 h-4" />
              <span>Додано</span>
            </>
          ) : (
            <>
              <ShoppingBag className="w-4 h-4" />
              <span>У кошик</span>
            </>
          )}
        </button>
      </div>
    </article>
  );
};
