import { create } from 'zustand';
import type { Db, Skin } from '../types';
import { caseInfo, type CaseInfo } from './caseInfo';
import { buildOffers, type Offer } from './upgrade';

export interface LoadedDb {
  byId: Map<string, Skin>;
  cases: CaseInfo[];
  caseById: Map<string, CaseInfo>;
  offers: Offer[];
}

interface DbState {
  status: 'idle' | 'loading' | 'ready' | 'error';
  db: LoadedDb | null;
  load: () => Promise<void>;
}

export function indexDb(raw: Db): LoadedDb {
  const byId = new Map(raw.skins.map((s) => [s.id, s]));
  const cases = raw.cases.map((c) => caseInfo(c, byId));
  return { byId, cases, caseById: new Map(cases.map((c) => [c.def.id, c])), offers: buildOffers(raw.skins) };
}

export const useDb = create<DbState>((set, get) => ({
  status: 'idle',
  db: null,
  async load() {
    if (get().status === 'loading' || get().status === 'ready') return;
    set({ status: 'loading' });
    try {
      const res = await fetch(`${import.meta.env.BASE_URL}data/db.json`);
      if (!res.ok) throw new Error(String(res.status));
      set({ db: indexDb(await res.json()), status: 'ready' });
    } catch {
      set({ status: 'error' });
    }
  },
}));
