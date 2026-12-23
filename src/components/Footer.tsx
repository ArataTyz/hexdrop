import { useT } from '../i18n';
import { Logo } from './Logo';

export function Footer() {
  const t = useT();
  return (
    <footer className="mt-10 border-t border-line bg-[#100E1C] pb-24 pt-8 md:pb-10">
      <div className="wrap flex flex-col gap-3 text-[14px] text-mute">
        <Logo />
        <p className="max-w-2xl">{t('disclaimer')}</p>
        <p className="max-w-2xl">{t('virtual')}</p>
      </div>
    </footer>
  );
}
