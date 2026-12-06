import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useCatalog } from './CatalogContext';

const KEY = 'uzbookstore_cart_v1';
const Ctx = createContext(null);
export const useCart = () => useContext(Ctx);

function read() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(v) ? v.filter((x) => Number.isInteger(x.id) && Number.isInteger(x.qty) && x.qty > 0) : [];
  } catch { return []; }
}

export function CartProvider({ children }) {
  const { books, loading } = useCatalog();
  const [lines, setLines] = useState(read);
  const [open, setOpen] = useState(false);

  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(lines)); } catch { /* storage full/blocked */ } }, [lines]);

  // Drop books that were deleted, clamp quantities to current stock.
  useEffect(() => {
    if (loading || !books.length) return;
    setLines((cur) => {
      const next = cur
        .map((l) => { const b = books.find((x) => x.id === l.id); return b && b.stock > 0 ? { ...l, qty: Math.min(l.qty, b.stock) } : null; })
        .filter(Boolean);
      return JSON.stringify(next) === JSON.stringify(cur) ? cur : next;
    });
  }, [books, loading]);

  const items = useMemo(
    () => lines.map((l) => ({ ...l, book: books.find((b) => b.id === l.id) })).filter((l) => l.book),
    [lines, books]
  );
  const count = items.reduce((s, l) => s + l.qty, 0);
  const subtotal = items.reduce((s, l) => s + l.qty * l.book.final_price, 0);
  const savings = items.reduce((s, l) => s + l.qty * (l.book.price - l.book.final_price), 0);

  const add = useCallback((book, qty = 1) => {
    let result = 'added';
    setLines((cur) => {
      const ex = cur.find((l) => l.id === book.id);
      const have = ex ? ex.qty : 0;
      const nextQty = Math.min(have + qty, book.stock);
      if (nextQty === have) { result = 'max'; return cur; }
      return ex ? cur.map((l) => (l.id === book.id ? { ...l, qty: nextQty } : l)) : [...cur, { id: book.id, qty: nextQty }];
    });
    return result;
  }, []);
  const setQty = useCallback((id, qty) => {
    setLines((cur) => cur.flatMap((l) => {
      if (l.id !== id) return [l];
      const b = books.find((x) => x.id === id);
      const q = Math.min(qty, b ? b.stock : qty);
      return q <= 0 ? [] : [{ ...l, qty: q }];
    }));
  }, [books]);
  const remove = useCallback((id) => setLines((cur) => cur.filter((l) => l.id !== id)), []);
  const clear = useCallback(() => setLines([]), []);

  const value = { items, count, subtotal, savings, add, setQty, remove, clear, open, openCart: () => setOpen(true), closeCart: () => setOpen(false) };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
