import { describe, expect, it } from 'vitest';
import { buildOdds, distribute, REAL_SHARES, rollIndex, TOTAL } from '../odds';
import { caseInfo } from '../caseInfo';
import { expectedCents } from '../pricing';
import { seededRng } from '../rng';
import { byId, db } from './helpers';

describe('шансы кейсов', () => {
  it('distribute даёт ровно total и не теряет предметы', () => {
    const u = distribute([1, 1, 1], 100_000);
    expect(u.reduce((a, b) => a + b)).toBe(100_000);
    expect(Math.max(...u) - Math.min(...u)).toBeLessThanOrEqual(1);
    const tiny = distribute([1_000_000, 1], 1000);
    expect(tiny[1]).toBeGreaterThanOrEqual(1);
    expect(tiny.reduce((a, b) => a + b)).toBe(1000);
  });

  it('в каждом кейсе сумма шансов ровно 100%', () => {
    expect(db.cases.length).toBeGreaterThanOrEqual(16);
    for (const c of db.cases) {
      const u = buildOdds(c, byId, expectedCents);
      expect(u.reduce((a, b) => a + b), c.id).toBe(TOTAL);
      expect(u.every((x) => x > 0), c.id).toBe(true);
    }
  });

  it('настоящие кейсы: точные доли редкостей и равные шансы внутри редкости', () => {
    for (const c of db.cases.filter((x) => x.section === 'cs2')) {
      const u = buildOdds(c, byId, expectedCents);
      const sums: Record<string, number[]> = {};
      c.items.forEach((id, i) => (sums[byId.get(id)!.rarity] ??= []).push(u[i]));
      for (const [r, arr] of Object.entries(sums)) {
        expect(arr.reduce((a, b) => a + b), `${c.id} ${r}`).toBe(REAL_SHARES[r as keyof typeof REAL_SHARES]);
        expect(Math.max(...arr) - Math.min(...arr)).toBeLessThanOrEqual(1);
      }
    }
  });

  it('кейсы «По качеству» содержат одну редкость', () => {
    for (const c of db.cases.filter((x) => x.section === 'quality')) {
      expect(new Set(c.items.map((id) => byId.get(id)!.rarity)).size, c.id).toBe(1);
    }
  });

  it('распределение на 100 000 открытий совпадает с показанными шансами', () => {
    const c = db.cases.find((x) => x.id === 'kilowatt')!;
    const info = caseInfo(c, byId);
    const rng = seededRng(42);
    const N = 100_000;
    const byRarity: Record<string, number> = {};
    for (let i = 0; i < N; i++) {
      const r = info.skins[rollIndex(info.units, rng)].rarity;
      byRarity[r] = (byRarity[r] ?? 0) + 1;
    }
    for (const [r, share] of Object.entries(REAL_SHARES)) {
      const p = share! / TOTAL;
      const sigma = Math.sqrt(N * p * (1 - p));
      expect(Math.abs((byRarity[r] ?? 0) - N * p), r).toBeLessThan(5 * sigma);
    }
  });

  it('rollIndex с криптоисточником попадает в диапазон', () => {
    const u = [10, 20, 70];
    for (let i = 0; i < 1000; i++) expect(rollIndex(u)).toBeLessThan(3);
  });
});
