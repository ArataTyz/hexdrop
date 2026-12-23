import { animate, useMotionValue, motion, useReducedMotion } from 'framer-motion';
import { memo, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { Skin } from '../types';
import { RCOL, skinPattern, skinTitle } from '../lib/ui';
import { ItemImage } from '../components/ItemImage';

export const WIN_INDEX = 50;
export const STRIP_LEN = 56;

export interface StripSpec {
  cells: Skin[];
  spin: number; // номер запуска; 0 — покой
}

const Cell = memo(function Cell({ s, w, h }: { s: Skin; w: number; h: number }) {
  const c = RCOL[s.rarity];
  return (
    <div className="relative flex shrink-0 flex-col overflow-hidden rounded-lg border border-line" style={{ width: w, height: h, background: `radial-gradient(100% 70% at 50% 100%, ${c}40, transparent 70%), #1C1930` }}>
      <span className="absolute inset-x-0 bottom-0 h-[3px]" style={{ background: c }} />
      <ItemImage skin={s} eager size={128} className="mx-1.5 mt-2 flex-1" />
      <div className="px-2 pb-2 leading-tight">
        <span className="block truncate text-[10px] text-mute">{skinTitle(s)}</span>
        <span className="block truncate text-[11px] font-bold">{skinPattern(s)}</span>
      </div>
    </div>
  );
});

/** Одна горизонтальная лента. Результат уже известен: лента останавливается точно на cells[WIN_INDEX]. */
function Strip({ spec, small, duration, onDone, onTick }: { spec: StripSpec; small: boolean; duration: number; onDone: () => void; onTick?: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const [width, setWidth] = useState(360);
  const w = small ? (width < 640 ? 88 : 118) : width < 640 ? 116 : 150;
  const h = Math.round(w * 1.12);
  const gap = 6;
  const step = w + gap;
  const rest = (i: number) => width / 2 - (i * step + w / 2);

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setWidth(el.clientWidth));
    ro.observe(el);
    setWidth(el.clientWidth);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!spec.spin) {
      x.set(rest(3));
      return;
    }
    const W = box.current?.clientWidth ?? width;
    const offset = (0.1 + Math.random() * 0.8) * w; // где внутри карточки остановится маркер
    const target = W / 2 - (WIN_INDEX * step + offset);
    x.set(W / 2 - (3 * step + w / 2));
    let last = -1;
    const ctrl = animate(x, target, {
      duration,
      ease: [0.06, 0.62, 0.08, 1],
      onUpdate: (v) => {
        const i = Math.floor((W / 2 - v) / step);
        if (i !== last) { last = i; onTick?.(); }
      },
      onComplete: onDone,
    });
    return () => ctrl.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spec.spin]);

  useEffect(() => { if (!spec.spin) x.set(rest(3)); }, [width]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div ref={box} className="relative overflow-hidden py-2" style={{ height: h + 16 }}>
      <motion.div className="absolute left-0 top-2 flex will-change-transform" style={{ x, gap }}>
        {spec.cells.map((s, i) => <Cell key={i} s={s} w={w} h={h} />)}
      </motion.div>
    </div>
  );
}

export function Roulette({ strips, fast, onAllDone, onTick }: { strips: StripSpec[]; fast: boolean; onAllDone: () => void; onTick: () => void }) {
  const reduce = useReducedMotion();
  const duration = reduce ? 0.25 : fast ? 1.6 : 5.6;
  const left = useRef(0);
  const spin = strips[0]?.spin ?? 0;
  useEffect(() => { left.current = strips.length; }, [spin, strips.length]);
  const done = () => { if (--left.current === 0) onAllDone(); };
  const small = strips.length > 1;
  return (
    <div className="relative rounded-2xl border border-line bg-[#0F0D1C] px-0 py-1">
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-[14%] bg-gradient-to-r from-[#0F0D1C] to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-[14%] bg-gradient-to-l from-[#0F0D1C] to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 left-1/2 z-20 w-[3px] -translate-x-1/2 bg-active shadow-[0_0_14px_#E8365D]">
        <span className="absolute -left-[7px] top-0 border-x-[8px] border-t-[10px] border-x-transparent border-t-active" />
        <span className="absolute -left-[7px] bottom-0 border-x-[8px] border-b-[10px] border-x-transparent border-b-active" />
      </div>
      {strips.map((s, i) => <Strip key={i} spec={s} small={small} duration={duration + i * 0.25} onDone={done} onTick={i === 0 ? onTick : undefined} />)}
    </div>
  );
}
