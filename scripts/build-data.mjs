#!/usr/bin/env node
/**
 * Скачивает большие JSON из ByMykel/CSGO-API один раз (кэш в .cache/)
 * и собирает компактную базу public/data/db.json только с нужными полями.
 *
 *   node scripts/build-data.mjs            — собрать базу (скачает исходники, если их нет в кэше)
 *   node scripts/build-data.mjs --refresh  — перекачать исходники
 *   node scripts/build-data.mjs --images   — дополнительно скачать картинки в public/img
 *                                            и прописать локальные пути (для офлайн-хостинга)
 */
import { mkdir, readFile, writeFile, access } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { REAL_CASES, QUALITY_CASES, CUSTOM_CASES } from './cases.config.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const CACHE = join(root, '.cache');
const OUT = join(root, 'public', 'data', 'db.json');
const IMG_DIR = join(root, 'public', 'img');
const BASE = 'https://raw.githubusercontent.com/ByMykel/CSGO-API/main/public/api/en/';
const args = new Set(process.argv.slice(2));

const exists = (p) => access(p).then(() => true, () => false);

async function source(name) {
  const file = join(CACHE, name);
  if (args.has('--refresh') || !(await exists(file))) {
    console.log(`↓ ${name}`);
    const res = await fetch(BASE + name);
    if (!res.ok) throw new Error(`${name}: HTTP ${res.status}`);
    await mkdir(CACHE, { recursive: true });
    await writeFile(file, Buffer.from(await res.arrayBuffer()));
  }
  return JSON.parse(await readFile(file, 'utf8'));
}

const RARITY = {
  'Consumer Grade': 'con',
  'Industrial Grade': 'ind',
  'Mil-Spec Grade': 'mil',
  Restricted: 'res',
  Classified: 'cla',
  Covert: 'cov',
  Contraband: 'cov',
  Extraordinary: 'gold',
};
const WEAR = {
  'Factory New': 'FN',
  'Minimal Wear': 'MW',
  'Field-Tested': 'FT',
  'Well-Worn': 'WW',
  'Battle-Scarred': 'BS',
};

function slug(s) {
  return s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

const [skins, crates] = await Promise.all([source('skins.json'), source('crates.json')]);
const byId = new Map(skins.map((s) => [s.id, s]));
const byName = new Map();
for (const s of skins) {
  const key = s.phase ? `${s.name} (${s.phase})` : s.name;
  if (!byName.has(key)) byName.set(key, s);
  if (!byName.has(s.name)) byName.set(s.name, s);
}

const used = new Map(); // id -> { skin, gold }
function use(skin, gold = false) {
  const prev = used.get(skin.id);
  used.set(skin.id, { skin, gold: gold || prev?.gold || skin.name.startsWith('★') });
  return skin.id;
}
function find(name) {
  const s = byName.get(name);
  if (!s) throw new Error(`Скин не найден: ${name}`);
  return s;
}

const cases = [];

// 1. Настоящие кейсы CS2 с реальным содержимым
for (const name of REAL_CASES) {
  const c = crates.find((x) => x.type === 'Case' && x.name === name);
  if (!c) throw new Error(`Кейс не найден: ${name}`);
  const items = [];
  for (const it of c.contains) {
    const s = byId.get(it.id);
    if (s) items.push(use(s));
  }
  for (const it of c.contains_rare) {
    const s = byId.get(it.id);
    if (s) items.push(use(s, true)); // всё из contains_rare — «Нож/Перчатки»
  }
  cases.push({
    id: slug(name.replace(/ Case$/, '')),
    name: name.replace(/ Case$/, ''),
    section: 'cs2',
    image: c.image ?? null,
    items,
    odds: { mode: 'rarity' },
  });
}

// Пул для кейсов «По качеству» — всё, что лежит в настоящих кейсах
const pool = [...used.values()];

// 2. «По качеству»: только одна редкость в кейсе
for (const q of QUALITY_CASES) {
  let items;
  if (q.names) items = q.names.map((n) => use(find(n), true));
  else {
    items = pool
      .filter((u) => !u.gold && RARITY[u.skin.rarity?.name] === q.rarity)
      .map((u) => u.skin.id);
    if (q.limit) items = items.filter((_, i) => i % Math.ceil(items.length / q.limit) === 0);
  }
  cases.push({ id: q.id, name: q.name, section: 'quality', rarity: q.rarity, feature: q.feature ? find(q.feature).id : undefined, items, odds: { mode: 'inverse', power: q.power ?? 1 }, hit: !!q.hit });
}

// 3. «Безумные» и «Бестселлеры»: свои наборы и свои шансы (вес у каждого предмета)
for (const c of CUSTOM_CASES) {
  const items = c.items.map(([n]) => use(find(n)));
  cases.push({ id: c.id, name: c.name, section: c.section, feature: find(c.feature).id, items, odds: { mode: 'weights', w: c.items.map(([, w]) => w) }, hit: !!c.hit });
}

// Компактные записи скинов
const out = [];
for (const { skin: s, gold } of used.values()) {
  const isGold = gold || s.category?.name === 'Knives' || s.category?.name === 'Gloves';
  out.push({
    id: s.id,
    weapon: s.weapon?.name ?? s.name.replace(/^★\s*/, '').split(' | ')[0],
    pattern: s.pattern?.name ?? null,
    phase: s.phase ?? null,
    category: s.category?.name ?? 'Other',
    rarity: isGold ? 'gold' : RARITY[s.rarity?.name] ?? 'mil',
    rarityName: s.rarity?.name ?? null,
    color: s.rarity?.color ?? null,
    wears: (s.wears ?? []).map((w) => WEAR[w.name]).filter(Boolean),
    min: typeof s.min_float === 'number' ? s.min_float : null,
    max: typeof s.max_float === 'number' ? s.max_float : null,
    stattrak: !!s.stattrak,
    star: s.name.startsWith('★'),
    image: s.image ?? null,
  });
}

// Картинки: по желанию качаем локально
if (args.has('--images')) {
  await mkdir(IMG_DIR, { recursive: true });
  const jobs = [
    ...out.map((s) => [s, 'image', `${s.id}.png`]),
    ...cases.filter((c) => c.image).map((c) => [c, 'image', `case-${c.id}.png`]),
  ];
  let done = 0;
  const run = async ([obj, key, file]) => {
    const dest = join(IMG_DIR, file);
    if (!(await exists(dest)) && obj[key]) {
      const url = obj[key].includes('steamstatic.com/economy/image/') ? `${obj[key]}/256fx256f` : obj[key];
      const res = await fetch(url);
      if (!res.ok) { console.warn(`! ${file}: HTTP ${res.status}`); return; }
      await writeFile(dest, Buffer.from(await res.arrayBuffer()));
    }
    obj[key] = `img/${file}`;
    if (++done % 50 === 0) console.log(`  картинки: ${done}/${jobs.length}`);
  };
  const queue = [...jobs];
  await Promise.all(Array.from({ length: 8 }, async () => { while (queue.length) await run(queue.shift()); }));
}

await mkdir(dirname(OUT), { recursive: true });
await writeFile(OUT, JSON.stringify({ v: 1, skins: out, cases }));
const kb = Math.round(JSON.stringify({ skins: out, cases }).length / 1024);
console.log(`✓ ${out.length} скинов, ${cases.length} кейсов → public/data/db.json (${kb} КБ)`);
