import type { Region } from '../content/schema';
import type { Progress } from './progress';
import { problems } from '../problems/set';

const solvedIds = (p: Progress) => new Set(Object.keys(p.solved ?? {}).map((k) => k.split('/')[0]));
const solvedIn = (p: Progress, id: string) => ['apl', 'haskell', 'fsharp'].filter((l) => p.solved?.[`${id}/${l}`]).length;

export type BadgeId =
  | 'first-steps' | 'first-glyph' | 'pure-function' | 'pipeline' | 'polyglot'
  | 'perfectionist' | 'boss-slayer' | 'triple-crown'
  | 'streak-3' | 'streak-7' | 'streak-30'
  | 'xp-500' | 'xp-2000' | 'coder' | 'array-master' | 'lambda-lord' | 'fsharp-sage'
  | 'halfway' | 'centurion' | 'boss-rush'
  | 'solver' | 'algorithmist' | 'trilingual' | 'hard-nut' | 'dojo-master';

export interface Badge {
  id: BadgeId;
  name: string;
  emoji: string;
  desc: string;
  earned: (p: Progress, regions: Region[]) => boolean;
}

const doneIn = (p: Progress, regions: Region[], id: string) =>
  regions.find((r) => r.id === id)?.levels.filter((l) => p.completed[l.id]).length ?? 0;
const regionDone = (p: Progress, regions: Region[], id: string) => {
  const r = regions.find((x) => x.id === id);
  return !!r && r.levels.every((l) => p.completed[l.id]);
};
const bossDone = (p: Progress, regions: Region[], id: string) =>
  regions.find((r) => r.id === id)?.levels.some((l) => l.boss && p.completed[l.id]) ?? false;

export const BADGES: Badge[] = [
  { id: 'first-steps', name: 'First Steps', emoji: '👣', desc: 'Finish your first lesson', earned: (p) => Object.keys(p.completed).length >= 1 },
  { id: 'first-glyph', name: 'First Glyph', emoji: '⍳', desc: 'Finish an APL lesson', earned: (p, r) => doneIn(p, r, 'apl') >= 1 },
  { id: 'pure-function', name: 'Pure Function', emoji: 'λ', desc: 'Finish a Haskell lesson', earned: (p, r) => doneIn(p, r, 'haskell') >= 1 },
  { id: 'pipeline', name: 'Pipeline', emoji: '|>', desc: 'Finish an F# lesson', earned: (p, r) => doneIn(p, r, 'fsharp') >= 1 },
  { id: 'polyglot', name: 'Polyglot', emoji: '🌐', desc: 'Finish a lesson in all three languages', earned: (p, r) => ['apl', 'haskell', 'fsharp'].every((id) => doneIn(p, r, id) >= 1) },
  { id: 'perfectionist', name: 'Perfectionist', emoji: '💎', desc: 'Finish a lesson without a single mistake', earned: (p) => p.stats.perfectLevels >= 1 },
  { id: 'boss-slayer', name: 'Boss Slayer', emoji: '⚔️', desc: 'Defeat a boss', earned: (p) => p.stats.bossesBeaten >= 1 },
  { id: 'triple-crown', name: 'Triple Crown', emoji: '👑', desc: 'Defeat the boss of every region', earned: (p, r) => ['apl', 'haskell', 'fsharp'].every((id) => bossDone(p, r, id)) },
  { id: 'streak-3', name: 'Warming Up', emoji: '🔥', desc: 'Keep a 3-day streak', earned: (p) => p.streak.best >= 3 },
  { id: 'streak-7', name: 'On Fire', emoji: '🚀', desc: 'Keep a 7-day streak', earned: (p) => p.streak.best >= 7 },
  { id: 'streak-30', name: 'Unstoppable', emoji: '🌋', desc: 'Keep a 30-day streak', earned: (p) => p.streak.best >= 30 },
  { id: 'xp-500', name: 'Apprentice', emoji: '⭐', desc: 'Earn 500 XP', earned: (p) => p.xp >= 500 },
  { id: 'xp-2000', name: 'Adept', emoji: '🌟', desc: 'Earn 2000 XP', earned: (p) => p.xp >= 2000 },
  { id: 'coder', name: 'Real Coder', emoji: '⌨️', desc: 'Pass 10 code challenges', earned: (p) => p.stats.codePasses >= 10 },
  { id: 'array-master', name: 'Array Master', emoji: '🏔️', desc: 'Clear APL Peaks', earned: (p, r) => regionDone(p, r, 'apl') },
  { id: 'lambda-lord', name: 'Lambda Lord', emoji: '🌲', desc: 'Clear Haskell Forest', earned: (p, r) => regionDone(p, r, 'haskell') },
  { id: 'centurion', name: 'Centurion', emoji: '💯', desc: 'Finish 100 lessons across all regions', earned: (p) => Object.keys(p.completed).length >= 100 },
  { id: 'boss-rush', name: 'Boss Rush', emoji: '🐉', desc: 'Defeat 10 bosses', earned: (p) => p.stats.bossesBeaten >= 10 },
  { id: 'halfway', name: 'Halfway There', emoji: '🧭', desc: 'Finish 50 lessons in one region', earned: (p, r) => ['apl', 'haskell', 'fsharp'].some((id) => doneIn(p, r, id) >= 50) },
  { id: 'solver', name: 'Problem Solver', emoji: '🧩', desc: 'Solve a practice problem', earned: (p) => solvedIds(p).size >= 1 },
  { id: 'algorithmist', name: 'Algorithmist', emoji: '🧠', desc: 'Solve 10 different practice problems', earned: (p) => solvedIds(p).size >= 10 },
  { id: 'trilingual', name: 'Trilingual', emoji: '🗣️', desc: 'Solve one problem in APL, Haskell and F#', earned: (p) => problems.some((x) => solvedIn(p, x.id) === 3) },
  { id: 'hard-nut', name: 'Hard Nut', emoji: '🥥', desc: 'Solve a hard practice problem', earned: (p) => problems.some((x) => x.difficulty === 'hard' && solvedIn(p, x.id) > 0) },
  { id: 'dojo-master', name: 'Dojo Master', emoji: '🥋', desc: 'Solve every practice problem', earned: (p) => problems.every((x) => solvedIn(p, x.id) > 0) },
  { id: 'fsharp-sage', name: 'Harbor Master', emoji: '⚓', desc: 'Clear F# Harbor', earned: (p, r) => regionDone(p, r, 'fsharp') },
];
