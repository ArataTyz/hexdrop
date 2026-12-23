export const DAY = 24 * 60 * 60 * 1000;
/** Награды по дням серии, в центах */
export const DAILY_REWARDS = [500, 700, 1000, 1200, 1500, 2000, 3000];

export interface DailyState { last: number | null; streak: number }

/** Можно ли забрать бонус. Серия сбрасывается, если пропущено больше суток. */
export function dailyStatus(now: number, st: DailyState) {
  if (st.last == null) return { available: true, msLeft: 0, nextStreak: 1 };
  const elapsed = now - st.last;
  if (elapsed < DAY) return { available: false, msLeft: DAY - elapsed, nextStreak: (st.streak % 7) + 1 };
  if (elapsed < 2 * DAY) return { available: true, msLeft: 0, nextStreak: (st.streak % 7) + 1 };
  return { available: true, msLeft: 0, nextStreak: 1 };
}

export function claimDaily(now: number, st: DailyState) {
  const s = dailyStatus(now, st);
  if (!s.available) return null;
  return { state: { last: now, streak: s.nextStreak }, reward: DAILY_REWARDS[s.nextStreak - 1] };
}
