import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';

import { cartApi } from '../api';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);
const KEY = 'tag.cart';
const EMPTY = { items: [], totalPrice: 0, count: 0 };

export function CartProvider({ children }) {
  const { isAuthed, isAdmin, ready } = useAuth();
  const [cart, setCart] = useState(() => {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : EMPTY;
  });
  const [loading, setLoading] = useState(false);

  // Cache the cart so the navbar count is instant on reload.
  const store = useCallback((c) => {
    setCart(c);
    localStorage.setItem(KEY, JSON.stringify(c));
  }, []);

  const refresh = useCallback(async () => {
    if (!isAuthed || isAdmin) return; // admins don't have a cart
    setLoading(true);
    try {
      store(await cartApi.get());
    } catch {
      /* keep the cached copy */
    } finally {
      setLoading(false);
    }
  }, [isAuthed, isAdmin, store]);

  useEffect(() => {
    if (!ready) return;
    if (isAuthed && !isAdmin) refresh();
    else store(EMPTY);
  }, [ready, isAuthed, isAdmin, refresh, store]);

  const add = useCallback(
    async (product, quantity, size) => {
      const updated = await cartApi.add({ product, quantity, size });
      store(updated);
      return updated;
    },
    [store]
  );

  const setQuantity = useCallback(
    async (itemId, quantity) => {
      const updated = await cartApi.setItem(itemId, quantity);
      store(updated);
      return updated;
    },
    [store]
  );

  const removeItem = useCallback(
    async (itemId) => {
      const updated = await cartApi.removeItem(itemId);
      store(updated);
      return updated;
    },
    [store]
  );

  const clear = useCallback(async () => {
    const updated = await cartApi.clear();
    store(updated);
  }, [store]);

  // The server empties the cart on checkout; mirror that without a round-trip.
  const markEmptied = useCallback(() => store(EMPTY), [store]);

  const value = useMemo(
    () => ({ cart, loading, refresh, add, setQuantity, removeItem, clear, markEmptied }),
    [cart, loading, refresh, add, setQuantity, removeItem, clear, markEmptied]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => useContext(CartContext);
