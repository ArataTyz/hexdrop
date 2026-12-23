import type { Skin, Wear } from '../types';
import { cryptoRng, type Rng } from './rng';
import { availableWears } from './wear';
import { priceCents } from './pricing';

export const UPGRADE_FACTOR = 0.92;
export const UPGRADE_MAX = 0.8;

/** Шанс апгрейда: (моё / желаемое) × 0.92, не больше 80%. Желаемое должно быть дороже. */
export function upgradeChance(my: number, target: number): number {
  if (!(my > 0) || !(target > my)) return 0;
  return Math.min(UPGRADE_MAX, (my / target) * UPGRADE_FACTOR);
}

export interface Offer {
  key: string;
  skin: Skin;
  wear: Wear | null;
  price: number;
}

/** Каталог целей: каждый скин в каждом доступном износе. */
export function buildOffers(skins: Skin[]): Offer[] {
  const out: Offer[] = [];
  for (const s of skins) {
    const wears = availableWears(s);
    if (!wears.length) out.push({ key: s.id + '|-', skin: s, wear: null, price: priceCents(s, null, false) });
    for (const w of wears) out.push({ key: `${s.id}|${w}`, skin: s, wear: w, price: priceCents(s, w, false) });
  }
  return out.sort((a, b) => a.price - b.price);
}

function closest(offers: Offer[], my: number, want: number): Offer | null {
  let best: Offer | null = null, d = Infinity;
  for (const o of offers) {
    if (o.price <= my) continue;
    const dist = Math.abs(Math.log(o.price / want));
    if (dist < d) { d = dist; best = o; }
  }
  return best;
}

/** Быстрый выбор: x2, x5, x10 */
export const targetForMultiplier = (offers: Offer[], my: number, mult: number) => closest(offers, my, my * mult);

/** Быстрый выбор: 25%, 50%, 75% */
export const targetForChance = (offers: Offer[], my: number, chance: number) => closest(offers, my, (my * UPGRADE_FACTOR) / chance);

/** Результат: r ∈ [0,1). Победа при r < шанса. Стрелка останавливается на угле r·360°,
 *  а зона выигрыша нарисована от 0° до шанс·360° — анимация всегда совпадает с исходом. */
export function spinUpgrade(chance: number, rng: Rng = cryptoRng) {
  const r = rng();
  return { r, win: r < chance, angle: r * 360 };
}
