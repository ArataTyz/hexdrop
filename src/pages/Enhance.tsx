import { animate, motion, useMotionValue, useReducedMotion, useTransform, type MotionValue } from 'framer-motion';
import { useMemo, useRef, useState } from 'react';
import type { Item } from '../types';
import { useDb } from '../lib/db';
import { skinName } from '../lib/pricing';
import { go } from '../lib/router';
import { sound } from '../lib/sound';
import { targetForChance, targetForMultiplier, upgradeChance, type Offer } from '../lib/upgrade';
import { useT } from '../i18n';
import { useGame } from '../store/game';
import { ItemCard } from '../components/ItemCard';
import { IEnhance } from '../components/Icons';

const R = 92;
const C = 2 * Math.PI * R;

/** Круг шанса: зелёная дуга от 0° до шанс·360°, стрелка вращается и останавливается на угле результата */
function Wheel({ chance, rot, result }: { chance: number; rot: MotionValue<number>; result: 'win' | 'lose' | null }) {
  const t = useT();
  const transform = useTransform(rot, (v) => `rotate(${v}deg)`);
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[300px]">
      <svg viewBox="0 0 220 220" className="h-full w-full" aria-hidden="true">
        <defs>
          <radialGradient id="wh-bg" cx="50%" cy="50%" r="50%"><stop offset=".6" stopColor="#1C1930" /><stop offset="1" stopColor="#0F0D1C" /></radialGradient>
        </defs>
        <circle cx="110" cy="110" r="108" fill="url(#wh-bg)" stroke="#2F2A52" strokeWidth="2" />
        {Array.from({ length: 60 }, (_, i) => (
          <line key={i} x1="110" y1="6" x2="110" y2={i % 5 ? 10 : 14} stroke="#8F8AB8" strokeOpacity=".45" strokeWidth={i % 5 ? 1 : 2} transform={`rotate(${i * 6} 110 110)`} />
        ))}
        <circle cx="110" cy="110" r={R} fill="none" stroke="#E8365D" strokeOpacity=".28" strokeWidth="14" />
        <circle
          cx="110" cy="110" r={R} fill="none" stroke="#6FF0B0" strokeWidth="14"
          strokeDasharray={`${chance * C} ${C}`} transform="rotate(-90 110 110)"
          style={{ filter: 'drop-shadow(0 0 6px #6FF0B0)', transition: 'stroke-dasharray .35s' }}
        />
        <circle cx="110" cy="110" r="70" fill="#141122" stroke="#2F2A52" />
      </svg>
      <motion.div className="pointer-events-none absolute inset-0" style={{ transform }}>
        <svg viewBox="0 0 220 220" className="h-full w-full" aria-hidden="true">
          <path d="M110 6 L119 32 L110 27 L101 32 Z" fill="#fff" stroke="#E8365D" strokeWidth="2" style={{ filter: 'drop-shadow(0 0 6px #E8365D)' }} />
        </svg>
      </motion.div>
      <div className="absolute inset-0 flex flex-col items-center justify-center" aria-live="polite">
        {result ? (
          <>
            <span className={`text-[28px] font-black uppercase ${result === 'win' ? 'text-price' : 'text-active'}`}>{result === 'win' ? t('win') : t('lose')}</span>
            <span className="mt-1 max-w-[140px] text-center text-[12px] font-semibold text-mute">{result === 'win' ? t('winSub') : t('loseSub')}</span>
          </>
        ) : (
          <>
            <span className="text-[44px] font-black leading-none tabular-nums">{(chance * 100).toFixed(chance && chance < 0.1 ? 2 : 1)}%</span>
            <span className="mt-1 text-[13px] font-bold uppercase text-mute">{t('chance')}</span>
          </>
        )}
      </div>
    </div>
  );
}

function Slot({ label, children, empty, tone }: { label: string; children?: React.ReactNode; empty: string; tone: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <span className={`text-center text-[13px] font-extrabold uppercase ${tone}`}>{label}</span>
      {children ?? (
        <div className="flex h-[210px] flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-line bg-card/50 px-3 text-center text-[13px] font-semibold text-mute">
          <IEnhance width={30} height={30} />
          {empty}
        </div>
      )}
    </div>
  );
}

export function Enhance() {
  const t = useT();
  const db = useDb((s) => s.db);
  const inventory = useGame((s) => s.inventory);
  const pick = useGame((s) => s.pick);
  const setPick = useGame((s) => s.setPick);
  const busy = useGame((s) => s.busy);
  const fast = useGame((s) => s.settings.fast);
  const muted = useGame((s) => s.settings.muted);
  const upgrade = useGame((s) => s.upgrade);
  const finish = useGame((s) => s.done);
  const reduce = useReducedMotion();
  const [target, setTarget] = useState<Offer | null>(null);
  const [q, setQ] = useState('');
  const [limit, setLimit] = useState(36);
  const [frozen, setFrozen] = useState<{ item: Item; target: Offer; chance: number } | null>(null);
  const [result, setResult] = useState<'win' | 'lose' | null>(null);
  const rot = useMotionValue(0);
  const lock = useRef(false);

  const mine = inventory.find((i) => i.uid === pick) ?? null;
  const shownItem = frozen?.item ?? mine;
  const shownTarget = frozen?.target ?? target;
  const chance = frozen?.chance ?? (mine && target ? upgradeChance(mine.price, target.price) : 0);

  const sorted = useMemo(() => [...inventory].sort((a, b) => b.price - a.price), [inventory]);
  const offers = useMemo(() => {
    if (!db || !mine) return [];
    const s = q.trim().toLowerCase();
    return db.offers.filter((o) => o.price > mine.price && (!s || skinName(o.skin).toLowerCase().includes(s)));
  }, [db, mine, q]);

  if (!db) return <div className="wrap py-10"><div className="skeleton h-[420px] rounded-2xl" /></div>;

  const choose = (uid: string) => {
    if (lock.current) return;
    setResult(null);
    setPick(uid === pick ? null : uid);
    const it = inventory.find((i) => i.uid === uid);
    if (target && it && target.price <= it.price) setTarget(null);
  };
  const quick = (o: Offer | null) => { if (o && !lock.current) { setResult(null); setTarget(o); } };

  const run = () => {
    if (lock.current || !mine || !target) return; // защита от двойного клика
    sound.unlock();
    const r = upgrade(mine.uid, target);
    if (!r.ok) return;
    lock.current = true;
    setFrozen({ item: r.item, target, chance: r.chance });
    setResult(null);
    const start = rot.get() % 360;
    rot.set(start);
    const end = start - (start % 360) + 360 * (reduce ? 1 : 5) + r.angle;
    let last = Math.floor(start / 15);
    animate(rot, end, {
      duration: reduce ? 0.3 : fast ? 1.4 : 4.6,
      ease: [0.12, 0.7, 0.08, 1],
      onUpdate: (v) => {
        const k = Math.floor(v / 15);
        if (k !== last) { last = k; if (!muted) sound.tick(); }
      },
      onComplete: () => {
        lock.current = false;
        finish();
        setFrozen(null);
        setTarget(null);
        setResult(r.win ? 'win' : 'lose');
        if (!muted) (r.win ? sound.win : sound.lose)();
      },
    });
  };

  const QUICK: [string, () => Offer | null][] = mine
    ? [
        ['x2', () => targetForMultiplier(db.offers, mine.price, 2)],
        ['x5', () => targetForMultiplier(db.offers, mine.price, 5)],
        ['x10', () => targetForMultiplier(db.offers, mine.price, 10)],
        ['25%', () => targetForChance(db.offers, mine.price, 0.25)],
        ['50%', () => targetForChance(db.offers, mine.price, 0.5)],
        ['75%', () => targetForChance(db.offers, mine.price, 0.75)],
      ]
    : [];

  return (
    <div className="wrap py-5">
      <h1 className="text-[30px] sm:text-[40px]">{t('enhance')}</h1>
      <p className="mt-1 text-[14px] text-mute">{t('upHint')}</p>

      <div className="mt-5 grid grid-cols-2 items-center gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)_minmax(0,1fr)] md:gap-6">
        <div className="order-2 md:order-1">
          <Slot label={t('myItem')} empty={t('pickItem')} tone="text-mute">
            {shownItem && <ItemCard skin={db.byId.get(shownItem.skinId)!} item={shownItem} className="h-[210px]" />}
          </Slot>
        </div>
        <div className="order-1 col-span-2 md:order-2 md:col-span-1">
          <Wheel chance={chance} rot={rot} result={result} />
          <button type="button" className="btn-hot mx-auto mt-4 flex w-full max-w-[300px]" disabled={busy || !mine || !target} onClick={run}>
            {busy ? t('spinning') : t('upgrade')}
          </button>
        </div>
        <div className="order-3">
          <Slot label={t('target')} empty={t('pickTarget')} tone="text-price">
            {shownTarget && (
              <ItemCard skin={shownTarget.skin} price={shownTarget.price} className="h-[210px]">
                <span className="text-[11px] font-semibold text-mute">{shownTarget.wear ?? 'Vanilla'}</span>
              </ItemCard>
            )}
          </Slot>
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="panel p-4">
          <h2 className="mb-3 text-[18px]">{t('pickItem')}</h2>
          {sorted.length ? (
            <div className="grid max-h-[460px] grid-cols-3 gap-2 overflow-y-auto pr-1 sm:grid-cols-4">
              {sorted.map((it) => (
                <ItemCard key={it.uid} compact skin={db.byId.get(it.skinId)!} item={it} selected={it.uid === pick} onClick={() => choose(it.uid)} />
              ))}
            </div>
          ) : (
            <div className="py-10 text-center">
              <p className="font-bold">{t('emptyInv')}</p>
              <p className="mt-1 text-[14px] text-mute">{t('emptyInvSub')}</p>
              <button type="button" className="btn-primary mt-5" onClick={() => go('')}>{t('toCases')}</button>
            </div>
          )}
        </section>

        <section className="panel p-4">
          <h2 className="mb-3 text-[18px]">{t('pickTarget')}</h2>
          <div className="mb-3 grid grid-cols-6 gap-1.5">
            {(mine ? QUICK : (['x2', 'x5', 'x10', '25%', '50%', '75%'].map((l) => [l, () => null]) as [string, () => Offer | null][])).map(([label, fn]) => (
              <button key={label} type="button" disabled={!mine || busy} onClick={() => quick(fn())} className="hex-sm h-11 bg-card2 text-[13px] font-extrabold hover:bg-accent disabled:opacity-40">
                {label}
              </button>
            ))}
          </div>
          <input
            id="enh-search"
            type="search"
            value={q}
            onChange={(e) => { setQ(e.target.value); setLimit(36); }}
            placeholder={t('search')}
            aria-label={t('search')}
            className="mb-3 w-full rounded-lg border border-line bg-bg px-3 py-2.5 text-[16px] text-white placeholder:text-mute focus:border-accent focus:outline-none"
          />
          {!mine ? (
            <p className="py-10 text-center text-[14px] text-mute">{t('pickItem')}</p>
          ) : offers.length ? (
            <div className="max-h-[460px] overflow-y-auto pr-1">
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                {offers.slice(0, limit).map((o) => (
                  <ItemCard key={o.key} compact skin={o.skin} price={o.price} selected={target?.key === o.key} onClick={() => quick(o)} chance={`${Math.round(upgradeChance(mine.price, o.price) * 100)}%`}>
                    <span className="text-[11px] font-semibold text-mute">{o.wear ?? 'Vanilla'}</span>
                  </ItemCard>
                ))}
              </div>
              {offers.length > limit && (
                <button type="button" className="btn-ghost mt-3 w-full text-[13px]" onClick={() => setLimit((l) => l + 36)}>{t('show')} +36</button>
              )}
            </div>
          ) : (
            <p className="py-10 text-center text-[14px] text-mute">{t('noTargets')}</p>
          )}
        </section>
      </div>
    </div>
  );
}
