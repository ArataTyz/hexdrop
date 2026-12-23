import { useMemo, useState } from 'react';
import type { Rarity } from '../types';
import { useDb } from '../lib/db';
import { go } from '../lib/router';
import { coins, RCOL } from '../lib/ui';
import { useT, type TKey } from '../i18n';
import { useGame } from '../store/game';
import { ItemCard } from '../components/ItemCard';
import { Modal } from '../components/Modal';
import { Price } from '../components/Price';

type Sort = 'desc' | 'asc' | 'new';
const FILTERS: (Rarity | 'all')[] = ['all', 'mil', 'res', 'cla', 'cov', 'gold'];

export function Inventory() {
  const t = useT();
  const db = useDb((s) => s.db);
  const inventory = useGame((s) => s.inventory);
  const sell = useGame((s) => s.sell);
  const setPick = useGame((s) => s.setPick);
  const busy = useGame((s) => s.busy);
  const [filter, setFilter] = useState<Rarity | 'all'>('all');
  const [sort, setSort] = useState<Sort>('desc');
  const [confirm, setConfirm] = useState(false);

  const list = useMemo(() => {
    if (!db) return [];
    const l = inventory.filter((i) => filter === 'all' || db.byId.get(i.skinId)?.rarity === filter);
    if (sort === 'new') return l.sort((a, b) => b.ts - a.ts);
    return l.sort((a, b) => (sort === 'desc' ? b.price - a.price : a.price - b.price));
  }, [db, inventory, filter, sort]);
  const total = inventory.reduce((a, i) => a + i.price, 0);

  if (!db) return <div className="wrap py-10"><div className="skeleton h-[300px] rounded-2xl" /></div>;

  return (
    <div className="wrap py-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[30px] sm:text-[40px]">{t('inventory')}</h1>
          <p className="mt-1 flex items-center gap-2 text-[15px] text-mute">
            {t('value')}: <Price cents={total} /> · {inventory.length} {t('items')}
          </p>
        </div>
        <button type="button" className="btn-hot" disabled={!inventory.length || busy} onClick={() => setConfirm(true)}>{t('sellAll')}</button>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <div className="scroll-x gap-1.5">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              aria-pressed={filter === f}
              onClick={() => setFilter(f)}
              className={`hex-sm flex h-10 shrink-0 items-center gap-2 px-4 text-[13px] font-bold ${filter === f ? 'bg-accent' : 'bg-card text-mute'}`}
            >
              {f !== 'all' && <span className="h-2.5 w-2.5 rounded-full" style={{ background: RCOL[f] }} />}
              {f === 'all' ? t('all') : t(`rarity_${f}` as TKey)}
            </button>
          ))}
        </div>
        <div className="ml-auto flex gap-1.5">
          {(['desc', 'asc', 'new'] as Sort[]).map((s) => (
            <button key={s} type="button" aria-pressed={sort === s} onClick={() => setSort(s)} className={`h-10 rounded-lg px-3 text-[13px] font-bold ${sort === s ? 'bg-card2 text-white' : 'text-mute'}`}>
              {t(s === 'desc' ? 'sortDesc' : s === 'asc' ? 'sortAsc' : 'sortNew')}
            </button>
          ))}
        </div>
      </div>

      {list.length ? (
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
          {list.map((it) => (
            <ItemCard key={it.uid} skin={db.byId.get(it.skinId)!} item={it}>
              <div className="mt-2 grid grid-cols-2 gap-1.5">
                <button type="button" disabled={busy} className="min-h-[36px] rounded-md bg-card2 text-[11px] font-bold uppercase hover:bg-line disabled:opacity-40" onClick={() => sell([it.uid])}>{t('sell')}</button>
                <button type="button" disabled={busy} className="min-h-[36px] rounded-md bg-accent/80 text-[11px] font-bold uppercase hover:bg-accent disabled:opacity-40" onClick={() => { setPick(it.uid); go('enhance'); }}>{t('upgrade')}</button>
              </div>
            </ItemCard>
          ))}
        </div>
      ) : (
        <div className="panel mt-6 flex flex-col items-center px-4 py-14 text-center">
          <p className="text-[18px] font-extrabold uppercase">{t('emptyInv')}</p>
          <p className="mt-2 text-mute">{t('emptyInvSub')}</p>
          <button type="button" className="btn-primary mt-6" onClick={() => go('')}>{t('toCases')}</button>
        </div>
      )}

      <Modal open={confirm} onClose={() => setConfirm(false)} title={t('sellAll')}>
        <p>{t('confirmSellAll', { n: coins(total) })}</p>
        <div className="mt-5 flex gap-2">
          <button type="button" className="btn-hot flex-1" onClick={() => { sell(inventory.map((i) => i.uid)); setConfirm(false); }}>{t('confirm')}</button>
          <button type="button" className="btn-ghost" onClick={() => setConfirm(false)}>{t('cancel')}</button>
        </div>
      </Modal>
    </div>
  );
}
