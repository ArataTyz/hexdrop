import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { Item, Lang } from '../types';
import type { CaseInfo } from '../lib/caseInfo';
import { claimDaily, type DailyState } from '../lib/daily';
import { makeItem } from '../lib/items';
import { rollIndex } from '../lib/odds';
import { cryptoRng } from '../lib/rng';
import { spinUpgrade, upgradeChance, type Offer } from '../lib/upgrade';
import { credit, debit } from '../lib/wallet';

export const START_BALANCE = 10_000; // 100 монет
export const EVENT_END = new Date(2027, 0, 15, 0, 0, 0).getTime();

export type HistoryEntry =
  | { t: 'open'; ts: number; caseId: string; cost: number; items: Item[] }
  | { t: 'up'; ts: number; win: boolean; from: Item; to: Offer['key']; got: Item | null; chance: number }
  | { t: 'sell'; ts: number; n: number; sum: number }
  | { t: 'daily'; ts: number; sum: number; day: number }
  | { t: 'event'; ts: number; sum: number };

interface Stats { opened: number; spent: number; sold: number; ups: number; upWins: number; best: Item | null }

interface Persisted {
  balance: number;
  inventory: Item[];
  history: HistoryEntry[];
  stats: Stats;
  daily: DailyState;
  snow: number;
  settings: { lang: Lang; muted: boolean; fast: boolean; collapsed: string[] };
}

interface GameState extends Persisted {
  busy: boolean;
  pick: string | null; // uid предмета, переданного в апгрейд
  openCase: (c: CaseInfo, count: number) => { ok: true; items: Item[]; idx: number[] } | { ok: false; reason: 'busy' | 'insufficient' | 'invalid' };
  done: () => void;
  sell: (uids: string[]) => number;
  upgrade: (uid: string, offer: Offer) => { ok: true; win: boolean; angle: number; chance: number; item: Item; got: Item | null } | { ok: false };
  claimDaily: (now?: number) => number | null;
  exchangeSnow: () => number;
  setPick: (uid: string | null) => void;
  setSetting: <K extends keyof Persisted['settings']>(k: K, v: Persisted['settings'][K]) => void;
  toggleSection: (id: string) => void;
  reset: () => void;
}

const fresh = (): Persisted => ({
  balance: START_BALANCE,
  inventory: [],
  history: [],
  stats: { opened: 0, spent: 0, sold: 0, ups: 0, upWins: 0, best: null },
  daily: { last: null, streak: 0 },
  snow: 0,
  settings: { lang: 'ru', muted: false, fast: false, collapsed: [] },
});

const better = (a: Item | null, b: Item) => (!a || b.price > a.price ? b : a);
const log = (h: HistoryEntry[], e: HistoryEntry) => [e, ...h].slice(0, 100);

export const useGame = create<GameState>()(
  persist(
    (set, get) => ({
      ...fresh(),
      busy: false,
      pick: null,

      openCase(c, count) {
        const s = get();
        if (s.busy) return { ok: false, reason: 'busy' };
        if (!Number.isInteger(count) || count < 1 || count > 5) return { ok: false, reason: 'invalid' };
        const cost = c.price * count;
        const d = debit(s.balance, cost);
        if (!d.ok) return { ok: false, reason: d.reason };
        const idx: number[] = [];
        const items: Item[] = [];
        for (let i = 0; i < count; i++) {
          const k = rollIndex(c.units, cryptoRng); // сначала результат, потом анимация
          idx.push(k);
          items.push(makeItem(c.skins[k], c.def.id));
        }
        const now = Date.now();
        set({
          busy: true,
          balance: d.balance,
          inventory: [...items, ...s.inventory],
          snow: now < EVENT_END ? s.snow + c.bonus * count : s.snow,
          stats: { ...s.stats, opened: s.stats.opened + count, spent: s.stats.spent + cost, best: items.reduce(better, s.stats.best) },
          history: log(s.history, { t: 'open', ts: now, caseId: c.def.id, cost, items }),
        });
        return { ok: true, items, idx };
      },

      done: () => set({ busy: false }),

      sell(uids) {
        const s = get();
        const set_ = new Set(uids);
        const sold = s.inventory.filter((i) => set_.has(i.uid));
        if (!sold.length) return 0;
        const sum = sold.reduce((a, i) => a + i.price, 0);
        set({
          balance: credit(s.balance, sum),
          inventory: s.inventory.filter((i) => !set_.has(i.uid)),
          stats: { ...s.stats, sold: s.stats.sold + sum },
          history: log(s.history, { t: 'sell', ts: Date.now(), n: sold.length, sum }),
          pick: s.pick && set_.has(s.pick) ? null : s.pick,
        });
        return sum;
      },

      upgrade(uid, offer) {
        const s = get();
        if (s.busy) return { ok: false };
        const item = s.inventory.find((i) => i.uid === uid);
        if (!item) return { ok: false };
        const chance = upgradeChance(item.price, offer.price);
        if (!chance) return { ok: false };
        const spin = spinUpgrade(chance, cryptoRng);
        const got = spin.win ? makeItem(offer.skin, 'upgrade', cryptoRng, { wear: offer.wear, st: false }) : null;
        const inv = s.inventory.filter((i) => i.uid !== uid);
        set({
          busy: true,
          inventory: got ? [got, ...inv] : inv,
          pick: got ? got.uid : null,
          stats: { ...s.stats, ups: s.stats.ups + 1, upWins: s.stats.upWins + (spin.win ? 1 : 0), best: got ? better(s.stats.best, got) : s.stats.best },
          history: log(s.history, { t: 'up', ts: Date.now(), win: spin.win, from: item, to: offer.key, got, chance }),
        });
        return { ok: true, win: spin.win, angle: spin.angle, chance, item, got };
      },

      claimDaily(now = Date.now()) {
        const s = get();
        const r = claimDaily(now, s.daily);
        if (!r) return null;
        set({ daily: r.state, balance: credit(s.balance, r.reward), history: log(s.history, { t: 'daily', ts: now, sum: r.reward, day: r.state.streak }) });
        return r.reward;
      },

      exchangeSnow() {
        const s = get();
        if (s.snow <= 0 || Date.now() >= EVENT_END) return 0;
        set({ balance: credit(s.balance, s.snow), snow: 0, history: log(s.history, { t: 'event', ts: Date.now(), sum: s.snow }) });
        return s.snow;
      },

      setPick: (pick) => set({ pick }),
      setSetting: (k, v) => set((s) => ({ settings: { ...s.settings, [k]: v } })),
      toggleSection: (id) =>
        set((s) => {
          const c = new Set(s.settings.collapsed);
          if (c.has(id)) c.delete(id);
          else c.add(id);
          return { settings: { ...s.settings, collapsed: [...c] } };
        }),
      reset: () => set((s) => ({ ...fresh(), settings: s.settings, busy: false, pick: null })),
    }),
    {
      name: 'hexdrop-v1',
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: ({ balance, inventory, history, stats, daily, snow, settings }) => ({ balance, inventory, history, stats, daily, snow, settings }),
      merge: (p, cur) => {
        const saved = (p ?? {}) as Partial<Persisted>;
        const ok = Number.isInteger(saved.balance) && (saved.balance as number) >= 0;
        return { ...cur, ...saved, balance: ok ? (saved.balance as number) : cur.balance, settings: { ...cur.settings, ...saved.settings } };
      },
    },
  ),
);
