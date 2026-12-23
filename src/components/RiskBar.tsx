const COLORS = ['#6FF0B0', '#E8F04A', '#FF9F43', '#EB4B4B'];

/** Шкала риска из 4 делений: подсвечено деление уровня риска */
export function RiskBar({ level, label }: { level: 1 | 2 | 3 | 4; label: string }) {
  return (
    <div className="flex items-center gap-1" role="img" aria-label={`${label}: ${level}/4`}>
      <span className="h-px w-2 rotate-[35deg] bg-line" />
      {[1, 2, 3, 4].map((i) => (
        <span key={i} className="h-[4px] flex-1 rounded-full" style={i === level ? { background: COLORS[level - 1], boxShadow: `0 0 8px ${COLORS[level - 1]}` } : { background: '#2F2A52' }} />
      ))}
      <span className="h-px w-2 -rotate-[35deg] bg-line" />
    </div>
  );
}
