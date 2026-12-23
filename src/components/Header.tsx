import { useGame } from '../store/game';
import { useT } from '../i18n';
import { go, useRoute } from '../lib/router';
import { Logo } from './Logo';
import { Price } from './Price';
import { IUser } from './Icons';

const NAV = [
  ['', 'home'],
  ['enhance', 'enhance'],
  ['inventory', 'inventory'],
  ['daily', 'daily'],
] as const;

export function Header() {
  const t = useT();
  const route = useRoute();
  const balance = useGame((s) => s.balance);
  const lang = useGame((s) => s.settings.lang);
  const setSetting = useGame((s) => s.setSetting);
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-gradient-to-r from-[#2A1F5E] via-bg to-bg pt-[env(safe-area-inset-top)]">
      <div className="wrap flex h-16 items-center gap-3">
        <button type="button" onClick={() => go('')} aria-label="HexDrop" className="min-h-[44px]"><Logo /></button>
        <nav className="ml-4 hidden items-center gap-1 md:flex">
          {NAV.map(([to, key]) => {
            const on = route.name === (to || 'home');
            return (
              <button key={key} type="button" onClick={() => go(to)} className={`min-h-[44px] rounded-lg px-3 text-[14px] font-bold uppercase ${on ? 'text-active' : 'text-mute hover:text-white'}`}>
                {t(key)}
              </button>
            );
          })}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <button type="button" onClick={() => go('inventory')} className="chip min-h-[40px] bg-card" aria-label={t('balance')}><Price cents={balance} /></button>
          <button
            type="button"
            onClick={() => setSetting('lang', lang === 'ru' ? 'en' : 'ru')}
            className="hex-sm min-h-[40px] bg-card px-3 text-[13px] font-extrabold"
            aria-label={t('language')}
          >
            {lang.toUpperCase()}
          </button>
          <button type="button" onClick={() => go('profile')} aria-label={t('profile')} className="hex-sm flex min-h-[40px] w-12 items-center justify-center bg-accent">
            <IUser width={20} height={20} />
          </button>
        </div>
      </div>
    </header>
  );
}
