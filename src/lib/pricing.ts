import type { Skin, Wear } from '../types';
import defaultPrices from '../data/prices.json';
import { WEARS, wearShares } from './wear';

export type PriceConfig = typeof defaultPrices;

export function skinName(s: Pick<Skin, 'weapon' | 'pattern' | 'phase' | 'star'>): string {
  return (s.star ? '★ ' : '') + s.weapon + (s.pattern ? ` | ${s.pattern}` : '') + (s.phase ? ` (${s.phase})` : '');
}

/** Стабильное псевдослучайное число [0,1) из id, чтобы у разных скинов одной редкости были разные цены. */
export function hash01(str: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0) / 4294967296;
}

/** Базовая цена в монетах (как Field-Tested без StatTrak). */
export function basePrice(s: Skin, cfg: PriceConfig = defaultPrices): number {
  const over = (cfg.overrides as Record<string, number>)[skinName(s)];
  if (over != null) return over;
  const weapon = (cfg.weaponMult as Record<string, number>)[s.weapon] ?? 1;
  const phase = s.phase ? (cfg.phaseMult as Record<string, number>)[s.phase] ?? 1 : 1;
  const spread = 1 - cfg.spread + 2 * cfg.spread * hash01(s.id);
  return (cfg.rarityBase as Record<string, number>)[s.rarity] * weapon * phase * spread;
}

/** Цена конкретного экземпляра в центах. */
export function priceCents(s: Skin, wear: Wear | null, st: boolean, cfg: PriceConfig = defaultPrices): number {
  const wm = wear ? (cfg.wearMult as Record<Wear, number>)[wear] : cfg.vanillaMult;
  return Math.max(1, Math.round(basePrice(s, cfg) * wm * (st ? cfg.stattrakMult : 1) * 100));
}

/** Матожидание цены выпавшего скина в центах (износ по float, StatTrak 10%). */
export function expectedCents(s: Skin, cfg: PriceConfig = defaultPrices): number {
  const shares = wearShares(s);
  let ev = 0;
  const wears = WEARS.filter((w) => shares[w]);
  if (!wears.length) ev = priceCents(s, null, false, cfg);
  else for (const w of wears) ev += (shares[w] as number) * priceCents(s, w, false, cfg);
  return s.stattrak ? ev * (0.9 + 0.1 * cfg.stattrakMult) : ev;
}
