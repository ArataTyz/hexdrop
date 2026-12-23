import type { Skin, Wear } from '../types';
import { cryptoRng, type Rng } from './rng';

export const WEARS: Wear[] = ['FN', 'MW', 'FT', 'WW', 'BS'];

/** Границы износа: [от, до) */
export const WEAR_BOUNDS: Record<Wear, [number, number]> = {
  FN: [0, 0.07],
  MW: [0.07, 0.15],
  FT: [0.15, 0.38],
  WW: [0.38, 0.45],
  BS: [0.45, 1.0000001],
};

export function wearFromFloat(f: number): Wear {
  if (f < 0.07) return 'FN';
  if (f < 0.15) return 'MW';
  if (f < 0.38) return 'FT';
  if (f < 0.45) return 'WW';
  return 'BS';
}

/** У скина есть float (у ножей Vanilla его нет). */
export const hasFloat = (s: Pick<Skin, 'min' | 'max'>) => typeof s.min === 'number' && typeof s.max === 'number';

/** Случайный float в пределах min_float–max_float или null. */
export function rollFloat(s: Pick<Skin, 'min' | 'max'>, rng: Rng = cryptoRng): number | null {
  if (!hasFloat(s)) return null;
  const min = s.min as number, max = s.max as number;
  return min + rng() * (max - min);
}

/** Доли каждого износа при равномерном float в диапазоне скина. */
export function wearShares(s: Pick<Skin, 'min' | 'max'>): Partial<Record<Wear, number>> {
  if (!hasFloat(s)) return {};
  const min = s.min as number, max = s.max as number;
  if (max <= min) return { [wearFromFloat(min)]: 1 };
  const out: Partial<Record<Wear, number>> = {};
  for (const w of WEARS) {
    const [lo, hi] = WEAR_BOUNDS[w];
    const part = Math.max(0, Math.min(hi, max) - Math.max(lo, min));
    if (part > 0) out[w] = part / (max - min);
  }
  return out;
}

export const availableWears = (s: Pick<Skin, 'min' | 'max'>): Wear[] => WEARS.filter((w) => (wearShares(s)[w] ?? 0) > 0);

/** Float внутри конкретного износа (для выигрыша в апгрейде). */
export function floatInWear(s: Pick<Skin, 'min' | 'max'>, wear: Wear, rng: Rng = cryptoRng): number | null {
  if (!hasFloat(s)) return null;
  const lo = Math.max(WEAR_BOUNDS[wear][0], s.min as number);
  const hi = Math.min(WEAR_BOUNDS[wear][1], s.max as number, 1);
  if (hi <= lo) return null;
  let f = lo + rng() * (hi - lo);
  if (wearFromFloat(f) !== wear) f = lo; // защита от краёв
  return f;
}
