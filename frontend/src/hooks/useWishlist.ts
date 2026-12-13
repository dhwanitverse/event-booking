import { useCallback, useEffect, useState } from 'react';

const STORAGE_KEY = 'ticketverse_wishlist';

export function useWishlist() {
  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(wishlistIds));
    } catch {
      // ignore storage errors
    }
  }, [wishlistIds]);

  const toggleWishlist = useCallback((eventId: string) => {
    setWishlistIds((prev) =>
      prev.includes(eventId) ? prev.filter((id) => id !== eventId) : [...prev, eventId]
    );
  }, []);

  const isWishlisted = useCallback(
    (eventId: string) => wishlistIds.includes(eventId),
    [wishlistIds]
  );

  return { wishlistIds, toggleWishlist, isWishlisted };
}
