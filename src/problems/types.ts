import type { LangId } from '../runners/runner';

/** A test value, written once and turned into APL, Haskell or F# literals. Whole numbers only. */
export type V = number | string | boolean | V[];

export interface LangSolution {
  /** The signature the learner fills in, e.g. `solve :: [Int] -> Int` (Haskell) or `let solve (xs: int list) : int =` (F#). */
  sig: string;
  /** A reference solution; it is checked against every test. */
  solution: string;
}

export interface Problem {
  id: string;
  title: string;
  difficulty: 'easy' | 'medium' | 'hard';
  tags: string[];
  /** Language-neutral description (Rich text). */
  text: string;
  /** Argument names, used for the starter code and the examples. */
  params: string[];
  /** The first two tests are shown as examples; the rest are hidden until run. */
  tests: { args: V[]; want: V }[];
  apl: LangSolution;
  haskell: LangSolution;
  fsharp: LangSolution;
}

export type ProblemLang = LangId;

export const XP_FOR: Record<Problem['difficulty'], number> = { easy: 20, medium: 35, hard: 60 };
