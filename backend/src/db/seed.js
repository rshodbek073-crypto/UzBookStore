import bcrypt from 'bcryptjs';
import { pool } from './pool.js';
import { config } from '../config.js';

const categories = [
  ['Badiiy adabiyot', 'badiiy-adabiyot', true],
  ['Biznes', 'biznes', true],
  ['Psixologiya', 'psixologiya', true],
  ['Ilm-fan', 'ilm-fan', true],
  ['Bolalar kitoblari', 'bolalar-kitoblari', true],
  ['Tarixiy', 'tarixiy', false],
  ['Zamonaviy', 'zamonaviy', false],
  ['Fantastika', 'fantastika', false],
  ['Detektiv', 'detektiv', false],
  ["O'zini rivojlantirish", 'ozini-rivojlantirish', false],
  ['IT va dasturlash', 'it-dasturlash', false],
  ['Diniy', 'diniy', false],
];

// [title, author, category, price, discount, stock, rating, sold, featured, color, description]
const books = [
  ["O'tkan kunlar", 'Abdulla Qodiriy', 'Badiiy adabiyot', 58000, 10, 40, 4.9, 980, true, '#8C4A2F', "O'zbek adabiyotining birinchi romani: Otabek va Kumushning sof muhabbati hamda XIX asr Turkiston hayoti tasviri."],
  ['Mehrobdan chayon', 'Abdulla Qodiriy', 'Badiiy adabiyot', 52000, 0, 25, 4.8, 640, false, '#5E3A28', "Xon saroyi fitnalari va oddiy odamlar taqdiri aks etgan tarixiy roman."],
  ['Kecha va kunduz', "Cho'lpon", 'Badiiy adabiyot', 62000, 15, 18, 4.8, 520, true, '#2F4B5E', "Mustamlaka davri o'zbek jamiyatining og'ir va teran badiiy manzarasi."],
  ['Ikki eshik orasi', "O'tkir Hoshimov", 'Badiiy adabiyot', 68000, 0, 30, 4.9, 870, true, '#4A3B2F', "Bir oila misolida o'tgan asr o'zbek xalqi hayotining haqqoniy yilnomasi."],
  ['Dunyoning ishlari', "O'tkir Hoshimov", 'Badiiy adabiyot', 45000, 5, 50, 4.9, 1120, false, '#A9743B', "Hayot, mehr va sabr haqidagi yurakka yaqin hikoyalar to'plami."],
  ['Sariq devni minib', "Xudoyberdi To'xtaboyev", 'Bolalar kitoblari', 39000, 0, 60, 4.8, 1500, true, '#C8883A', "Hoshimjon va uning do'stlarining sehrli sarguzashtlari - avlodlar sevgan bolalar kitobi."],
  ['Kichik shahzoda', 'Antuan de Sent-Ekzyuperi', 'Bolalar kitoblari', 48000, 10, 45, 4.9, 1340, true, '#3D6B8E', "Katta yoshlilarga ham, bolalarga ham bir xil yaqin falsafiy ertak."],
  ["Alisa mo'jizalar mamlakatida", 'Lyuis Kerrol', 'Bolalar kitoblari', 42000, 0, 35, 4.6, 410, false, '#7A4E8C', "Quyon inidan boshlangan g'aroyib va kulgili sayohat."],
  ["Boy ota, kambag'al ota", 'Robert Kiyosaki', 'Biznes', 79000, 20, 70, 4.7, 2100, true, '#2E5E4E', "Pul haqida moliyaviy savodxonlikni boshlaydigan mashhur kitob."],
  ['Noldan Birga', 'Piter Til', 'Biznes', 89000, 0, 22, 4.6, 450, false, '#1F3A5F', "Startaplar va yangi narsa yaratish haqida Silikon vodiysi tajribasi."],
  ['Yaxshidan Buyukka', 'Jim Kollinz', 'Biznes', 95000, 10, 28, 4.7, 560, false, '#6B4A2A', "Nega ba'zi kompaniyalar oddiy darajadan buyuklik sari ko'tariladi?"],
  ['Biznes qanday ishlaydi', 'Aziz Karimov', 'Biznes', 64000, 0, 33, 4.3, 190, false, '#9A5B3B', "Kichik biznes boshlovchilar uchun amaliy qo'llanma."],
  ["Insonning ma'no izlashi", 'Viktor Frankl', 'Psixologiya', 72000, 0, 38, 4.9, 760, true, '#3A3A4F', "Konslager tajribasidan tug'ilgan hayot ma'nosi haqidagi chuqur asar."],
  ['Tez va sekin fikrlash', 'Daniel Kaneman', 'Psixologiya', 115000, 15, 20, 4.6, 380, false, '#8C3F3F', "Aql qanday ishlashi va qarorlarimizdagi xatolar haqida."],
  ['Ongsiz qalb', 'Karl Gustav Yung', 'Psixologiya', 98000, 0, 15, 4.5, 210, false, '#4F5E3A', "Shaxs va ongsizlik tuzilishiga kirish."],
  ['Sapiens: Insoniyatning qisqa tarixi', 'Yuval Noy Xarari', 'Ilm-fan', 125000, 10, 42, 4.8, 910, true, '#B66B45', "Homo sapiens qanday qilib dunyoni egalladi - tarix va antropologiya."],
  ['Vaqtning qisqacha tarixi', 'Stiven Xoking', 'Ilm-fan', 86000, 0, 26, 4.7, 480, false, '#1E2F4D', "Katta portlashdan qora o'ralarigacha - kosmologiya oddiy tilda."],
  ['Genlar: Insoniyat tarixi', 'Siddxartha Mukerji', 'Ilm-fan', 132000, 5, 14, 4.7, 150, false, '#2F6B6B', "Genetika kashfiyotlari va ularning insoniyat taqdiriga ta'siri."],
  ['Odatlar kuchi', 'Jeyms Klir', "O'zini rivojlantirish", 82000, 15, 80, 4.8, 1800, true, '#C06A3A', "Kichik odatlar orqali katta natijalarga erishish tizimi."],
  ["Yetti ko'nikma", 'Stiven Kovi', "O'zini rivojlantirish", 85000, 0, 36, 4.6, 700, false, '#44505F', "Samarali odamlarning yetti odati."],
  ['Shaytanat', 'Tohir Malik', 'Detektiv', 70000, 0, 40, 4.7, 1050, true, '#3B2A2A', "Yurakni hapqirtiradigan sirli voqealar va milliy detektiv ruhi."],
  ['Sherlok Xolms: Tanlangan hikoyalar', 'Artur Konan Doyl', 'Detektiv', 56000, 10, 32, 4.8, 620, false, '#5A4A3A', "Dunyoning eng mashhur detektivi va uning ajoyib tergovlari."],
  ['Dyuna', 'Frenk Gerbert', 'Fantastika', 105000, 0, 19, 4.7, 430, false, '#C9A24A', "Cho'l sayyorasi, siyosat va taqdir haqidagi fantastik doston."],
  ['Toza kod', 'Robert Martin', 'IT va dasturlash', 118000, 10, 24, 4.7, 340, false, '#243B53', "Tushunarli va saqlanishi oson kod yozish san'ati."],
  ['Otamdan qolgan dalalar', "Tog'ay Murod", 'Tarixiy', 59000, 0, 27, 4.8, 520, false, '#6E5A2E', "Qishloq hayoti va inson taqdirining samimiy hikoyasi."],
];

const client = await pool.connect();
try {
  await client.query('BEGIN');
  const catIds = {};
  let i = 0;
  for (const [name, slug, isMain] of categories) {
    const r = await client.query(
      `INSERT INTO categories (name, slug, is_main, sort_order) VALUES ($1,$2,$3,$4)
       ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name RETURNING id`,
      [name, slug, isMain, i++]
    );
    catIds[name] = r.rows[0].id;
  }

  const { rows } = await client.query('SELECT COUNT(*)::int AS n FROM books');
  if (rows[0].n === 0) {
    for (const [title, author, cat, price, discount, stock, rating, sold, featured, color, desc] of books) {
      await client.query(
        `INSERT INTO books (title, author, description, price, discount_percent, stock, category_id, rating, sold, cover_color, is_featured, created_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11, NOW() - ($12 || ' days')::interval)`,
        [title, author, desc, price, discount, stock, catIds[cat], rating, sold, color, featured, String(Math.floor(Math.random() * 90))]
      );
    }
    console.log(`[seed] inserted ${books.length} books`);
  } else {
    console.log('[seed] books already exist - skipped');
  }

  if (!config.adminPassword || config.adminPassword === 'change-this-password') {
    console.warn('[seed] ADMIN_PASSWORD is not set (or is the example value) - admin user NOT created.');
  } else {
    const hash = await bcrypt.hash(config.adminPassword, 12);
    await client.query(
      `INSERT INTO admin_users (email, password_hash) VALUES ($1,$2)
       ON CONFLICT (email) DO UPDATE SET password_hash = EXCLUDED.password_hash`,
      [config.adminEmail.toLowerCase(), hash]
    );
    console.log(`[seed] admin user ready: ${config.adminEmail}`);
  }
  await client.query('COMMIT');
} catch (e) {
  await client.query('ROLLBACK');
  console.error('[seed] failed:', e.message);
  process.exitCode = 1;
} finally {
  client.release();
  await pool.end();
}
