/** Генератор случайных чисел: функция, возвращающая число в [0, 1). */
export type Rng = () => number;

const buf = new Uint32Array(2);

/** Криптостойкий источник: 53 случайных бита из crypto.getRandomValues. */
export const cryptoRng: Rng = () => {
  crypto.getRandomValues(buf);
  return (buf[0] * 2 ** 21 + (buf[1] >>> 11)) / 2 ** 53;
};

/** Детерминированный генератор для тестов (mulberry32). */
export function seededRng(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Целое в [0, n). */
export const randInt = (n: number, rng: Rng = cryptoRng) => Math.floor(rng() * n);

export function uid(rng: Rng = cryptoRng): string {
  return Date.now().toString(36) + '-' + Math.floor(rng() * 2 ** 40).toString(36);
}
