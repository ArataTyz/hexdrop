import type { Item, Skin, Wear } from '../types';
import { priceCents, type PriceConfig } from './pricing';
import { cryptoRng, uid, type Rng } from './rng';
import { floatInWear, rollFloat, wearFromFloat } from './wear';
import defaultPrices from '../data/prices.json';

export const STATTRAK_CHANCE = 0.1;

/** Создаёт выпавший предмет: float, износ, StatTrak, цена. */
export function makeItem(skin: Skin, from: string, rng: Rng = cryptoRng, opts: { wear?: Wear | null; st?: boolean } = {}, cfg: PriceConfig = defaultPrices): Item {
  const float = opts.wear ? floatInWear(skin, opts.wear, rng) : rollFloat(skin, rng);
  const wear = float == null ? null : wearFromFloat(float);
  const st = opts.st ?? (skin.stattrak && rng() < STATTRAK_CHANCE);
  return { uid: uid(rng), skinId: skin.id, float, wear, st, price: priceCents(skin, wear, st, cfg), from, ts: Date.now() };
}
