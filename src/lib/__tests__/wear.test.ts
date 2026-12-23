import { describe, expect, it } from 'vitest';
import { floatInWear, rollFloat, wearFromFloat, wearShares } from '../wear';
import { makeItem } from '../items';
import { seededRng } from '../rng';
import { byId, db } from './helpers';

describe('износ', () => {
  it('границы износа', () => {
    expect(wearFromFloat(0)).toBe('FN');
    expect(wearFromFloat(0.0699)).toBe('FN');
    expect(wearFromFloat(0.07)).toBe('MW');
    expect(wearFromFloat(0.1499)).toBe('MW');
    expect(wearFromFloat(0.15)).toBe('FT');
    expect(wearFromFloat(0.3799)).toBe('FT');
    expect(wearFromFloat(0.38)).toBe('WW');
    expect(wearFromFloat(0.45)).toBe('BS');
    expect(wearFromFloat(1)).toBe('BS');
  });

  it('float всегда в пределах min_float–max_float', () => {
    const rng = seededRng(7);
    for (const s of db.skins.slice(0, 200)) {
      for (let i = 0; i < 20; i++) {
        const f = rollFloat(s, rng);
        if (s.min == null) expect(f).toBeNull();
        else {
          expect(f!).toBeGreaterThanOrEqual(s.min);
          expect(f!).toBeLessThanOrEqual(s.max!);
        }
      }
    }
  });

  it('доли износов в сумме 1', () => {
    const s = db.skins.find((x) => x.min != null)!;
    const sum = Object.values(wearShares(s)).reduce((a, b) => a + b, 0);
    expect(sum).toBeCloseTo(1, 9);
  });

  it('ножи Vanilla без float и износа обрабатываются без ошибок', () => {
    const vanilla = db.skins.find((s) => s.star && !s.pattern)!;
    expect(vanilla).toBeTruthy();
    const item = makeItem(vanilla, 'test', seededRng(1));
    expect(item.float).toBeNull();
    expect(item.wear).toBeNull();
    expect(item.price).toBeGreaterThan(0);
  });

  it('floatInWear даёт нужный износ', () => {
    const s = byId.get(db.skins.find((x) => x.min === 0 && x.max! >= 0.5)!.id)!;
    const rng = seededRng(3);
    for (const w of ['FN', 'MW', 'FT', 'WW', 'BS'] as const) expect(wearFromFloat(floatInWear(s, w, rng)!)).toBe(w);
  });

  it('StatTrak выпадает примерно в 10% случаев', () => {
    const s = db.skins.find((x) => x.stattrak && !x.star)!;
    const rng = seededRng(11);
    let st = 0;
    for (let i = 0; i < 20_000; i++) if (makeItem(s, 't', rng).st) st++;
    expect(st / 20_000).toBeGreaterThan(0.09);
    expect(st / 20_000).toBeLessThan(0.11);
  });
});
