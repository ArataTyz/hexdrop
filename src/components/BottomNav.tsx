import { useT } from '../i18n';
import { go, useRoute } from '../lib/router';
import { IEnhance, IGift, IHome, IMenu } from './Icons';

const ITEMS = [
  ['', 'home', IHome],
  ['enhance', 'enhance', IEnhance],
  ['daily', 'daily', IGift],
  ['menu', 'menu', IMenu],
] as const;

export function BottomNav() {
  const t = useT();
  const route = useRoute();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-line bg-bg/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
      {ITEMS.map(([to, key, Icon]) => {
        const on = route.name === (to || 'home');
        return (
          <button key={key} type="button" onClick={() => go(to)} aria-current={on ? 'page' : undefined} className={`flex min-h-[62px] flex-col items-center justify-center gap-1 text-[11px] font-bold uppercase ${on ? 'text-active' : 'text-mute'}`}>
            <Icon width={26} height={26} />
            {t(key)}
          </button>
        );
      })}
    </nav>
  );
}
