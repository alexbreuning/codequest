// One interface for every language runtime. Each runtime lives in a Web Worker,
// so compiling never blocks the UI, and a runaway program can be killed.

export type LangId = 'apl' | 'haskell' | 'fsharp';

export interface RunResult {
  ok: boolean;
  stdout: string;
  stderr: string;
  ms: number;
}

/** Options a runtime may support. Others ignore them. */
export interface RunOptions {
  /** APL: boxed display of results, like Dyalog's `]box on`. */
  boxing?: boolean;
}

export type LoadState = 'idle' | 'loading' | 'ready' | 'failed';

export interface Runner {
  readonly lang: LangId;
  state: LoadState;
  /** Download / warm up the runtime. Safe to call many times. */
  load(onProgress?: (msg: string) => void): Promise<void>;
  run(code: string, opts?: RunOptions): Promise<RunResult>;
}

// (guarded so the pure helpers below can be unit-tested in Node)
export const BASE = typeof location === 'undefined' ? '/' : new URL(import.meta.env.BASE_URL, location.href).href;
export const RUNTIME_URL = BASE + 'runtimes/';

/** Run `fn` with a deadline, terminating the worker if it overruns. */
export function withTimeout<T>(p: Promise<T>, ms: number, onTimeout: () => void): Promise<T> {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => {
      onTimeout();
      reject(new Error(`Timed out after ${ms / 1000}s. Is there an infinite loop?`));
    }, ms);
    p.then((v) => { clearTimeout(t); resolve(v); }, (e) => { clearTimeout(t); reject(e); });
  });
}

/** Compare program output with the expected output, forgiving trailing whitespace. */
export function outputMatches(actual: string, expected: string, collapseSpaces = false): boolean {
  const norm = (s: string) =>
    s.replace(/\r/g, '')
      .split('\n')
      .map((l) => (collapseSpaces ? l.trim().replace(/\s+/g, ' ') : l.replace(/\s+$/, '')))
      .join('\n')
      .trim();
  return norm(actual) === norm(expected);
}
