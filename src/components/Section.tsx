import { AnimatePresence, motion } from 'framer-motion';
import { useGame } from '../store/game';
import { useT } from '../i18n';
import { IChevron } from './Icons';

export function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  const t = useT();
  const collapsed = useGame((s) => s.settings.collapsed.includes(id));
  const toggle = useGame((s) => s.toggleSection);
  return (
    <section className="wrap py-6">
      <div className="mb-4 flex items-end justify-between gap-3 border-b border-line pb-3">
        <h2 className="text-[24px] leading-none sm:text-[30px]">{title}</h2>
        <button type="button" onClick={() => toggle(id)} aria-expanded={!collapsed} className="flex min-h-[44px] items-center gap-2 px-2 text-[15px] font-bold uppercase text-mute hover:text-white">
          {collapsed ? t('show') : t('hide')}
          <IChevron className={`transition-transform ${collapsed ? 'rotate-180' : ''}`} />
        </button>
      </div>
      <AnimatePresence initial={false}>
        {!collapsed && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }} className="overflow-hidden">
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
