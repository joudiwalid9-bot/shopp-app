import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';

import { wishlistApi } from '../api';
import { useAuth } from './AuthContext';

const WishlistContext = createContext(null);
const KEY = 'tag.wishlist';
const EMPTY = { products: [], count: 0 };

export function WishlistProvider({ children }) {
  const { isAuthed, isAdmin, ready } = useAuth();
  const [wishlist, setWishlist] = useState(() => {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : EMPTY;
  });

  const store = useCallback((w) => {
    setWishlist(w);
    localStorage.setItem(KEY, JSON.stringify(w));
  }, []);

  const refresh = useCallback(async () => {
    if (!isAuthed || isAdmin) return; // admins don't have a wishlist
    try {
      store(await wishlistApi.get());
    } catch {
      /* keep cached copy */
    }
  }, [isAuthed, isAdmin, store]);

  useEffect(() => {
    if (!ready) return;
    if (isAuthed && !isAdmin) refresh();
    else store(EMPTY);
  }, [ready, isAuthed, isAdmin, refresh, store]);

  const has = useCallback((id) => wishlist.products.some((p) => p.id === id), [wishlist]);

  const add = useCallback(
    async (productId) => {
      store(await wishlistApi.add(productId));
    },
    [store]
  );

  const remove = useCallback(
    async (productId) => {
      store(await wishlistApi.remove(productId));
    },
    [store]
  );

  const toggle = useCallback(
    async (productId) => {
      if (wishlist.products.some((p) => p.id === productId)) return remove(productId);
      return add(productId);
    },
    [wishlist, add, remove]
  );

  const value = useMemo(
    () => ({ wishlist, has, add, remove, toggle, refresh }),
    [wishlist, has, add, remove, toggle, refresh]
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export const useWishlist = () => useContext(WishlistContext);
