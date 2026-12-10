// Pure game rules (no storage), so they are easy to unit-test.

export const XP = {
  learn: 2,
  firstTry: 10,
  retry: 4,
  codeFirstTry: 25,
  codeRetry: 12,
  perfectBonus: 20,
  bossBonus: 50,
} as const;

/** Player level from total XP: 0→1, 50→2, 200→3, 450→4, … */
export function levelForXp(xp: number): number {
  return Math.floor(Math.sqrt(Math.max(0, xp) / 50)) + 1;
}
export function xpForLevel(level: number): number {
  return 50 * (level - 1) ** 2;
}
export function levelProgress(xp: number): { level: number; into: number; needed: number; pct: number } {
  const level = levelForXp(xp);
  const start = xpForLevel(level), end = xpForLevel(level + 1);
  const into = xp - start, needed = end - start;
  return { level, into, needed, pct: needed ? into / needed : 0 };
}

export const dayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export function daysBetween(a: string, b: string): number {
  const pa = new Date(a + 'T12:00:00'), pb = new Date(b + 'T12:00:00');
  return Math.round((pb.getTime() - pa.getTime()) / 86400000);
}

export interface Streak { count: number; lastDay: string | null; freezes: number; best: number }

/**
 * Record activity today. A single missed day is covered by a streak freeze if one is available.
 * Every 7 days of streak earns a freeze (max 2).
 */
export function bumpStreak(s: Streak, today: string): { streak: Streak; usedFreeze: boolean; earnedFreeze: boolean } {
  if (s.lastDay === today) return { streak: s, usedFreeze: false, earnedFreeze: false };
  let count = 1, freezes = s.freezes, usedFreeze = false;
  if (s.lastDay) {
    const gap = daysBetween(s.lastDay, today);
    if (gap === 1) count = s.count + 1;
    else if (gap === 2 && freezes > 0) { count = s.count + 1; freezes--; usedFreeze = true; }
  }
  let earnedFreeze = false;
  if (count % 7 === 0 && freezes < 2) { freezes++; earnedFreeze = true; }
  return { streak: { count, lastDay: today, freezes, best: Math.max(s.best, count) }, usedFreeze, earnedFreeze };
}

/** The streak as it should be displayed today (0 if it has lapsed). */
export function liveStreak(s: Streak, today: string): number {
  if (!s.lastDay) return 0;
  const gap = daysBetween(s.lastDay, today);
  if (gap <= 1) return s.count;
  if (gap === 2 && s.freezes > 0) return s.count;
  return 0;
}

export function starsFor(mistakes: number, total: number): 1 | 2 | 3 {
  if (mistakes === 0) return 3;
  if (mistakes <= Math.max(1, Math.floor(total / 4))) return 2;
  return 1;
}
