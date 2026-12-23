import { useSyncExternalStore } from 'react';

/** Простые хэш-маршруты без слэшей: #enhance, #case-kilowatt, #inventory … */
export type Route =
  | { name: 'home' }
  | { name: 'case'; id: string }
  | { name: 'enhance' | 'daily' | 'inventory' | 'profile' | 'menu' };

export function parse(hash: string): Route {
  const h = hash.replace(/^#/, '');
  if (h.startsWith('case-')) return { name: 'case', id: h.slice(5) };
  if (['enhance', 'daily', 'inventory', 'profile', 'menu'].includes(h)) return { name: h as 'enhance' };
  return { name: 'home' };
}

const sub = (cb: () => void) => {
  addEventListener('hashchange', cb);
  return () => removeEventListener('hashchange', cb);
};

export function useRoute(): Route {
  const h = useSyncExternalStore(sub, () => location.hash);
  return parse(h);
}

export function go(to: string) {
  if (location.hash.replace(/^#/, '') === to) return;
  location.hash = to;
  window.scrollTo({ top: 0 });
}
