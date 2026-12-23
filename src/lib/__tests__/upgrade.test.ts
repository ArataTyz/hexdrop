import { describe, expect, it } from 'vitest';
import { buildOffers, spinUpgrade, targetForChance, targetForMultiplier, upgradeChance } from '../upgrade';
import { seededRng } from '../rng';
import { db } from './helpers';

describe('апгрейд', () => {
  it('шанс = моё / желаемое × 0.92', () => {
    expect(upgradeChance(100, 200)).toBeCloseTo(0.46);
    expect(upgradeChance(100, 1000)).toBeCloseTo(0.092);
  });
  it('максимум 80%', () => {
    expect(upgradeChance(100, 101)).toBe(0.8);
  });
  it('желаемый предмет должен быть дороже', () => {
    expect(upgradeChance(100, 100)).toBe(0);
    expect(upgradeChance(100, 50)).toBe(0);
    expect(upgradeChance(0, 50)).toBe(0);
  });
  it('исход совпадает с углом стрелки, частота побед ≈ шанс', () => {
    const rng = seededRng(5);
    let wins = 0;
    for (let i = 0; i < 100_000; i++) {
      const s = spinUpgrade(0.3, rng);
      expect(s.win).toBe(s.angle < 0.3 * 360);
      if (s.win) wins++;
    }
    expect(Math.abs(wins / 100_000 - 0.3)).toBeLessThan(0.005);
  });
  it('быстрый выбор находит цель дороже', () => {
    const offers = buildOffers(db.skins);
    const my = 500;
    for (const m of [2, 5, 10]) expect(targetForMultiplier(offers, my, m)!.price).toBeGreaterThan(my);
    const t = targetForChance(offers, my, 0.5)!;
    expect(upgradeChance(my, t.price)).toBeGreaterThan(0.3);
    expect(upgradeChance(my, t.price)).toBeLessThan(0.7);
  });
});
