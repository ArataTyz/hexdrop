export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="flex items-center gap-2">
      <svg width="38" height="38" viewBox="0 0 40 40" aria-hidden="true">
        <defs>
          <linearGradient id="lg1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#8E7BFF" /><stop offset="1" stopColor="#5B4BC9" /></linearGradient>
          <linearGradient id="lg2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FF6B8E" /><stop offset="1" stopColor="#E8365D" /></linearGradient>
        </defs>
        <path d="M20 2l15.6 9v18L20 38 4.4 29V11z" fill="url(#lg1)" />
        <path d="M20 2l15.6 9L20 20 4.4 11z" fill="#fff" opacity=".14" />
        <path d="M20 10c4 5.5 6.5 9 6.5 12.2a6.5 6.5 0 01-13 0C13.5 19 16 15.5 20 10z" fill="url(#lg2)" />
        <path d="M17.5 22.5a2.6 2.6 0 002.6 2.6" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" fill="none" opacity=".8" />
      </svg>
      {!compact && <span className="hidden text-[19px] min-[400px]:inline font-black uppercase tracking-tight">Hex<span className="text-active">Drop</span></span>}
    </span>
  );
}
