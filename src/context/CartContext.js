import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const CART_STORAGE_KEY = 'dztech_mobile_cart';
const FREE_SHIPPING_THRESHOLD = 2000;
const STANDARD_SHIPPING_FEE = 350;

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);

  useEffect(() => {
    const loadCart = async () => {
      try {
        const raw = await AsyncStorage.getItem(CART_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) setItems(parsed);
        }
      } catch {
        // Ignore storage read errors
      }
    };
    loadCart();
  }, []);

  useEffect(() => {
    AsyncStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items)).catch(() => {});
  }, [items]);

  const addToCart = (product) => {
    const productId = product.id || product._id;
    let added = false;

    setItems((prev) => {
      const existing = prev.find((item) => item.id === productId);
      if (existing) {
        if (product.stock && existing.quantity >= product.stock) {
          return prev;
        }
        added = true;
        return prev.map((item) =>
          item.id === productId ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      if (product.stock <= 0) {
        return prev;
      }
      added = true;
      return [...prev, { ...product, id: productId, quantity: 1 }];
    });

    return added;
  };

  const removeFromCart = (productId) => {
    setItems((prev) => prev.filter((item) => item.id !== productId));
  };

  const increaseQuantity = (productId) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id === productId) {
          if (item.stock && item.quantity >= item.stock) return item;
          return { ...item, quantity: item.quantity + 1 };
        }
        return item;
      })
    );
  };

  const decreaseQuantity = (productId) => {
    setItems((prev) =>
      prev
        .map((item) =>
          item.id === productId ? { ...item, quantity: item.quantity - 1 } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const clearCart = () => {
    setItems([]);
  };

  const summary = useMemo(() => {
    const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
    const totalAmount = Number(
      items.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2)
    );
    const isFreeShipping = totalAmount >= FREE_SHIPPING_THRESHOLD;
    const shippingFee = items.length === 0 || isFreeShipping ? 0 : STANDARD_SHIPPING_FEE;
    const grandTotal = Number((totalAmount + shippingFee).toFixed(2));
    const remainingForFree = Math.max(0, FREE_SHIPPING_THRESHOLD - totalAmount);

    return {
      totalQuantity,
      totalAmount,
      isFreeShipping,
      shippingFee,
      grandTotal,
      remainingForFree,
      freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
    };
  }, [items]);

  return (
    <CartContext.Provider
      value={{
        items,
        ...summary,
        addToCart,
        removeFromCart,
        increaseQuantity,
        decreaseQuantity,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used inside a CartProvider');
  }
  return ctx;
};
