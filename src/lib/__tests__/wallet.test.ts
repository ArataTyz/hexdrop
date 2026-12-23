import { describe, expect, it } from 'vitest';
import { credit, debit } from '../wallet';
import { claimDaily, DAY, dailyStatus } from '../daily';
import { caseInfo } from '../caseInfo';
import { byId, db } from './helpers';

describe('баланс', () => {
  it('списание', () => {
    expect(debit(1000, 250)).toEqual({ ok: true, balance: 750 });
    expect(debit(1000, 1000)).toEqual({ ok: true, balance: 0 });
  });
  it('нельзя уйти в минус', () => {
    expect(debit(100, 101)).toEqual({ ok: false, reason: 'insufficient' });
  });
  it('некорректные суммы отклоняются', () => {
    expect(debit(100, -5).ok).toBe(false);
    expect(debit(100, 0).ok).toBe(false);
    expect(debit(100, 1.5).ok).toBe(false);
    expect(credit(100, -5)).toBe(100);
  });
  it('цена кейса = средний дроп / 0.9', () => {
    for (const c of db.cases) {
      const info = caseInfo(c, byId);
      const ev = info.units.reduce((s, u, i) => s + u * info.values[i], 0) / 100_000;
      expect(info.price).toBeGreaterThanOrEqual(ev / 0.9);
      expect(info.price - ev / 0.9).toBeLessThan(1);
    }
  });
});

describe('ежедневный бонус', () => {
  const t0 = 1_700_000_000_000;
  it('раз в 24 часа и серия на 7 дней', () => {
    let st = { last: null as number | null, streak: 0 };
    for (let d = 0; d < 8; d++) {
      const r = claimDaily(t0 + d * DAY, st)!;
      expect(r).not.toBeNull();
      st = r.state;
      expect(st.streak).toBe((d % 7) + 1);
      expect(claimDaily(t0 + d * DAY + 1000, st)).toBeNull();
    }
  });
  it('пропуск сбрасывает серию', () => {
    expect(dailyStatus(t0 + 3 * DAY, { last: t0, streak: 4 }).nextStreak).toBe(1);
  });
});
