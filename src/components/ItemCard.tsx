import type { Item, Skin } from '../types';
import { RCOL, skinPattern, skinTitle } from '../lib/ui';
import { useT } from '../i18n';
import { ItemImage } from './ItemImage';
import { Price } from './Price';

interface Props {
  skin: Skin;
  item?: Item | null;
  price?: number;
  selected?: boolean;
  onClick?: () => void;
  eager?: boolean;
  chance?: string;
  children?: React.ReactNode;
  className?: string;
  compact?: boolean;
}

/** Карточка предмета: картинка, оружие, скин, износ, float, цена, подсветка редкостью */
export function ItemCard({ skin, item, price, selected, onClick, eager, chance, children, className = '', compact }: Props) {
  const t = useT();
  const c = RCOL[skin.rarity];
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag
      onClick={onClick}
      type={onClick ? 'button' : undefined}
      aria-pressed={onClick ? !!selected : undefined}
      className={`relative flex flex-col overflow-hidden rounded-xl border text-left transition-colors ${selected ? 'border-price' : 'border-line'} bg-card ${onClick ? 'cursor-pointer hover:border-mute' : ''} ${className}`}
      style={{ background: `radial-gradient(90% 70% at 50% 100%, ${c}33, transparent 70%), #1C1930` }}
    >
      <span className="absolute inset-x-0 bottom-0 h-[3px]" style={{ background: c, boxShadow: `0 0 12px ${c}` }} />
      {(item?.st || chance) && (
        <span className="absolute left-2 right-2 top-2 z-[1] flex justify-between text-[11px] font-extrabold">
          {item?.st ? <span className="rounded bg-[#CF6A32] px-1.5 py-0.5 text-white">ST</span> : <span />}
          {chance && <span className="rounded bg-black/50 px-1.5 py-0.5 text-white/90">{chance}</span>}
        </span>
      )}
      <ItemImage skin={skin} eager={eager} className={compact ? 'mx-2 mt-3 h-14' : 'mx-3 mt-5 h-20 sm:h-24'} size={compact ? 128 : 256} />
      <div className={`flex flex-1 flex-col gap-0.5 ${compact ? 'px-2 pb-2.5 pt-1' : 'px-3 pb-3 pt-2'}`}>
        <span className="truncate text-[12px] font-semibold text-mute">{skinTitle(skin)}</span>
        <span className={`truncate font-bold leading-tight ${compact ? 'text-[13px]' : 'text-[14px]'}`}>{skinPattern(skin)}</span>
        {item !== undefined && (
          <span className="truncate text-[11px] font-semibold text-mute tabular-nums">
            {item?.wear ? `${item.wear} · ${item.float!.toFixed(compact ? 4 : 6)}` : item ? t('rarity_gold') : ''}
          </span>
        )}
        {(price ?? item?.price) != null && <Price cents={(price ?? item?.price) as number} size={15} className="mt-1 text-[14px]" />}
        {children}
      </div>
    </Tag>
  );
}
