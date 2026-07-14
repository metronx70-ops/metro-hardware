import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';

// eslint-disable-next-line react-refresh/only-export-components
export const CartContext = createContext(null);

const CART_KEY = 'mh_cart';

// A cart line is uniquely identified by product + selected variant.
function lineKey(productId, variantId) {
  return `${productId}::${variantId || 'base'}`;
}

/**
 * Client-side cart. Persisted to LocalStorage so it survives reloads while
 * the buyer browses. Cleared after a successful order.
 */
export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const raw = localStorage.getItem(CART_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
  }, [items]);

  const addItem = useCallback((line, qty = 1) => {
    setItems((prev) => {
      const key = lineKey(line.productId, line.variantId);
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) =>
          i.key === key ? { ...i, quantity: i.quantity + qty } : i
        );
      }
      return [...prev, { ...line, key, quantity: qty }];
    });
  }, []);

  const setQuantity = useCallback((key, quantity) => {
    setItems((prev) =>
      prev
        .map((i) => (i.key === key ? { ...i, quantity } : i))
        .filter((i) => i.quantity > 0)
    );
  }, []);

  const increment = useCallback(
    (key) =>
      setItems((prev) =>
        prev.map((i) => (i.key === key ? { ...i, quantity: i.quantity + 1 } : i))
      ),
    []
  );

  const decrement = useCallback(
    (key) =>
      setItems((prev) =>
        prev
          .map((i) => (i.key === key ? { ...i, quantity: i.quantity - 1 } : i))
          .filter((i) => i.quantity > 0)
      ),
    []
  );

  const removeItem = useCallback(
    (key) => setItems((prev) => prev.filter((i) => i.key !== key)),
    []
  );

  const clear = useCallback(() => setItems([]), []);

  const { count, total } = useMemo(() => {
    return items.reduce(
      (acc, i) => {
        acc.count += i.quantity;
        acc.total += i.price * i.quantity;
        return acc;
      },
      { count: 0, total: 0 }
    );
  }, [items]);

  const value = useMemo(
    () => ({
      items,
      count,
      total,
      addItem,
      setQuantity,
      increment,
      decrement,
      removeItem,
      clear,
    }),
    [items, count, total, addItem, setQuantity, increment, decrement, removeItem, clear]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
