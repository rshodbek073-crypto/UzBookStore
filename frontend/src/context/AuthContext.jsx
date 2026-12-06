import { createContext, useContext, useEffect, useState } from 'react';
import { api, getToken, setToken } from '../services/api';

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [token, setTok] = useState(getToken());
  const [email, setEmail] = useState(localStorage.getItem('uzbookstore_admin_email') || '');

  useEffect(() => {
    const onLogout = () => setTok(null);
    window.addEventListener('uzbookstore:logout', onLogout);
    return () => window.removeEventListener('uzbookstore:logout', onLogout);
  }, []);

  const login = async (e, p) => {
    const r = await api.login(e, p);
    setToken(r.token); setTok(r.token); setEmail(r.email);
    localStorage.setItem('uzbookstore_admin_email', r.email);
  };
  const logout = () => { setToken(null); setTok(null); };

  return <Ctx.Provider value={{ isAuthed: Boolean(token), email, login, logout }}>{children}</Ctx.Provider>;
}
