import { useState } from 'react';
import { useDb } from '../lib/db';
import { localName, useT } from '../i18n';
import { useGame, type HistoryEntry } from '../store/game';
import { skinName } from '../lib/pricing';
import { ItemCard } from '../components/ItemCard';
import { Modal } from '../components/Modal';
import { Price } from '../components/Price';

export function Profile() {
  const t = useT();
  const db = useDb((s) => s.db);
  const { stats, history, balance } = useGame();
  const reset = useGame((s) => s.reset);
  const [confirm, setConfirm] = useState(false);
  const fmtTime = (ts: number) => new Date(ts).toLocaleString(t.lang === 'ru' ? 'ru-RU' : 'en-GB', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });

  const line = (h: HistoryEntry): [string, string, number] => {
    if (h.t === 'open') {
      const c = db?.caseById.get(h.caseId);
      const names = h.items.map((i) => (db?.byId.get(i.skinId) ? skinName(db.byId.get(i.skinId)!) : '?')).join(', ');
      return [`${t('hOpen')}: ${c ? localName(c.def.name, t.lang) : h.caseId}`, names, -h.cost];
    }
    if (h.t === 'up') {
      const from = db?.byId.get(h.from.skinId);
      const got = h.got && db?.byId.get(h.got.skinId);
      return [`${h.win ? t('hUpWin') : t('hUpLose')} · ${(h.chance * 100).toFixed(1)}%`, `${from ? skinName(from) : '?'}${got ? ' → ' + skinName(got) : ''}`, 0];
    }
    if (h.t === 'sell') return [t('hSell'), `${h.n} ${t('items')}`, h.sum];
    if (h.t === 'daily') return [t('hDaily'), `${t('day')} ${h.day}`, h.sum];
    return [t('hEvent'), '', h.sum];
  };

  const cards: [string, React.ReactNode][] = [
    [t('balance'), <Price cents={balance} className="text-[22px]" size={20} />],
    [t('opened'), stats.opened],
    [t('spent'), <Price cents={stats.spent} className="text-[22px]" size={20} />],
    [t('sold'), <Price cents={stats.sold} className="text-[22px]" size={20} />],
    [t('upgrades'), stats.ups],
    [t('upWins'), stats.ups ? `${stats.upWins} · ${Math.round((stats.upWins / stats.ups) * 100)}%` : '—'],
  ];

  return (
    <div className="wrap py-5">
      <h1 className="text-[30px] sm:text-[40px]">{t('profile')}</h1>
      <div className="mt-5 grid gap-6 lg:grid-cols-[minmax(0,1fr)_260px]">
        <div>
          <h2 className="mb-3 text-[18px]">{t('stats')}</h2>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {cards.map(([label, v]) => (
              <div key={label} className="panel p-4">
                <div className="text-[13px] font-semibold text-mute">{label}</div>
                <div className="mt-1 text-[22px] font-extrabold tabular-nums">{v}</div>
              </div>
            ))}
          </div>
        </div>
        <div>
          <h2 className="mb-3 text-[18px]">{t('bestDrop')}</h2>
          {stats.best && db?.byId.get(stats.best.skinId) ? <ItemCard skin={db.byId.get(stats.best.skinId)!} item={stats.best} className="shadow-neon" /> : <div className="panel p-6 text-center text-mute">{t('noHistory')}</div>}
        </div>
      </div>

      <h2 className="mb-3 mt-8 text-[18px]">{t('history')}</h2>
      <div className="panel divide-y divide-line">
        {history.length ? history.slice(0, 50).map((h, i) => {
          const [title, sub, sum] = line(h);
          return (
            <div key={i} className="flex items-center gap-3 px-4 py-3">
              <div className="min-w-0 flex-1">
                <div className="truncate text-[14px] font-bold">{title}</div>
                <div className="truncate text-[13px] text-mute">{sub}</div>
              </div>
              <div className="shrink-0 text-right">
                {sum !== 0 && <div className={`text-[14px] font-extrabold tabular-nums ${sum > 0 ? 'text-price' : 'text-active'}`}>{sum > 0 ? '+' : '−'}{(Math.abs(sum) / 100).toFixed(2)}</div>}
                <div className="text-[12px] text-mute">{fmtTime(h.ts)}</div>
              </div>
            </div>
          );
        }) : <div className="p-6 text-center text-mute">{t('noHistory')}</div>}
      </div>

      <button type="button" className="btn-ghost mt-8 text-active" onClick={() => setConfirm(true)}>{t('reset')}</button>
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
