import type { Rarity, Skin } from '../types';

export const RCOL: Record<Rarity, string> = {
  con: '#B0C3D9', ind: '#6A9FE0', mil: '#4FB4FF', res: '#8E5BFF', cla: '#F04BC8', cov: '#EB4B4B', gold: '#FFC54D',
};

export function imgUrl(src: string | null, size = 256): string | null {
  if (!src) return null;
  if (src.includes('steamstatic.com/economy/image/')) return `${src}/${size}fx${size}f`;
  if (/^https?:/.test(src)) return src;
  return import.meta.env.BASE_URL + src;
}

export const skinTitle = (s: Skin) => (s.star ? '★ ' : '') + s.weapon;
export const skinPattern = (s: Skin) => (s.pattern ? s.pattern + (s.phase ? ` (${s.phase})` : '') : 'Vanilla');
export const coins = (c: number) => (c / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
