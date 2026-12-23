import type { CaseDef, Skin } from '../types';
import { buildOdds } from './odds';
import { expectedCents } from './pricing';

export const HOUSE = 0.9;
export const EVENT_RATE = 0.1;

/** Цена кейса = средняя стоимость дропа / 0.9 */
export function casePrice(units: number[], values: number[]): number {
  const total = units.reduce((a, b) => a + b, 0);
  const ev = units.reduce((s, u, i) => s + u * values[i], 0) / total;
  return Math.max(1, Math.ceil(ev / HOUSE));
}

/** Риск 1–4: чем меньше шанс окупить кейс, тем выше */
export function riskLevel(units: number[], values: number[], price: number): 1 | 2 | 3 | 4 {
  const total = units.reduce((a, b) => a + b, 0);
  const p = units.reduce((s, u, i) => s + (values[i] >= price ? u : 0), 0) / total;
  return p >= 0.3 ? 1 : p >= 0.18 ? 2 : p >= 0.08 ? 3 : 4;
}

export interface CaseInfo {
  def: CaseDef;
  skins: Skin[];
  units: number[];
  values: number[];
  price: number;
  risk: 1 | 2 | 3 | 4;
  bonus: number;
  feature: Skin;
}

export function caseInfo(def: CaseDef, byId: Map<string, Skin>): CaseInfo {
  const skins = def.items.map((id) => byId.get(id) as Skin);
  const units = buildOdds(def, byId, (s) => expectedCents(s));
  const values = skins.map((s) => expectedCents(s));
  const price = casePrice(units, values);
  const feature = (def.feature && byId.get(def.feature)) || skins.reduce((a, b) => (expectedCents(b) > expectedCents(a) ? b : a));
  return { def, skins, units, values, price, risk: riskLevel(units, values, price), bonus: Math.round(price * EVENT_RATE), feature };
}
