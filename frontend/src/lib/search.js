const norm = (s) => String(s || '').toLowerCase().replace(/[ʻʼ`’‘']/g, '').replace(/\s+/g, ' ').trim();

export function filterBooks(books, { q, category }) {
  const terms = norm(q).split(' ').filter(Boolean);
  return books.filter((b) => {
    if (category && b.category_slug !== category) return false;
    if (!terms.length) return true;
    const hay = norm(`${b.title} ${b.author} ${b.category}`);
    return terms.every((t) => hay.includes(t));
  });
}

export function sortBooks(list, sort) {
  const a = [...list];
  switch (sort) {
    case 'cheap': return a.sort((x, y) => x.final_price - y.final_price);
    case 'expensive': return a.sort((x, y) => y.final_price - x.final_price);
    case 'popular': return a.sort((x, y) => y.sold - x.sold);
    case 'new': return a.sort((x, y) => new Date(y.created_at) - new Date(x.created_at));
    default: return a;
  }
}
