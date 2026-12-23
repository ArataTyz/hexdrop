/** Списание с баланса (всё в центах). Баланс никогда не уходит в минус. */
export type DebitResult = { ok: true; balance: number } | { ok: false; reason: 'insufficient' | 'invalid' };

export function debit(balance: number, amount: number): DebitResult {
  if (!Number.isInteger(balance) || !Number.isInteger(amount) || amount <= 0 || balance < 0) return { ok: false, reason: 'invalid' };
  if (balance < amount) return { ok: false, reason: 'insufficient' };
  return { ok: true, balance: balance - amount };
}

export function credit(balance: number, amount: number): number {
  if (!Number.isInteger(amount) || amount < 0) return balance;
  return balance + amount;
}

export const fmtCoins = (cents: number) => (cents / 100).toFixed(2);
