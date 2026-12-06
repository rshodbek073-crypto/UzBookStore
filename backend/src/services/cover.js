import sharp from 'sharp';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const uploadsDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../uploads');

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[c]));

function wrap(text, max) {
  const words = String(text).split(/\s+/);
  const lines = [];
  let cur = '';
  for (const w of words) {
    if ((cur + ' ' + w).trim().length > max && cur) { lines.push(cur); cur = w; }
    else cur = (cur + ' ' + w).trim();
  }
  if (cur) lines.push(cur);
  return lines.slice(0, 5);
}

/** Generated book cover (used when no cover image has been uploaded). Always a real PNG so Telegram accepts it. */
export async function generateCoverPng({ title, author, color = '#B66B45' }) {
  const lines = wrap(title, 15);
  const titleSvg = lines
    .map((l, i) => `<text x="300" y="${330 + i * 62}" text-anchor="middle" font-family="DejaVu Serif, Georgia, serif" font-size="52" font-weight="700" fill="#FFF8EC">${esc(l)}</text>`)
    .join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="900" viewBox="0 0 600 900">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="${esc(color)}"/><stop offset="1" stop-color="#1d1713"/></linearGradient></defs>
  <rect width="600" height="900" fill="url(#g)"/>
  <rect x="34" y="34" width="532" height="832" fill="none" stroke="#FFF8EC" stroke-opacity=".55" stroke-width="3"/>
  <rect x="0" y="0" width="26" height="900" fill="#000" fill-opacity=".25"/>
  <text x="300" y="150" text-anchor="middle" font-family="DejaVu Sans, Arial, sans-serif" font-size="22" letter-spacing="8" fill="#FFF8EC" fill-opacity=".8">UZBOOKSTORE</text>
  <line x1="240" y1="185" x2="360" y2="185" stroke="#FFF8EC" stroke-opacity=".6" stroke-width="2"/>
  ${titleSvg}
  <text x="300" y="800" text-anchor="middle" font-family="DejaVu Sans, Arial, sans-serif" font-size="28" fill="#FFF8EC" fill-opacity=".92">${esc(author)}</text>
</svg>`;
  return sharp(Buffer.from(svg)).png({ compressionLevel: 8 }).toBuffer();
}

/** Returns { buffer, filename } for a book row (uploaded file or generated cover). */
export async function getCoverFile(book) {
  if (book.cover_url && book.cover_url.startsWith('/uploads/')) {
    const file = path.join(uploadsDir, path.basename(book.cover_url));
    try {
      return { buffer: await fs.readFile(file), filename: path.basename(file) };
    } catch { /* fall through to generated cover */ }
  }
  return { buffer: await generateCoverPng({ title: book.title, author: book.author, color: book.cover_color }), filename: `book-${book.id || 'x'}.png` };
}
