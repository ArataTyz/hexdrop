import type { Lang, LocalName } from './types';
import { useGame } from './store/game';

const ru = {
  home: 'Главная', enhance: 'Апгрейд', daily: 'Ежедневное', menu: 'Меню', inventory: 'Инвентарь', profile: 'Профиль',
  demo: 'Демо', liveDrops: 'Последние дропы',
  secCs2: 'Кейсы CS2', secQuality: 'По качеству', secCrazy: 'Безумные', secBest: 'Бестселлеры',
  hide: 'Скрыть', show: 'Показать', hit: 'HIT',
  eventTitle: 'Зимний ивент', eventSub: 'Снежинки за каждое открытие', eventBtn: 'Подробнее', eventOver: 'Ивент завершён',
  days: 'дн', hours: 'ч', minutes: 'мин',
  eventText: 'За каждый открытый кейс начисляются снежинки — 10% от его цены. Обменивай их на монеты 1 к 1, пока идёт ивент.',
  snow: 'Снежинки', exchange: 'Обменять на монеты', close: 'Закрыть',
  open: 'Открыть', openFor: 'Открыть за', fast: 'Быстро', mute: 'Звук', contents: 'Содержимое кейса', chance: 'Шанс',
  notEnough: 'Не хватает монет', needMore: 'Не хватает {n}. Забери ежедневный бонус или продай предметы.',
  getBonus: 'Забрать бонус', back: 'Назад', spinning: 'Крутим…',
  youWon: 'Твой дроп', sell: 'Продать', sellFor: 'Продать за', toInventory: 'В инвентарь', openMore: 'Открыть ещё', toEnhance: 'В апгрейд',
  sellAll: 'Продать всё', total: 'Итого',
  myItem: 'Мой предмет', target: 'Желаемый', pickItem: 'Выбери предмет', pickTarget: 'Выбери цель', upgrade: 'Улучшить',
  search: 'Поиск по названию', noTargets: 'Нет предметов дороже твоего', emptyInv: 'Инвентарь пуст', emptyInvSub: 'Открой кейс, чтобы получить первый скин.',
  toCases: 'К кейсам', win: 'Успех!', lose: 'Не повезло', loseSub: 'Предмет сгорел', winSub: 'Новый предмет в инвентаре',
  upHint: 'Шанс = цена твоего / цена желаемого × 0.92, максимум 80%',
  all: 'Все', sortDesc: 'Дороже', sortAsc: 'Дешевле', sortNew: 'Новые', value: 'Стоимость', items: 'предм.',
  confirmSellAll: 'Продать все предметы за {n}?', cancel: 'Отмена', confirm: 'Подтвердить',
  dailyTitle: 'Ежедневный бонус', dailySub: 'Заходи каждый день: серия из 7 дней увеличивает награду. Пропуск сбрасывает серию.',
  day: 'День', claim: 'Забрать', nextIn: 'Следующий через', streak: 'Серия',
  stats: 'Статистика', opened: 'Открыто кейсов', spent: 'Потрачено', sold: 'Продано на', upgrades: 'Апгрейдов', upWins: 'Удачных',
  bestDrop: 'Лучший дроп', history: 'История', noHistory: 'Пока пусто', reset: 'Сбросить прогресс',
  resetConfirm: 'Баланс станет 100 монет, инвентарь и история удалятся.',
  hOpen: 'Открыт кейс', hUpWin: 'Апгрейд удался', hUpLose: 'Апгрейд сгорел', hSell: 'Продажа', hDaily: 'Ежедневный бонус', hEvent: 'Обмен снежинок',
  language: 'Язык', sound: 'Звук', fastMode: 'Быстрое открытие', on: 'вкл', off: 'выкл',
  disclaimer: 'Фанатский проект, не связан с Valve. Counter-Strike и изображения скинов принадлежат Valve Corporation.',
  virtual: 'Только виртуальные монеты: без пополнения, вывода и реальных денег.',
  loading: 'Загрузка базы скинов…', loadError: 'Не удалось загрузить базу.', retry: 'Повторить',
  balance: 'Баланс', risk: 'Риск', count: 'Количество', notFound: 'Кейс не найден',
  rarity_mil: 'Армейское', rarity_res: 'Запрещённое', rarity_cla: 'Засекреченное', rarity_cov: 'Тайное', rarity_gold: 'Нож/Перчатки', rarity_con: 'Ширпотреб', rarity_ind: 'Промышленное',
};
type Dict = typeof ru;
const en: Dict = {
  home: 'Main', enhance: 'Upgrade', daily: 'Daily', menu: 'Menu', inventory: 'Inventory', profile: 'Profile',
  demo: 'Demo', liveDrops: 'Latest drops',
  secCs2: 'CS2 cases', secQuality: 'By quality', secCrazy: 'Crazy', secBest: 'Bestsellers',
  hide: 'Hide', show: 'Show', hit: 'HIT',
  eventTitle: 'Winter event', eventSub: 'Snowflakes for every case', eventBtn: 'Check event', eventOver: 'Event is over',
  days: 'days', hours: 'hours', minutes: 'min',
  eventText: 'Every case you open gives snowflakes — 10% of its price. Exchange them 1:1 for coins while the event lasts.',
  snow: 'Snowflakes', exchange: 'Exchange for coins', close: 'Close',
  open: 'Open', openFor: 'Open for', fast: 'Fast', mute: 'Sound', contents: 'Case contents', chance: 'Chance',
  notEnough: 'Not enough coins', needMore: 'You need {n} more. Claim the daily bonus or sell items.',
  getBonus: 'Claim bonus', back: 'Back', spinning: 'Spinning…',
  youWon: 'Your drop', sell: 'Sell', sellFor: 'Sell for', toInventory: 'To inventory', openMore: 'Open again', toEnhance: 'Upgrade it',
  sellAll: 'Sell all', total: 'Total',
  myItem: 'My item', target: 'Target', pickItem: 'Pick your item', pickTarget: 'Pick a target', upgrade: 'Upgrade',
  search: 'Search by name', noTargets: 'No items pricier than yours', emptyInv: 'Inventory is empty', emptyInvSub: 'Open a case to get your first skin.',
  toCases: 'To cases', win: 'Success!', lose: 'No luck', loseSub: 'The item burned', winSub: 'New item added to inventory',
  upHint: 'Chance = your price / target price × 0.92, max 80%',
  all: 'All', sortDesc: 'Pricey', sortAsc: 'Cheap', sortNew: 'Newest', value: 'Value', items: 'items',
  confirmSellAll: 'Sell all items for {n}?', cancel: 'Cancel', confirm: 'Confirm',
  dailyTitle: 'Daily bonus', dailySub: 'Come back every day: a 7-day streak grows the reward. Missing a day resets it.',
  day: 'Day', claim: 'Claim', nextIn: 'Next in', streak: 'Streak',
  stats: 'Stats', opened: 'Cases opened', spent: 'Spent', sold: 'Sold for', upgrades: 'Upgrades', upWins: 'Won',
  bestDrop: 'Best drop', history: 'History', noHistory: 'Nothing yet', reset: 'Reset progress',
  resetConfirm: 'Balance goes back to 100 coins; inventory and history are deleted.',
  hOpen: 'Case opened', hUpWin: 'Upgrade won', hUpLose: 'Upgrade lost', hSell: 'Sold', hDaily: 'Daily bonus', hEvent: 'Snowflake exchange',
  language: 'Language', sound: 'Sound', fastMode: 'Fast opening', on: 'on', off: 'off',
  disclaimer: 'Fan project, not affiliated with Valve. Counter-Strike and skin images belong to Valve Corporation.',
  virtual: 'Virtual coins only: no deposits, withdrawals or real money.',
  loading: 'Loading skins…', loadError: 'Could not load the database.', retry: 'Retry',
  balance: 'Balance', risk: 'Risk', count: 'Count', notFound: 'Case not found',
  rarity_mil: 'Mil-Spec', rarity_res: 'Restricted', rarity_cla: 'Classified', rarity_cov: 'Covert', rarity_gold: 'Knife/Gloves', rarity_con: 'Consumer', rarity_ind: 'Industrial',
};
export const DICTS: Record<Lang, Dict> = { ru, en };
export type TKey = keyof Dict;

export function translate(lang: Lang, key: TKey, vars?: Record<string, string | number>) {
  let s = DICTS[lang][key] ?? key;
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replace(`{${k}}`, String(v));
  return s;
}

export function useT() {
  const lang = useGame((s) => s.settings.lang);
  return Object.assign((key: TKey, vars?: Record<string, string | number>) => translate(lang, key, vars), { lang });
}

export const localName = (n: LocalName, lang: Lang) => (typeof n === 'string' ? n : n[lang]);
export const WEAR_NAMES: Record<Lang, Record<string, string>> = {
  ru: { FN: 'Прямо с завода', MW: 'Немного поношенное', FT: 'После полевых испытаний', WW: 'Поношенное', BS: 'Закалённое в боях' },
  en: { FN: 'Factory New', MW: 'Minimal Wear', FT: 'Field-Tested', WW: 'Well-Worn', BS: 'Battle-Scarred' },
};
