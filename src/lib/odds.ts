import type { CaseDef, Rarity, Skin } from '../types';
import { cryptoRng, type Rng } from './rng';

/** Шансы храним целыми «единицами» по 0.001%: сумма в кейсе всегда ровно 100 000 = 100%. */
export const TOTAL = 100_000;

/** Реальные шансы кейсов CS2 */
export const REAL_SHARES: Partial<Record<Rarity, number>> = { mil: 79_920, res: 15_980, cla: 3_200, cov: 640, gold: 260 };
export const RARITY_ORDER: Rarity[] = ['con', 'ind', 'mil', 'res', 'cla', 'cov', 'gold'];

/** Делит total пропорционально весам на целые части (метод наибольшего остатка), каждой ≥1. */
export function distribute(weights: number[], total: number): number[] {
  const sum = weights.reduce((a, b) => a + b, 0);
  if (!weights.length || sum <= 0) return weights.map(() => 0);
  const raw = weights.map((w) => (w / sum) * total);
  const out = raw.map((x) => Math.max(1, Math.floor(x)));
  let diff = total - out.reduce((a, b) => a + b, 0);
  const order = raw.map((x, i) => [x - Math.floor(x), i]).sort((a, b) => b[0] - a[0]).map((p) => p[1]);
  for (let k = 0; diff > 0; k++, diff--) out[order[k % order.length]]++;
  const big = out.map((x, i) => [x, i]).sort((a, b) => b[0] - a[0]).map((p) => p[1]);
  for (let k = 0; diff < 0; k++) if (out[big[k % big.length]] > 1) { out[big[k % big.length]]--; diff++; }
  return out;
}

/** Единицы шанса для каждого предмета кейса (в порядке case.items). */
export function buildOdds(c: CaseDef, skins: Map<string, Skin>, value: (s: Skin) => number): number[] {
  const list = c.items.map((id) => skins.get(id) as Skin);
  const spec = c.odds;
  if (spec.mode === 'weights') return distribute(spec.w, TOTAL);
  if (spec.mode === 'inverse') return distribute(list.map((s) => 1 / Math.pow(Math.max(1, value(s)), spec.power)), TOTAL);
  // mode rarity: сначала точные доли редкостей, затем поровну внутри редкости
  const groups = new Map<Rarity, number[]>();
  list.forEach((s, i) => groups.set(s.rarity, [...(groups.get(s.rarity) ?? []), i]));
  const present = RARITY_ORDER.filter((r) => groups.has(r));
  const shares = distribute(present.map((r) => REAL_SHARES[r] ?? 0).map((x) => x || 1), TOTAL);
  const out = new Array(list.length).fill(0);
  present.forEach((r, gi) => {
    const idx = groups.get(r) as number[];
    distribute(idx.map(() => 1), shares[gi]).forEach((u, k) => (out[idx[k]] = u));
  });
  return out;
}

/** Выбор индекса по единицам шанса. */
export function rollIndex(units: number[], rng: Rng = cryptoRng): number {
  const total = units.reduce((a, b) => a + b, 0);
  let x = Math.floor(rng() * total);
  for (let i = 0; i < units.length; i++) {
    x -= units[i];
    if (x < 0) return i;
  }
  return units.length - 1;
}

export const formatChance = (u: number) => (u / 1000).toFixed(3).replace(/\.?0+$/, '') + '%';
