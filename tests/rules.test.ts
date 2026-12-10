import { describe, expect, it } from 'vitest';
import { bumpStreak, levelForXp, levelProgress, liveStreak, starsFor, xpForLevel, type Streak } from '../src/state/rules';

describe('levels', () => {
  it('follows level = floor(sqrt(xp/50)) + 1', () => {
    expect(levelForXp(0)).toBe(1);
    expect(levelForXp(49)).toBe(1);
    expect(levelForXp(50)).toBe(2);
    expect(levelForXp(199)).toBe(2);
    expect(levelForXp(200)).toBe(3);
    expect(xpForLevel(4)).toBe(450);
  });
  it('reports progress inside a level', () => {
    expect(levelProgress(125)).toEqual({ level: 2, into: 75, needed: 150, pct: 0.5 });
  });
});

describe('streaks', () => {
  const s0: Streak = { count: 0, lastDay: null, freezes: 0, best: 0 };
  it('starts at 1 and grows on consecutive days', () => {
    let s = bumpStreak(s0, '2026-12-01').streak;
    expect(s.count).toBe(1);
    s = bumpStreak(s, '2026-12-01').streak; // same day: unchanged
    expect(s.count).toBe(1);
    s = bumpStreak(s, '2026-12-02').streak;
    expect(s.count).toBe(2);
  });
  it('resets after a gap', () => {
    const s = bumpStreak({ count: 5, lastDay: '2026-12-01', freezes: 0, best: 5 }, '2026-12-04').streak;
    expect(s.count).toBe(1);
    expect(s.best).toBe(5);
  });
  it('a freeze covers exactly one missed day', () => {
    const r = bumpStreak({ count: 5, lastDay: '2026-12-01', freezes: 1, best: 5 }, '2026-12-03');
    expect(r.usedFreeze).toBe(true);
    expect(r.streak).toMatchObject({ count: 6, freezes: 0 });
  });
  it('earns a freeze every 7 days, at most 2', () => {
    const r = bumpStreak({ count: 6, lastDay: '2026-12-06', freezes: 0, best: 6 }, '2026-12-07');
    expect(r.earnedFreeze).toBe(true);
    expect(r.streak.freezes).toBe(1);
    const r2 = bumpStreak({ count: 13, lastDay: '2026-12-06', freezes: 2, best: 13 }, '2026-12-07');
    expect(r2.streak.freezes).toBe(2);
  });
  it('works across month boundaries', () => {
    expect(bumpStreak({ count: 3, lastDay: '2026-11-30', freezes: 0, best: 3 }, '2026-12-01').streak.count).toBe(4);
  });
  it('shows a lapsed streak as 0', () => {
    expect(liveStreak({ count: 4, lastDay: '2026-12-01', freezes: 0, best: 4 }, '2026-12-02')).toBe(4);
    expect(liveStreak({ count: 4, lastDay: '2026-12-01', freezes: 0, best: 4 }, '2026-12-03')).toBe(0);
    expect(liveStreak({ count: 4, lastDay: '2026-12-01', freezes: 1, best: 4 }, '2026-12-03')).toBe(4);
  });
});

describe('stars', () => {
  it('gives 3 for a perfect run', () => expect(starsFor(0, 8)).toBe(3));
  it('gives 2 for a few mistakes', () => expect(starsFor(2, 8)).toBe(2));
  it('gives 1 for many mistakes', () => expect(starsFor(5, 8)).toBe(1));
});
