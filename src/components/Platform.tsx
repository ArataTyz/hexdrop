/** Светящаяся шестиугольная платформа (своя отрисовка) */
export function Platform({ color, className = '' }: { color: string; className?: string }) {
  const id = color.replace('#', 'p');
  return (
    <svg viewBox="0 0 240 120" className={className} aria-hidden="true">
      <defs>
        <radialGradient id={`${id}-glow`} cx="50%" cy="40%" r="50%"><stop offset="0" stopColor={color} stopOpacity=".9" /><stop offset=".6" stopColor={color} stopOpacity=".25" /><stop offset="1" stopColor={color} stopOpacity="0" /></radialGradient>
        <linearGradient id={`${id}-side`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3A355E" /><stop offset="1" stopColor="#15122A" /></linearGradient>
        <linearGradient id={`${id}-top`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4A4475" /><stop offset="1" stopColor="#2A2547" /></linearGradient>
      </defs>
      <ellipse cx="120" cy="44" rx="110" ry="40" fill={`url(#${id}-glow)`} />
      {/* боковина */}
      <path d="M30 52 L70 30 H170 L210 52 V78 L170 100 H70 L30 78 Z" fill={`url(#${id}-side)`} stroke="#0B0918" strokeWidth="2" />
      <path d="M30 78 L70 100 H170 L210 78" fill="none" stroke={color} strokeOpacity=".5" strokeWidth="1.5" />
      <path d="M70 72v24M95 76v24M145 76v24M170 72v24" stroke="#0B0918" strokeOpacity=".7" strokeWidth="3" />
      {/* крышка */}
      <path d="M30 52 L70 30 H170 L210 52 L170 74 H70 Z" fill={`url(#${id}-top)`} stroke="#5D5690" strokeWidth="1.5" />
      <ellipse cx="120" cy="52" rx="62" ry="17" fill="#0E0C1D" />
      <ellipse cx="120" cy="52" rx="56" ry="14.5" fill="none" stroke={color} strokeWidth="3" />
      <ellipse cx="120" cy="52" rx="40" ry="10" fill="none" stroke={color} strokeOpacity=".7" strokeWidth="2" />
      <ellipse cx="120" cy="52" rx="22" ry="5.5" fill={color} opacity=".85" />
      {/* парящие осколки */}
      <path d="M14 34l8-5 8 5v9l-8 5-8-5z" fill={color} opacity=".35" stroke={color} strokeWidth="1.5" />
      <path d="M212 28l7-4 7 4v8l-7 4-7-4z" fill={color} opacity=".35" stroke={color} strokeWidth="1.5" />
    </svg>
  );
}
