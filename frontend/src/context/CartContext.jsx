import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

const CartContext = createContext(null);

/**
 * Returns a localStorage key unique to each user.
 * - Logged-in user  → "cart_user_<userId>"   (cart saved per account)
 * - Guest           → "cart_guest"
 *
 * Effect: logging out does NOT wipe your cart.
 * Logging back in restores exactly what you had.
 */
const getCartKey = () => {
  try {
    const user = localStorage.getItem('user');
    if (user) {
      const parsed = JSON.parse(user);
      if (parsed?.id) return `cart_user_${parsed.id}`;
    }
  } catch { /* ignore */ }
  return 'cart_guest';
};

const loadCart = (key) => {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
};

export const CartProvider = ({ children }) => {
  const [cartKey, setCartKey] = useState(getCartKey);
  const [cartItems, setCartItems] = useState(() => loadCart(getCartKey()));

  // Watch for login/logout (same tab) — poll every 800ms
  useEffect(() => {
    const interval = setInterval(() => {
      const newKey = getCartKey();
      setCartKey(prev => {
        if (prev === newKey) return prev;
        // Switch to the new user's cart
        setCartItems(loadCart(newKey));
        return newKey;
      });
    }, 800);
    return () => clearInterval(interval);
  }, []);

  // Also react to login/logout in other tabs
  useEffect(() => {
    const onStorage = () => {
      const newKey = getCartKey();
      setCartKey(prev => {
        if (prev === newKey) return prev;
        setCartItems(loadCart(newKey));
        return newKey;
      });
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  // Persist to localStorage on every change
  useEffect(() => {
    localStorage.setItem(cartKey, JSON.stringify(cartItems));
  }, [cartItems, cartKey]);

  const addToCart = useCallback((product, quantity = 1) => {
    setCartItems(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { ...product, quantity }];
    });
  }, []);

  const removeFromCart = useCallback((productId) => {
    setCartItems(prev => prev.filter(item => item.id !== productId));
  }, []);

  const updateQuantity = useCallback((productId, quantity) => {
    if (quantity < 1) return;
    setCartItems(prev =>
      prev.map(item => item.id === productId ? { ...item, quantity } : item)
    );
  }, []);

  const clearCart = useCallback(() => {
    setCartItems([]);
  }, []);

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <CartContext.Provider value={{
      cartItems,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      cartCount,
      cartTotal
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
};
