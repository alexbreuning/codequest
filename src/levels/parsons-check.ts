import { outputMatches, type RunResult } from '../runners/runner';

export interface ParsonsSpec {
  lines: string[];
  /** Extra code appended when the program is run (e.g. a `main` that exercises the definitions). */
  harness?: string;
}

export type RunFn = (code: string) => Promise<RunResult>;

export const parsonsProgram = (spec: ParsonsSpec, lines: string[]) =>
  lines.join('\n') + (spec.harness ? `\n${spec.harness}` : '') + '\n';

const sameMultiset = (a: string[], b: string[]) =>
  a.length === b.length && [...a].sort().join('\u0000') === [...b].sort().join('\u0000');

// Reference output per program text: compiling Haskell takes seconds, so each puzzle compiles it once.
const refCache = new Map<string, Promise<RunResult>>();

/**
 * Is the player's arrangement correct?
 * - The reference order always is.
 * - Another order of exactly the required lines (no distractors) also counts when the
 *   program runs and prints the same output as the reference, e.g. two independent
 *   assignments in either order. Programs that print nothing can't be compared,
 *   so for them only the reference order counts.
 */
export async function checkParsons(spec: ParsonsSpec, answer: string[], run: RunFn | null): Promise<boolean> {
  if (answer.length === spec.lines.length && answer.every((l, i) => l === spec.lines[i])) return true;
  if (!run || !sameMultiset(answer, spec.lines)) return false;
  try {
    const src = parsonsProgram(spec, spec.lines);
    let refRun = refCache.get(src);
    if (!refRun) {
      refRun = run(src);
      refCache.set(src, refRun);
      refRun.catch(() => refCache.delete(src));
    }
    const ref = await refRun;
    if (!ref.ok || !ref.stdout.trim()) { refCache.delete(src); return false; }
    const mine = await run(parsonsProgram(spec, answer));
    return mine.ok && outputMatches(mine.stdout, ref.stdout);
  } catch {
    return false;
  }
}
