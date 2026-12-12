import React, { createContext, useContext, useState, useEffect } from 'react';
import { Product, SupportedCurrency } from '../types';

export interface OrderRecordItem {
  id: string;
  title: string;
  image: string;
  quantity: number;
  unitPrice: number;
}

export interface OrderRecord {
  orderId: string;
  createdAt: string;
  totalFormatted: string;
  currency: SupportedCurrency;
  paymentMethod: string;
  customerEmail: string;
  customerName: string;
  items: OrderRecordItem[];
}

interface WishlistContextType {
  wishlist: Product[];
  isInWishlist: (id: string) => boolean;
  toggleWishlist: (product: Product) => void;
  clearWishlist: () => void;
  orders: OrderRecord[];
  addOrder: (order: OrderRecord) => void;
  quickViewProduct: Product | null;
  openQuickView: (product: Product) => void;
  closeQuickView: () => void;
}

const WISHLIST_KEY = 'pop_wishlist_v1';
const ORDERS_KEY = 'pop_order_history_v1';

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export const WishlistProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [wishlist, setWishlist] = useState<Product[]>(() => {
    try {
      const saved = localStorage.getItem(WISHLIST_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [orders, setOrders] = useState<OrderRecord[]>(() => {
    try {
      const saved = localStorage.getItem(ORDERS_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
    } catch {}
  }, [wishlist]);

  useEffect(() => {
    try {
      localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
    } catch {}
  }, [orders]);

  const isInWishlist = (id: string) => wishlist.some((p) => p.id === id);

  const toggleWishlist = (product: Product) => {
    setWishlist((prev) =>
      prev.some((p) => p.id === product.id)
        ? prev.filter((p) => p.id !== product.id)
        : [product, ...prev]
    );
  };

  const clearWishlist = () => setWishlist([]);

  const addOrder = (order: OrderRecord) => {
    setOrders((prev) => [order, ...prev].slice(0, 50));
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlist,
        isInWishlist,
        toggleWishlist,
        clearWishlist,
        orders,
        addOrder,
        quickViewProduct,
        openQuickView: (p) => setQuickViewProduct(p),
        closeQuickView: () => setQuickViewProduct(null)
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used within WishlistProvider');
  return ctx;
};
