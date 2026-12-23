import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { useDb, type LoadedDb } from '../lib/db';
import { makeItem } from '../lib/items';
import { rollIndex } from '../lib/odds';
import { RCOL, skinPattern, skinTitle } from '../lib/ui';
import { go } from '../lib/router';
import { useT } from '../i18n';
import type { Item } from '../types';
import { ItemImage } from './ItemImage';

type Drop = { item: Item; caseId: string };

/** Сгенерированный дроп из случайного кейса — с теми же шансами, что и у игрока */
function fakeDrop(db: LoadedDb): Drop {
  const c = db.cases[Math.floor(Math.random() * db.cases.length)];
  return { item: makeItem(c.skins[rollIndex(c.units)], c.def.id), caseId: c.def.id };
}

export function DropsFeed() {
  const t = useT();
  const db = useDb((s) => s.db);
  const [drops, setDrops] = useState<Drop[]>([]);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (!db) return;
    setDrops(Array.from({ length: 14 }, () => fakeDrop(db)));
    const tick = () => {
      setDrops((d) => [fakeDrop(db), ...d].slice(0, 24));
      timer.current = window.setTimeout(tick, 2500 + Math.random() * 3500);
    };
    timer.current = window.setTimeout(tick, 2500);
    return () => clearTimeout(timer.current);
  }, [db]);

  return (
    <div className="border-b border-line bg-[#110F1E]">
      <div className="scroll-x" aria-label={t('liveDrops')}>
        <div className="flex shrink-0 flex-col items-center justify-center gap-1 border-r border-line px-3 text-[11px] font-extrabold uppercase text-mute">
          <span className="flex items-center gap-1 text-white"><span className="h-2 w-2 rounded-full bg-active" />{t('demo')}</span>
        </div>
        {!db && Array.from({ length: 6 }, (_, i) => <div key={i} className="skeleton m-1 h-[84px] w-[150px] shrink-0 rounded-lg" />)}
        <AnimatePresence initial={false}>
          {drops.map(({ item, caseId }) => {
            const s = db!.byId.get(item.skinId)!;
            return (
              <motion.button
                layout
                key={item.uid}
                type="button"
                onClick={() => go(`case-${caseId}`)}
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: 150 }}
                transition={{ duration: 0.35 }}
                className="relative h-[92px] shrink-0 overflow-hidden border-r border-line/60 text-left"
                style={{ background: `linear-gradient(0deg, ${RCOL[s.rarity]}22, transparent 60%)` }}
              >
                <span className="absolute inset-x-0 bottom-0 h-[3px]" style={{ background: RCOL[s.rarity] }} />
                <ItemImage skin={s} size={128} className="absolute right-1 top-1 h-[50px] w-[96px]" />
                <span className="absolute bottom-2 left-2 right-2 leading-tight">
                  <span className="block truncate text-[11px] text-mute">{skinTitle(s)}</span>
                  <span className="block truncate text-[12px] font-bold">{skinPattern(s)}</span>
                </span>
              </motion.button>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}
