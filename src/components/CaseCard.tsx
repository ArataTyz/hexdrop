import type { CaseInfo } from '../lib/caseInfo';
import { RCOL } from '../lib/ui';
import { localName, useT } from '../i18n';
import { go } from '../lib/router';
import { ItemImage } from './ItemImage';
import { Platform } from './Platform';
import { Bonus, Price } from './Price';
import { RiskBar } from './RiskBar';

export function CaseCard({ info, showBonus }: { info: CaseInfo; showBonus: boolean }) {
  const t = useT();
  const { def } = info;
  const color = def.section === 'cs2' ? '#5B4BC9' : RCOL[def.rarity ?? info.feature.rarity];
  return (
    <button type="button" onClick={() => go(`case-${def.id}`)} className="group flex flex-col items-center rounded-2xl px-1 pb-3 pt-1 text-center focus-visible:outline-offset-4">
      <div className="relative w-full max-w-[230px]">
        {def.hit && <span className="absolute left-1/2 top-0 z-10 -translate-x-1/2 rounded-sm bg-gradient-to-r from-active to-accent px-2 py-0.5 text-[12px] font-black tracking-wide">{t('hit')}</span>}
        <Platform color={color} className="absolute inset-x-0 bottom-0 w-full" />
        <div className="relative z-[1] flex h-[132px] items-end justify-center pb-[42px] transition-transform duration-300 group-hover:-translate-y-1.5 sm:h-[150px]">
          {def.section === 'cs2' && def.image ? (
            <ItemImage skin={info.feature} src={def.image} className="h-[96px] w-[78%] sm:h-[110px]" />
          ) : (
            <ItemImage skin={info.feature} className="h-[90px] w-[86%] -rotate-6 sm:h-[104px]" />
          )}
        </div>
        <div className="relative z-[2] -mt-6 flex justify-center">{showBonus && <span className="rounded-md bg-bg/80 px-2 py-0.5 text-[14px]"><Bonus cents={info.bonus} /></span>}</div>
      </div>
      <span className="mt-1.5 line-clamp-1 text-[16px] font-bold">{localName(def.name, t.lang)}</span>
      <span className="chip mt-1.5"><Price cents={info.price} /></span>
      <div className="mt-3 w-[80%] max-w-[170px]"><RiskBar level={info.risk} label={t('risk')} /></div>
    </button>
  );
}
