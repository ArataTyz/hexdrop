import { coins } from '../lib/ui';
import { Coin, ISnow } from './Icons';

export function Price({ cents, className = '', size = 18 }: { cents: number; className?: string; size?: number }) {
  return (
    <span className={`inline-flex items-center gap-1.5 font-extrabold text-price tabular-nums ${className}`}>
      <Coin size={size} />
      {coins(cents)}
    </span>
  );
}

export function Bonus({ cents, className = '' }: { cents: number; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1 font-extrabold text-bonus tabular-nums ${className}`}>
      +{coins(cents)}
      <ISnow width={15} height={15} />
    </span>
  );
}
