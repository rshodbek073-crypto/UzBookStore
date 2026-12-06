import { config } from '../config.js';
import { getCoverFile } from './cover.js';
import { query } from '../db/pool.js';

const API = () => `https://api.telegram.org/bot${config.telegramToken}`;
const esc = (s) => String(s ?? '').replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const money = (n) => new Intl.NumberFormat('en-US').format(n);

export const formatTashkent = (date) =>
  new Intl.DateTimeFormat('uz-UZ', {
    timeZone: 'Asia/Tashkent', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false,
  }).format(new Date(date));

export const telegramConfigured = () => Boolean(config.telegramToken && config.telegramChatId);

async function call(method, body) {
  const res = await fetch(`${API()}/${method}`, { method: 'POST', body });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || !json.ok) throw new Error(`Telegram ${method} failed: ${res.status} ${json.description || ''}`);
  return json.result;
}

async function sendMessage(text) {
  const form = new FormData();
  form.append('chat_id', config.telegramChatId);
  form.append('text', text);
  form.append('parse_mode', 'HTML');
  form.append('disable_web_page_preview', 'true');
  return call('sendMessage', form);
}

async function post(method, form) { return call(method, form); }

function buildText(order, items) {
  const lines = items.map(
    (it, i) =>
      `${i + 1}. <b>${esc(it.title)}</b>\n   ✍️ ${esc(it.author)}\n   🔢 ${it.quantity} × ${money(it.unit_price)} = <b>${money(it.quantity * it.unit_price)} UZS</b>`
  );
  return [
    '📚 <b>NEW BOOK ORDER</b>',
    '',
    `🆔 <b>Order ID:</b> #${order.order_no}`,
    '',
    '📖 <b>ORDERED BOOKS:</b>',
    lines.join('\n'),
    '',
    `💰 <b>TOTAL: ${money(order.total)} UZS</b>`,
    '',
    '👤 <b>CUSTOMER INFORMATION:</b>',
    `• Full name: ${esc(order.full_name)}`,
    `• Phone: ${esc(order.phone)}`,
    '',
    '📍 <b>DELIVERY INFORMATION:</b>',
    `• Region: ${esc(order.region)}`,
    `• District: ${esc(order.district)}`,
    `• Address: ${esc(order.address)}`,
    order.notes ? `• Notes: ${esc(order.notes)}` : null,
    '',
    '🕒 <b>ORDER DATE AND TIME (Asia/Tashkent):</b>',
    formatTashkent(order.created_at),
  ].filter((l) => l !== null).join('\n');
}

/**
 * Notifies the administrator. Never throws: the order is already saved,
 * so a Telegram outage must not fail the customer's checkout.
 */
export async function notifyNewOrder(order, items, books) {
  if (!telegramConfigured()) {
    console.warn(`[telegram] not configured - skipped notification for order #${order.order_no}`);
    return false;
  }
  try {
    await sendMessage(buildText(order, items));

    // One photo per distinct book (multipart upload, so it works even when the API is not publicly reachable).
    const photos = [];
    for (const it of items) {
      const book = books.find((b) => b.id === it.book_id);
      if (!book) continue;
      try {
        const { buffer, filename } = await getCoverFile(book);
        photos.push({ it, buffer, filename });
      } catch (e) {
        console.error(`[telegram] cover for book ${book.id} failed:`, e.message);
      }
    }

    if (photos.length === 1) {
      const form = new FormData();
      form.append('chat_id', config.telegramChatId);
      form.append('caption', `🖼 ${photos[0].it.title} - ${photos[0].it.author} (×${photos[0].it.quantity})`.slice(0, 1024));
      form.append('photo', new Blob([photos[0].buffer], { type: 'image/png' }), photos[0].filename);
      await post('sendPhoto', form);
    } else if (photos.length > 1) {
      // Telegram media groups accept 2-10 items per request.
      for (let i = 0; i < photos.length; i += 10) {
        const chunk = photos.slice(i, i + 10);
        if (chunk.length === 1) {
          const form = new FormData();
          form.append('chat_id', config.telegramChatId);
          form.append('caption', `🖼 ${chunk[0].it.title} (×${chunk[0].it.quantity})`.slice(0, 1024));
          form.append('photo', new Blob([chunk[0].buffer], { type: 'image/png' }), chunk[0].filename);
          await post('sendPhoto', form);
          continue;
        }
        const form = new FormData();
        form.append('chat_id', config.telegramChatId);
        form.append(
          'media',
          JSON.stringify(chunk.map((p, idx) => ({
            type: 'photo',
            media: `attach://photo${idx}`,
            caption: `🖼 ${p.it.title} - ${p.it.author} (×${p.it.quantity})`.slice(0, 1024),
          })))
        );
        chunk.forEach((p, idx) => form.append(`photo${idx}`, new Blob([p.buffer], { type: 'image/png' }), p.filename));
        await post('sendMediaGroup', form);
      }
    }

    await query('UPDATE orders SET telegram_sent = TRUE WHERE id = $1', [order.id]);
    console.log(`[telegram] order #${order.order_no} sent`);
    return true;
  } catch (e) {
    console.error(`[telegram] order #${order.order_no} notification failed:`, e.message);
    return false;
  }
}
