import { useState } from 'react';
import { go } from '../lib/router';
import { useT } from '../i18n';
import { useGame } from '../store/game';
import { IBag, IBolt, IGift, ISound, IUser } from '../components/Icons';
import { Modal } from '../components/Modal';

export function Menu() {
  const t = useT();
  const { lang, muted, fast } = useGame((s) => s.settings);
  const setSetting = useGame((s) => s.setSetting);
  const reset = useGame((s) => s.reset);
  const [confirm, setConfirm] = useState(false);
  const row = 'flex min-h-[56px] w-full items-center gap-3 px-4 text-left text-[15px] font-bold';
  return (
    <div className="wrap py-5">
      <h1 className="text-[30px]">{t('menu')}</h1>
      <div className="panel mt-5 divide-y divide-line">
        <button type="button" className={row} onClick={() => go('inventory')}><IBag className="text-mute" />{t('inventory')}</button>
        <button type="button" className={row} onClick={() => go('profile')}><IUser className="text-mute" />{t('profile')}</button>
        <button type="button" className={row} onClick={() => go('daily')}><IGift className="text-mute" />{t('daily')}</button>
      </div>
      <div className="panel mt-4 divide-y divide-line">
        <button type="button" className={row} onClick={() => setSetting('lang', lang === 'ru' ? 'en' : 'ru')}>
          <span className="w-6 text-center text-mute">Aa</span>{t('language')}<span className="ml-auto text-accent">{lang === 'ru' ? 'Русский' : 'English'}</span>
        </button>
        <button type="button" className={row} aria-pressed={!muted} onClick={() => setSetting('muted', !muted)}>
          <ISound off={muted} className="text-mute" />{t('sound')}<span className="ml-auto text-accent">{muted ? t('off') : t('on')}</span>
        </button>
        <button type="button" className={row} aria-pressed={fast} onClick={() => setSetting('fast', !fast)}>
          <IBolt className="text-mute" />{t('fastMode')}<span className="ml-auto text-accent">{fast ? t('on') : t('off')}</span>
        </button>
      </div>
      <button type="button" className="btn-ghost mt-6 text-active" onClick={() => setConfirm(true)}>{t('reset')}</button>
      <p className="mt-8 max-w-xl text-[14px] text-mute">{t('disclaimer')} {t('virtual')}</p>
      <Modal open={confirm} onClose={() => setConfirm(false)} title={t('reset')}>
        <p>{t('resetConfirm')}</p>
        <div className="mt-5 flex gap-2">
          <button type="button" className="btn-hot flex-1" onClick={() => { reset(); setConfirm(false); }}>{t('confirm')}</button>
          <button type="button" className="btn-ghost" onClick={() => setConfirm(false)}>{t('cancel')}</button>
        </div>
      </Modal>
    </div>
  );
}
