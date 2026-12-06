export const formatUZS = (n) => `${new Intl.NumberFormat('ru-RU').format(Math.round(n || 0)).replace(/\u00a0/g, ' ')} so'm`;

export const formatDateTime = (d) =>
  new Intl.DateTimeFormat('uz-UZ', {
    timeZone: 'Asia/Tashkent', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hour12: false,
  }).format(new Date(d));

/** "901234567" -> "+998 90 123 45 67" (as the user types) */
export function formatPhoneInput(raw) {
  let d = String(raw).replace(/\D/g, '');
  if (d.startsWith('998')) d = d.slice(3);
  d = d.slice(0, 9);
  const parts = [d.slice(0, 2), d.slice(2, 5), d.slice(5, 7), d.slice(7, 9)].filter(Boolean);
  return `+998${parts.length ? ' ' + parts.join(' ') : ''}`;
}
export const isValidPhone = (v) => String(v).replace(/\D/g, '').replace(/^998/, '').length === 9;
