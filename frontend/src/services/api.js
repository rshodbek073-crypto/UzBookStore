const BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
const TOKEN_KEY = 'uzbookstore_admin_token';

export const imageUrl = (u) => (!u ? '' : /^https?:/.test(u) ? u : BASE + u);
export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (t) => (t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY));

export class ApiError extends Error {
  constructor(message, status, errors) { super(message); this.status = status; this.errors = errors || {}; }
}

async function request(path, { method = 'GET', body, auth = false, form } = {}) {
  const headers = {};
  if (body) headers['Content-Type'] = 'application/json';
  if (auth) headers.Authorization = `Bearer ${getToken()}`;
  let res;
  try {
    res = await fetch(BASE + path, { method, headers, body: form || (body ? JSON.stringify(body) : undefined) });
  } catch {
    throw new ApiError("Server bilan aloqa yo'q. Internetni tekshiring.", 0);
  }
  const raw = await res.text();
  let data = null;
  try { data = JSON.parse(raw); } catch { /* not JSON */ }
  if (data === null) {
    throw new ApiError("Server javobi noto'g'ri. API manzili (VITE_API_URL) to'g'ri ekanini tekshiring.", res.status || 0);
  }
  if (!res.ok) {
    if (res.status === 401 && auth) { setToken(null); window.dispatchEvent(new Event('uzbookstore:logout')); }
    throw new ApiError(data.error || 'Xatolik yuz berdi', res.status, data.errors);
  }
  return data;
}

export const api = {
  categories: () => request('/api/categories'),
  books: () => request('/api/books'),
  book: (id) => request(`/api/books/${id}`),
  regions: () => request('/api/regions'),
  createOrder: (payload) => request('/api/orders', { method: 'POST', body: payload }),
  login: (email, password) => request('/api/auth/login', { method: 'POST', body: { email, password } }),
  admin: {
    stats: () => request('/api/admin/stats', { auth: true }),
    orders: (status) => request(`/api/admin/orders${status ? `?status=${encodeURIComponent(status)}` : ''}`, { auth: true }),
    order: (id) => request(`/api/admin/orders/${id}`, { auth: true }),
    setStatus: (id, status) => request(`/api/admin/orders/${id}/status`, { method: 'PATCH', body: { status }, auth: true }),
    books: () => request('/api/admin/books', { auth: true }),
    createBook: (b) => request('/api/admin/books', { method: 'POST', body: b, auth: true }),
    updateBook: (id, b) => request(`/api/admin/books/${id}`, { method: 'PUT', body: b, auth: true }),
    setStock: (id, stock) => request(`/api/admin/books/${id}/stock`, { method: 'PATCH', body: { stock }, auth: true }),
    deleteBook: (id) => request(`/api/admin/books/${id}`, { method: 'DELETE', auth: true }),
    upload: (file) => { const f = new FormData(); f.append('cover', file); return request('/api/admin/upload', { method: 'POST', form: f, auth: true }); },
    createCategory: (c) => request('/api/admin/categories', { method: 'POST', body: c, auth: true }),
    updateCategory: (id, c) => request(`/api/admin/categories/${id}`, { method: 'PUT', body: c, auth: true }),
    deleteCategory: (id) => request(`/api/admin/categories/${id}`, { method: 'DELETE', auth: true }),
  },
};
