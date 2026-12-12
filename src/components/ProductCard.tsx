import React, { useState } from 'react';
import { Product } from '../types';
import { useCart } from '../context/CartContext';
import { usePricing } from '../context/PricingContext';
import { useWishlist } from '../context/WishlistContext';
import { sounds } from '../three/audioEffects';
import { ShoppingBag, Check, Heart } from 'lucide-react';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart } = useCart();
  const { getProductPrice, formatPrice, currency } = usePricing();
  const { isInWishlist, toggleWishlist, openQuickView } = useWishlist();
  const [isAdded, setIsAdded] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  if (imgFailed) return null;

  const { price } = getProductPrice(product);
  const liked = isInWishlist(product.id);
  const isStudioPhoto = product.image.startsWith('http');

  const handleBuy = (e: React.MouseEvent) => {
    e.stopPropagation();
    addToCart(product);
    sounds.playAddToCart();
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 1400);
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleWishlist(product);
  };

  return (
    <article className="product-card glass-card">
      {/* 1. Top Meta: Serial Badge + Wishlist Heart */}
      <div className="card-top-meta">
        <span className="card-serial" title={product.subtitle}>
          {product.subtitle}
        </span>
        <button
          type="button"
          onClick={handleWishlist}
          className={`wishlist-icon-btn ${liked ? 'liked' : ''}`}
          aria-label={liked ? 'Видалити з обраного' : 'Додати в обране'}
          title={liked ? 'В обраному' : 'Додати в обране'}
        >
          <Heart className={`w-3.5 h-3.5 ${liked ? 'fill-[#FF6B00] text-[#FF6B00]' : ''}`} />
        </button>
      </div>

      {/* 2. Figure Stage (click opens Quick View) */}
      <div
        className={`card-image-container cursor-pointer ${isStudioPhoto ? 'card-image-studio' : ''}`}
        onClick={() => openQuickView(product)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openQuickView(product);
          }
        }}
        aria-label={`Швидкий перегляд: ${product.title}`}
      >
        <img
          src={product.image}
          alt={product.title}
          className="product-image"
          draggable={false}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
        />
      </div>

      {/* 3. Title & Short Description */}
      <div className="card-body">
        <h3
          className="product-title cursor-pointer hover:text-[#FF6B00] transition-colors"
          title={product.title}
          onClick={() => openQuickView(product)}
        >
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
