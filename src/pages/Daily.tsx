import { DAILY_REWARDS, dailyStatus } from '../lib/daily';
import { useT } from '../i18n';
import { useGame } from '../store/game';
import { useNow } from '../components/EventBanner';
import { IGift } from '../components/Icons';
import { Price } from '../components/Price';

const pad = (n: number) => String(n).padStart(2, '0');

export function Daily() {
  const t = useT();
  const now = useNow(1000);
  const daily = useGame((s) => s.daily);
  const claim = useGame((s) => s.claimDaily);
  const st = dailyStatus(Math.max(now, daily.last ?? 0), daily);
  // какие дни серии уже собраны
  const done = st.available ? st.nextStreak - 1 : daily.streak;
  const left = Math.ceil(st.msLeft / 1000);
  return (
    <div className="wrap py-5">
      <h1 className="text-[30px] sm:text-[40px]">{t('dailyTitle')}</h1>
      <p className="mt-1 max-w-xl text-[15px] text-mute">{t('dailySub')}</p>

      <div className="mt-6 grid grid-cols-4 gap-2 sm:grid-cols-7">
        {DAILY_REWARDS.map((r, i) => {
          const got = i < done;
          const next = i === done && st.available;
          return (
            <div key={i} className={`flex flex-col items-center gap-2 rounded-xl border p-3 text-center ${next ? 'border-active bg-active/10 shadow-[0_0_20px_rgba(232,54,93,.35)]' : got ? 'border-price/40 bg-price/5' : 'border-line bg-card'} ${i === 6 ? 'col-span-2 sm:col-span-1' : ''}`}>
              <span className="text-[12px] font-bold uppercase text-mute">{t('day')} {i + 1}</span>
              <IGift width={30} height={30} className={got ? 'text-price' : next ? 'text-active' : 'text-mute'} />
              <Price cents={r} size={14} className="text-[13px]" />
            </div>
          );
        })}
      </div>

      <div className="panel mt-6 flex flex-col items-center gap-3 p-6 text-center">
        <span className="text-[14px] font-bold uppercase text-mute">{t('streak')}: {daily.streak}/7</span>
        {st.available ? (
          <button type="button" className="btn-hot min-w-[260px]" onClick={() => claim()}>
            {t('claim')} <Price cents={DAILY_REWARDS[st.nextStreak - 1]} className="text-white" />
          </button>
        ) : (
          <div>
            <span className="text-[14px] text-mute">{t('nextIn')}</span>
            <div className="mt-1 text-[34px] font-black tabular-nums">{pad(Math.floor(left / 3600))}:{pad(Math.floor((left / 60) % 60))}:{pad(left % 60)}</div>
          </div>
        )}
      </div>
    </div>
  );
}
