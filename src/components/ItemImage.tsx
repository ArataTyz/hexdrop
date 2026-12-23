import { useState } from 'react';
import type { Skin } from '../types';
import { imgUrl, RCOL } from '../lib/ui';

/** Заглушка-силуэт, если картинка не загрузилась */
function Fallback({ skin }: { skin: Skin }) {
  const c = RCOL[skin.rarity];
  const knife = skin.category === 'Knives';
  const gloves = skin.category === 'Gloves';
  const d = knife
    ? 'M8 34q40-16 82-12l-6 8h26v8H80l-4 4H58Q28 44 8 34z'
    : gloves
      ? 'M40 52V30q0-6 5-6V12q0-4 4-4t4 4v10V8q0-4 4-4t4 4v14V10q0-4 4-4t4 4v14V16q0-4 4-4t4 4v18l8-6q4-2 6 2l-12 16q-4 6-10 8H40z'
      : 'M6 30h44l4-6h30l4 4h26v6H100l-4 4H80l-8 14H60l4-14H40l-8 10H18l5-12H6z';
  return (
    <svg viewBox="0 0 120 60" className="h-full w-full" aria-hidden="true">
      <path d={d} fill={c} opacity=".35" stroke={c} strokeWidth="1.5" />
    </svg>
  );
}

export function ItemImage({ skin, src, eager = false, className = '', size = 256 }: { skin: Skin; src?: string | null; eager?: boolean; className?: string; size?: number }) {
  const [state, setState] = useState<'load' | 'ok' | 'err'>('load');
  const url = imgUrl(src === undefined ? skin.image : src, size);
  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      {(state === 'err' || !url) && <Fallback skin={skin} />}
      {url && state !== 'err' && (
        <img
          src={url}
          alt=""
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          draggable={false}
          onLoad={() => setState('ok')}
          onError={() => setState('err')}
          className={`max-h-full max-w-full object-contain transition-opacity duration-300 ${state === 'ok' ? 'opacity-100' : 'opacity-0'}`}
          style={{ filter: 'drop-shadow(0 8px 10px rgba(0,0,0,.45))' }}
        />
      )}
    </div>
  );
}
