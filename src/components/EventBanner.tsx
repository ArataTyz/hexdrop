import { useEffect, useState } from 'react';
import { EVENT_END, useGame } from '../store/game';
import { useT } from '../i18n';
import { Modal } from './Modal';
import { ISnow } from './Icons';
import { Price } from './Price';

export function useNow(ms = 1000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const i = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(i);
  }, [ms]);
  return now;
}

const STARS = Array.from({ length: 46 }, (_, i) => [(i * 173) % 800, (i * 97) % 190, (i % 3) * 0.6 + 0.8]);
const BULBS = ['#FF5C7A', '#FFC54D', '#6FF0B0', '#4FB4FF', '#B48CFF'];
const FLAKES = Array.from({ length: 30 }, (_, i) => [(i * 211) % 800, (i * 131) % 330, (i % 4) + 1.5]);

/** Своя иллюстрация: ночь, гирлянда, сияние и шестигранный кейс-подарок */
function Scene() {
  const garland = (x: number) => 46 + 40 * Math.sin((x / 800) * Math.PI);
  return (
    <svg viewBox="0 0 800 360" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id="ev-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1B1342" /><stop offset=".55" stopColor="#3B2380" /><stop offset="1" stopColor="#5A2E8F" /></linearGradient>
        <linearGradient id="ev-aur" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#6FF0B0" stopOpacity="0" /><stop offset=".5" stopColor="#6FF0B0" stopOpacity=".35" /><stop offset="1" stopColor="#E8365D" stopOpacity="0" /></linearGradient>
        <linearGradient id="ev-l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6E5BE8" /><stop offset="1" stopColor="#3A2C93" /></linearGradient>
        <linearGradient id="ev-r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4A3AB0" /><stop offset="1" stopColor="#241A66" /></linearGradient>
        <linearGradient id="ev-snow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#EDEBFF" /><stop offset="1" stopColor="#A9A2E0" /></linearGradient>
        <radialGradient id="ev-glow" cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#FFB870" stopOpacity=".75" /><stop offset="1" stopColor="#FFB870" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width="800" height="360" fill="url(#ev-sky)" />
      {STARS.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#fff" opacity={0.35 + (i % 5) * 0.12} />)}
      <path d="M-20 150 C 150 80, 300 170, 470 110 S 760 60, 830 120 L 830 175 C 700 120, 560 200, 420 165 S 120 140, -20 205 Z" fill="url(#ev-aur)" />
      {/* дальние холмы */}
      <path d="M0 250 Q 120 200 240 232 T 480 222 T 800 214 V360 H0Z" fill="#2A1D63" />
      <path d="M0 280 Q 160 240 330 268 T 640 254 T 800 262 V360 H0Z" fill="#35257A" />
      {/* ёлка справа */}
      <g transform="translate(655 120)">
        <path d="M45 0 L80 60 H62 L95 112 H70 L108 170 H-18 L20 112 H-5 L28 60 H10Z" fill="#1F5E4E" />
        <path d="M45 0 L80 60 H62 L95 112 H70 L108 170 H45Z" fill="#164638" />
        <rect x="38" y="170" width="14" height="22" fill="#4A2F2A" />
        {[[30, 70, '#FF5C7A'], [60, 98, '#FFC54D'], [18, 128, '#4FB4FF'], [74, 140, '#6FF0B0'], [44, 155, '#FF5C7A']].map(([x, y, c], i) => <circle key={i} cx={x as number} cy={y as number} r="5" fill={c as string} />)}
        <path d="M45 -12l4 9 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z" fill="#FFC54D" />
      </g>
      {/* снег */}
      <path d="M0 300 Q 200 270 400 292 T 800 284 V360 H0Z" fill="url(#ev-snow)" />
      {/* свечение под кейсом */}
      <ellipse cx="400" cy="300" rx="170" ry="38" fill="url(#ev-glow)" />
      {/* шестигранный кейс-подарок */}
      <g transform="translate(400 210)">
        <path d="M-95 -45 L0 -95 L95 -45 L0 5 Z" fill="#8F7CFF" />
        <path d="M-95 -45 L0 5 V95 L-95 45 Z" fill="url(#ev-l)" />
        <path d="M95 -45 L0 5 V95 L95 45 Z" fill="url(#ev-r)" />
        <path d="M-95 -45 L0 5 L95 -45" fill="none" stroke="#C8BDFF" strokeWidth="2" opacity=".6" />
        {/* лента */}
        <path d="M-48 -70 L48 -20 V75 L36 82 V-14 L-60 -64 Z" fill="#E8365D" />
        <path d="M48 -70 L-48 -20 V75 L-36 82 V-14 L60 -64 Z" fill="#C42049" />
        <path d="M0 -40 C -40 -95 -78 -70 -40 -52 Z" fill="#FF5C7A" />
        <path d="M0 -40 C 40 -95 78 -70 40 -52 Z" fill="#E8365D" />
        <circle cx="0" cy="-42" r="9" fill="#FF8AA3" />
      </g>
      {/* гирлянда */}
      <path d={`M0 ${garland(0)} ${Array.from({ length: 21 }, (_, i) => `L${i * 40} ${garland(i * 40)}`).join(' ')}`} fill="none" stroke="#120C2E" strokeWidth="2" />
      {Array.from({ length: 20 }, (_, i) => {
        const x = 20 + i * 40;
        const c = BULBS[i % BULBS.length];
        return (
          <g key={i}>
            <circle cx={x} cy={garland(x) + 9} r="10" fill={c} opacity=".25" />
            <ellipse cx={x} cy={garland(x) + 9} rx="4.5" ry="6" fill={c} />
          </g>
        );
      })}
      {FLAKES.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#fff" opacity=".55" />)}
    </svg>
  );
}

export function EventBanner() {
  const t = useT();
  const now = useNow(15_000);
  const [open, setOpen] = useState(false);
  const snow = useGame((s) => s.snow);
  const exchange = useGame((s) => s.exchangeSnow);
  const left = Math.max(0, EVENT_END - now);
  const over = left === 0;
  const parts: [number, string][] = [
    [Math.floor(left / 864e5), t('days')],
    [Math.floor((left / 36e5) % 24), t('hours')],
    [Math.floor((left / 6e4) % 60), t('minutes')],
  ];
  return (
    <section className="wrap pt-5">
      <div className="relative min-h-[300px] overflow-hidden rounded-2xl border border-line shadow-neon sm:min-h-[340px]">
        <Scene />
        <div className="absolute left-1/2 top-0 flex -translate-x-1/2 items-stretch bg-bg/85 px-2 py-2 [clip-path:polygon(0_0,100%_0,92%_100%,8%_100%)]">
          {over ? (
            <span className="px-8 py-2 font-bold">{t('eventOver')}</span>
          ) : (
            parts.map(([n, l], i) => (
              <div key={i} className={`flex min-w-[78px] flex-col items-center px-3 ${i ? 'border-l border-line' : ''}`}>
                <span className="text-[26px] font-semibold leading-none tabular-nums tracking-widest">{String(n).padStart(2, '0')}</span>
                <span className="mt-1 text-[11px] font-bold uppercase text-mute">{l}</span>
              </div>
            ))
          )}
        </div>
        <div className="absolute bottom-5 left-5 right-5 flex flex-col items-center gap-3 sm:bottom-7">
          <div className="text-center drop-shadow-[0_2px_8px_rgba(0,0,0,.7)]">
            <h2 className="text-[28px] leading-none sm:text-[40px]">{t('eventTitle')}</h2>
            <p className="mt-1 text-[14px] font-semibold text-white/85">{t('eventSub')}</p>
          </div>
          <button type="button" className="btn-primary min-w-[240px]" onClick={() => setOpen(true)}>{t('eventBtn')}</button>
        </div>
      </div>
      <Modal open={open} onClose={() => setOpen(false)} title={t('eventTitle')}>
        <p className="text-white/85">{t('eventText')}</p>
        <div className="my-5 flex items-center justify-between rounded-xl bg-card2 p-4">
          <span className="flex items-center gap-2 font-bold text-bonus"><ISnow /> {t('snow')}</span>
          <span className="text-[22px] font-extrabold tabular-nums text-bonus">{(snow / 100).toFixed(2)}</span>
        </div>
        <div className="flex flex-wrap gap-3">
          <button type="button" className="btn-primary flex-1" disabled={!snow || over} onClick={() => exchange()}>
            {t('exchange')} {snow > 0 && <Price cents={snow} className="text-white" size={16} />}
          </button>
          <button type="button" className="btn-ghost" onClick={() => setOpen(false)}>{t('close')}</button>
        </div>
      </Modal>
    </section>
  );
}
