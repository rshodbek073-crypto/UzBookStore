import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../services/api';

const Ctx = createContext(null);
export const useCatalog = () => useContext(Ctx);

export function CatalogProvider({ children }) {
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const [b, c] = await Promise.all([api.books(), api.categories()]);
      if (!Array.isArray(b) || !Array.isArray(c)) throw new Error("Server javobi noto'g'ri");
      setBooks(b); setCategories(c);
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const value = useMemo(() => ({ books, categories, loading, error, reload: load }), [books, categories, loading, error, load]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
