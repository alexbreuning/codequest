// The player's save game, kept in IndexedDB (works offline, survives app restarts).
import { get, set, del } from 'idb-keyval';
import { useEffect, useState } from 'preact/hooks';
import { bumpStreak, dayKey, levelForXp, type Streak } from './rules';
import { BADGES, type BadgeId } from './badges';
import { regions } from '../content';
import { XP_FOR, type Problem } from '../problems/types';
import type { LangId } from '../runners/runner';

export interface LevelResult { stars: 1 | 2 | 3; bestXp: number; at: string }

export interface Progress {
  version: 1;
  xp: number;
  completed: Record<string, LevelResult>;
  /** Practice problems solved, keyed `${problemId}/${lang}`. */
  solved: Record<string, { at: string; xp: number }>;
  streak: Streak;
  badges: BadgeId[];
  stats: { answered: number; correctFirstTry: number; codePasses: number; perfectLevels: number; bossesBeaten: number };
  daily: Record<string, number>; // XP earned per day
  settings: { sound: boolean };
}

const KEY = 'codequest-progress';

export const fresh = (): Progress => ({
  version: 1,
  xp: 0,
  completed: {},
  solved: {},
  streak: { count: 0, lastDay: null, freezes: 0, best: 0 },
  badges: [],
  stats: { answered: 0, correctFirstTry: 0, codePasses: 0, perfectLevels: 0, bossesBeaten: 0 },
  daily: {},
  settings: { sound: true },
});

let state: Progress = fresh();
let loaded = false;
const listeners = new Set<(p: Progress) => void>();

export async function loadProgress(): Promise<Progress> {
  try {
    const saved = await get<Progress>(KEY);
    if (saved && saved.version === 1) state = normalize(saved);
  } catch {
    /* private mode etc.: play without saving */
  }
  loaded = true;
  listeners.forEach((l) => l(state));
  return state;
}

/** Fills in fields that older saves do not have yet. */
function normalize(saved: Progress): Progress {
  const f = fresh();
  return {
    ...f, ...saved,
    streak: { ...f.streak, ...saved.streak },
    stats: { ...f.stats, ...saved.stats },
    settings: { ...f.settings, ...saved.settings },
  };
}

/** Replaces the whole save, e.g. with an imported one. Waits until it is written to storage. */
export async function replaceProgress(saved: Progress) {
  const next = normalize(saved);
  // Badges count as earned if the imported progress qualifies for them
  const extra = BADGES.filter((b) => !next.badges.includes(b.id) && b.earned(next, regions)).map((b) => b.id);
  next.badges = [...next.badges, ...extra];
  state = next;
  listeners.forEach((l) => l(state));
  await set(KEY, state);
}

function commit(next: Progress) {
  state = next;
  listeners.forEach((l) => l(state));
  set(KEY, state).catch(() => {});
}

export const getProgress = () => state;

export function useProgress(): Progress {
  const [p, setP] = useState(state);
  useEffect(() => {
    listeners.add(setP);
    if (loaded) setP(state);
    return () => { listeners.delete(setP); };
  }, []);
  return p;
}

export function setSound(on: boolean) {
  commit({ ...state, settings: { ...state.settings, sound: on } });
}

export async function resetProgress() {
  await del(KEY).catch(() => {});
  commit(fresh());
}

export interface LevelOutcome {
  levelId: string;
  regionId: string;
  boss: boolean;
  xpEarned: number;
  stars: 1 | 2 | 3;
  perfect: boolean;
  answered: number;
  correctFirstTry: number;
  codePasses: number;
}

export interface CommitResult {
  newBadges: BadgeId[];
  leveledUp: boolean;
  newLevel: number;
  streak: number;
  usedFreeze: boolean;
  earnedFreeze: boolean;
  firstClear: boolean;
}

export function recordLevel(o: LevelOutcome): CommitResult {
  const today = dayKey();
  const before = state;
  const prev = before.completed[o.levelId];
  const { streak, usedFreeze, earnedFreeze } = bumpStreak(before.streak, today);
  const next: Progress = {
    ...before,
    xp: before.xp + o.xpEarned,
    completed: {
      ...before.completed,
      [o.levelId]: {
        stars: Math.max(prev?.stars ?? 0, o.stars) as 1 | 2 | 3,
        bestXp: Math.max(prev?.bestXp ?? 0, o.xpEarned),
        at: new Date().toISOString(),
      },
    },
    streak,
    stats: {
      answered: before.stats.answered + o.answered,
      correctFirstTry: before.stats.correctFirstTry + o.correctFirstTry,
      codePasses: before.stats.codePasses + o.codePasses,
      perfectLevels: before.stats.perfectLevels + (o.perfect ? 1 : 0),
      bossesBeaten: before.stats.bossesBeaten + (o.boss && !prev ? 1 : 0),
    },
    daily: { ...before.daily, [today]: (before.daily[today] ?? 0) + o.xpEarned },
  };
  const newBadges = BADGES.filter((b) => !next.badges.includes(b.id) && b.earned(next, regions)).map((b) => b.id);
  next.badges = [...next.badges, ...newBadges];
  commit(next);
  return {
    newBadges,
    leveledUp: levelForXp(next.xp) > levelForXp(before.xp),
    newLevel: levelForXp(next.xp),
    streak: streak.count,
    usedFreeze,
    earnedFreeze,
    firstClear: !prev,
  };
}

export const solvedKey = (problemId: string, lang: LangId) => `${problemId}/${lang}`;

/** How many different problems are solved, in any language. */
export function solvedCount(p: Progress): number {
  return new Set(Object.keys(p.solved).map((k) => k.split('/')[0])).size;
}

export interface ProblemOutcome {
  xp: number;
  firstSolve: boolean;
  newBadges: BadgeId[];
  leveledUp: boolean;
  newLevel: number;
  streak: number;
}

/**
 * Records a solved practice problem. XP is only paid the first time a problem is solved in a
 * language, and not at all once the solution was revealed. Solving keeps the daily streak going.
 */
export function recordProblem(problem: Problem, lang: LangId, revealed: boolean): ProblemOutcome {
  const today = dayKey();
  const before = state;
  const key = solvedKey(problem.id, lang);
  const firstSolve = !before.solved[key];
  const xp = firstSolve && !revealed ? XP_FOR[problem.difficulty] : 0;
  const { streak } = bumpStreak(before.streak, today);
  const next: Progress = {
    ...before,
    xp: before.xp + xp,
    solved: firstSolve ? { ...before.solved, [key]: { at: new Date().toISOString(), xp } } : before.solved,
    streak,
    stats: { ...before.stats, codePasses: before.stats.codePasses + 1 },
    daily: { ...before.daily, [today]: (before.daily[today] ?? 0) + xp },
  };
  const newBadges = BADGES.filter((b) => !next.badges.includes(b.id) && b.earned(next, regions)).map((b) => b.id);
  next.badges = [...next.badges, ...newBadges];
  commit(next);
  return { xp, firstSolve, newBadges, leveledUp: levelForXp(next.xp) > levelForXp(before.xp), newLevel: levelForXp(next.xp), streak: streak.count };
}

/** A level is playable once the previous level in its region is cleared. */
export function isUnlocked(p: Progress, regionLevels: { id: string }[], index: number): boolean {
  return index === 0 || !!p.completed[regionLevels[index - 1].id];
}
