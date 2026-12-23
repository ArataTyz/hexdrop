export type Rarity = 'con' | 'ind' | 'mil' | 'res' | 'cla' | 'cov' | 'gold';
export type Wear = 'FN' | 'MW' | 'FT' | 'WW' | 'BS';
export type Lang = 'ru' | 'en';
export type LocalName = string | { ru: string; en: string };

/** Компактная запись скина из public/data/db.json */
export interface Skin {
  id: string;
  weapon: string;
  pattern: string | null;
  phase: string | null;
  category: string;
  rarity: Rarity;
  rarityName: string | null;
  color: string | null;
  wears: Wear[];
  min: number | null;
  max: number | null;
  stattrak: boolean;
  star: boolean;
  image: string | null;
}

export type OddsSpec =
  | { mode: 'rarity' }
  | { mode: 'inverse'; power: number }
  | { mode: 'weights'; w: number[] };

export type Section = 'cs2' | 'quality' | 'crazy' | 'best';

export interface CaseDef {
  id: string;
  name: LocalName;
  section: Section;
  image?: string | null;
  feature?: string;
  rarity?: Rarity;
  items: string[];
  odds: OddsSpec;
  hit?: boolean;
}

export interface Db {
  v: number;
  skins: Skin[];
  cases: CaseDef[];
}

/** Конкретный выпавший предмет. Все суммы — в центах (1 монета = 100). */
export interface Item {
  uid: string;
  skinId: string;
  float: number | null;
  wear: Wear | null;
  st: boolean;
  price: number;
  from: string;
  ts: number;
}
