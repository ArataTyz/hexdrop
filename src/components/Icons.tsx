import type { SVGProps } from 'react';

const base = (p: SVGProps<SVGSVGElement>) => ({ width: 24, height: 24, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true, ...p });

export const IHome = (p: SVGProps<SVGSVGElement>) => <svg {...base(p)}><path d="M3 11l9-7 9 7" /><path d="M5 10v10h5v-6h4v6h5V10" /></svg>;
export const IEnhance = (p: SVGProps<SVGSVGElement>) => <svg {...base(p)}><path d="M12 2l8.5 5v10L12 22l-8.5-5V7z" /><path d="M8 13l4-4 4 4M8 17l4-4 4 4" /></svg>;
export const IGift = (p: SVGProps<SVGSVGElement>) => <svg {...base(p)}><rect x="3" y="8" width="18" height="5" rx="1" /><path d="M5 13v8h14v-8M12 8v13M12 8c-2-4-6-4-6-1.5S10 8 12 8zm0 0c2-4 6-4 6-1.5S14 8 12 8z" /></svg>;
export const IMenu = (p: SVGProps<SVGSVGElement>) => <svg {...base(p)}><path d="M4 7h16M4 12h16M4 17h16" /></svg>;
export const IUser = (p: SVGProps<SVGSVGElement>) => <svg {...base(p)} fill="currentColor" stroke="none"><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7z" /></svg>;
export const IBag = (p: SVGProps<SVGSVGElement>) => <svg {...base(p)}><path d="M5 8h14l-1 13H6z" /><path d="M9 8V6a3 3 0 016 0v2" /></svg>;
export const IChevron = (p: SVGProps<SVGSVGElement>) => <svg {...base(p)}><path d="M6 15l6-6 6 6" /></svg>;
export const IBack = (p: SVGProps<SVGSVGElement>) => <svg {...base(p)}><path d="M15 5l-7 7 7 7" /></svg>;
export const ISound = ({ off, ...p }: SVGProps<SVGSVGElement> & { off?: boolean }) => (
  <svg {...base(p)}><path d="M4 9h4l5-4v14l-5-4H4z" />{off ? <path d="M17 9l5 6M22 9l-5 6" /> : <path d="M17 8.5a5 5 0 010 7M19.5 6a8.5 8.5 0 010 12" />}</svg>
);
export const IBolt = (p: SVGProps<SVGSVGElement>) => <svg {...base(p)}><path d="M13 2L4 14h7l-1 8 9-12h-7z" /></svg>;
export const ISnow = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base(p)} strokeWidth={2}><path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7" /><path d="M9.5 3.5L12 6l2.5-2.5M9.5 20.5L12 18l2.5 2.5" /></svg>
);

/** Монета HexDrop: зелёный шестиугольник */
export const Coin = ({ size = 18 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 20 20" aria-hidden="true" className="shrink-0">
    <path d="M10 1l8 4.6v8.8L10 19l-8-4.6V5.6z" fill="url(#coin-g)" />
    <path d="M10 5l4.4 2.5v5L10 15l-4.4-2.5v-5z" fill="none" stroke="#0E5A3A" strokeWidth="1.6" />
  </svg>
);

/** Общие градиенты: рендерятся один раз в App (не display:none, иначе ссылки ломаются) */
export const SvgDefs = () => (
  <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
    <defs>
      <linearGradient id="coin-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#B4FFDA" /><stop offset="1" stopColor="#2FBF7F" /></linearGradient>
    </defs>
  </svg>
);
