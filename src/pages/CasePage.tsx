import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Item, Skin } from '../types';
import { useDb } from '../lib/db';
import type { CaseInfo } from '../lib/caseInfo';
import { formatChance, RARITY_ORDER, rollIndex } from '../lib/odds';
import { go } from '../lib/router';
import { sound } from '../lib/sound';
import { coins, RCOL } from '../lib/ui';
import { localName, useT } from '../i18n';
import { useGame } from '../store/game';
import { ItemCard } from '../components/ItemCard';
import { Modal } from '../components/Modal';
import { Platform } from '../components/Platform';
import { ItemImage } from '../components/ItemImage';
import { Bonus, Price } from '../components/Price';
import { RiskBar } from '../components/RiskBar';
import { IBack, IBolt, ISound } from '../components/Icons';
import { Roulette, STRIP_LEN, WIN_INDEX, type StripSpec } from './Roulette';

/** Наполнение ленты: случайные предметы с теми же шансами, победный — на позиции WIN_INDEX */
function makeCells(c: CaseInfo, win: Skin | null): Skin[] {
  return Array.from({ length: STRIP_LEN }, (_, i) => (i === WIN_INDEX && win ? win : c.skins[rollIndex(c.units)]));
}

export function CasePage({ id }: { id: string }) {
  const db = useDb((s) => s.db);
  const c = db?.caseById.get(id);
  const t = useT();
  if (!db) return <div className="wrap py-10"><div className="skeleton h-[360px] rounded-2xl" /></div>;
  if (!c) return (
    <div className="wrap py-16 text-center">
      <h1 className="text-[28px]">{t('notFound')}</h1>
      <button type="button" className="btn-primary mt-6" onClick={() => go('')}>{t('toCases')}</button>
    </div>
  );
  return <CaseView key={c.def.id} c={c} />;
}

function CaseView({ c }: { c: CaseInfo }) {
  const t = useT();
  const balance = useGame((s) => s.balance);
  const busy = useGame((s) => s.busy);
  const { fast, muted } = useGame((s) => s.settings);
  const setSetting = useGame((s) => s.setSetting);
  const openCase = useGame((s) => s.openCase);
  const finish = useGame((s) => s.done);
  const [count, setCount] = useState(1);
  const [strips, setStrips] = useState<StripSpec[]>(() => [{ cells: makeCells(c, null), spin: 0 }]);
  const [won, setWon] = useState<Item[] | null>(null);
  const [showWin, setShowWin] = useState(false);
  const spinning = useRef(false);
  const mutedRef = useRef(muted);
  mutedRef.current = muted;

  // если ушли со страницы посреди анимации — снимаем блокировку (предметы уже в инвентаре)
  useEffect(() => () => { if (spinning.current) finish(); }, [finish]);

  useEffect(() => {
    if (spinning.current) return;
    setStrips(Array.from({ length: count }, () => ({ cells: makeCells(c, null), spin: 0 })));
  }, [count, c]);

  const cost = c.price * count;
  const lack = cost - balance;

  const open = () => {
    if (spinning.current) return; // защита от двойного клика
    sound.unlock();
    const r = openCase(c, count);
    if (!r.ok) return;
    spinning.current = true;
    setWon(r.items);
    setShowWin(false);
    const spin = Date.now();
    setStrips(r.idx.map((k) => ({ cells: makeCells(c, c.skins[k]), spin })));
  };

  const onAllDone = useCallback(() => {
    spinning.current = false;
    finish();
    if (!mutedRef.current) sound.win();
    setShowWin(true);
  }, [finish]);
  const onTick = useCallback(() => { if (!mutedRef.current) sound.tick(); }, []);

  const contents = useMemo(
    () => c.skins.map((s, i) => ({ s, u: c.units[i], v: c.values[i] }))
      .sort((a, b) => RARITY_ORDER.indexOf(b.s.rarity) - RARITY_ORDER.indexOf(a.s.rarity) || b.v - a.v),
    [c],
  );

  const color = c.def.section === 'cs2' ? '#5B4BC9' : RCOL[c.def.rarity ?? c.feature.rarity];

  return (
    <div className="wrap py-5">
      <div className="mb-4 flex items-center gap-3">
        <button type="button" onClick={() => go('')} aria-label={t('back')} className="hex-sm flex h-11 w-12 items-center justify-center bg-card"><IBack /></button>
        <h1 className="min-w-0 flex-1 truncate text-[26px] sm:text-[36px]">{localName(c.def.name, t.lang)}</h1>
      </div>

      <div className="grid gap-5 lg:grid-cols-[260px_minmax(0,1fr)]">
        <div className="hidden flex-col items-center lg:flex">
          <div className="relative w-full">
            <Platform color={color} className="absolute inset-x-0 bottom-0 w-full" />
            <div className="floaty relative flex h-[200px] items-end justify-center pb-14">
              <ItemImage skin={c.feature} src={c.def.section === 'cs2' ? c.def.image : undefined} className="h-[130px] w-[85%]" />
            </div>
          </div>
          <div className="mt-3 flex items-center gap-3"><Price cents={c.price} size={20} className="text-[20px]" /><Bonus cents={c.bonus} /></div>
          <div className="mt-3 w-40"><RiskBar level={c.risk} label={t('risk')} /></div>
        </div>

        <div className="min-w-0">
          <Roulette strips={strips} fast={fast} onAllDone={onAllDone} onTick={onTick} />

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <div className="flex gap-1.5" role="group" aria-label={t('count')}>
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} type="button" disabled={busy} onClick={() => setCount(n)} aria-pressed={count === n} className={`hex-sm h-11 w-12 font-extrabold ${count === n ? 'bg-accent' : 'bg-card'}`}>
                  x{n}
                </button>
              ))}
            </div>
            <button type="button" onClick={() => setSetting('fast', !fast)} aria-pressed={fast} className={`hex-sm flex h-11 items-center gap-1.5 px-4 text-[13px] font-bold uppercase ${fast ? 'bg-bonus text-bg' : 'bg-card text-mute'}`}>
              <IBolt width={18} height={18} /> {t('fast')}
            </button>
            <button type="button" onClick={() => setSetting('muted', !muted)} aria-label={t('mute')} aria-pressed={!muted} className="hex-sm flex h-11 w-12 items-center justify-center bg-card text-mute">
              <ISound off={muted} width={20} height={20} />
            </button>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button type="button" className="btn-hot min-w-[260px] flex-1 sm:flex-none" disabled={busy || lack > 0} onClick={open}>
              {busy ? t('spinning') : <>{t('openFor')} <Price cents={cost} className="text-white" size={18} /></>}
            </button>
            {lack > 0 && !busy && (
              <div className="flex flex-wrap items-center gap-3 text-[14px]">
                <span className="font-semibold text-active">{t('needMore', { n: coins(lack) })}</span>
                <button type="button" className="btn-ghost min-h-[44px] px-5 text-[13px]" onClick={() => go('daily')}>{t('getBonus')}</button>
              </div>
            )}
          </div>
        </div>
      </div>

      <h2 className="mb-4 mt-10 text-[22px] sm:text-[26px]">{t('contents')}</h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
        {contents.map(({ s, u, v }) => <ItemCard key={s.id} skin={s} price={Math.round(v)} chance={formatChance(u)} />)}
      </div>

      <WinModal open={showWin} items={won ?? []} onClose={() => setShowWin(false)} onAgain={() => { setShowWin(false); setTimeout(open, 150); }} canAgain={balance >= cost} />
    </div>
  );
}

function WinModal({ open, items, onClose, onAgain, canAgain }: { open: boolean; items: Item[]; onClose: () => void; onAgain: () => void; canAgain: boolean }) {
  const t = useT();
  const db = useDb((s) => s.db)!;
  const inventory = useGame((s) => s.inventory);
  const sell = useGame((s) => s.sell);
  const setPick = useGame((s) => s.setPick);
  const have = items.filter((i) => inventory.some((x) => x.uid === i.uid));
  const sum = have.reduce((a, i) => a + i.price, 0);
  const best = [...have].sort((a, b) => b.price - a.price)[0];
  return (
    <Modal open={open} onClose={onClose} title={t('youWon')} wide={items.length > 1}>
      <div className={`grid gap-3 ${items.length > 1 ? 'grid-cols-3 sm:grid-cols-5' : 'mx-auto max-w-[240px] grid-cols-1'}`}>
        {items.map((it) => {
          const s = db.byId.get(it.skinId)!;
          const kept = have.includes(it);
          return (
            <div key={it.uid} className={kept ? '' : 'opacity-40'}>
              <ItemCard skin={s} item={it} compact={items.length > 1} className="shadow-neon">
                {items.length > 1 && kept && (
                  <button type="button" className="mt-2 min-h-[36px] rounded-md bg-card2 text-[12px] font-bold uppercase hover:bg-line" onClick={() => sell([it.uid])}>{t('sell')}</button>
                )}
              </ItemCard>
            </div>
          );
        })}
      </div>
      <div className="sticky bottom-[-20px] -mx-5 mt-5 grid grid-cols-2 gap-2 bg-card px-5 pb-1 pt-3">
        <button type="button" className="btn-primary col-span-2" disabled={!have.length} onClick={() => { sell(have.map((i) => i.uid)); onClose(); }}>
          {t('sellFor')} <Price cents={sum} className="text-white" size={16} />
        </button>
        <button type="button" className="btn-ghost px-3 text-[13px]" onClick={() => { onClose(); }}>{t('toInventory')}</button>
        <button type="button" className="btn-ghost px-3 text-[13px]" disabled={!canAgain} onClick={onAgain}>{t('openMore')}</button>
        <button type="button" className="btn-hot col-span-2 text-[14px]" disabled={!best} onClick={() => { setPick(best.uid); onClose(); go('enhance'); }}>{t('toEnhance')}</button>
      </div>
    </Modal>
  );
}
