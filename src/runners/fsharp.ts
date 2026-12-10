// F# runs in two steps: the Fable compiler worker turns F# into JavaScript,
// then a throwaway worker runs that JavaScript.
import { RUNTIME_URL, withTimeout, type LoadState, type Runner, type RunResult } from './runner';

// Fable's worker speaks Thoth.Json: a union case is encoded as ["CaseName", ...fields].
type Answer = [string, ...any[]];

interface FableError { StartLine: number; StartColumn: number; Message: string; Severity: string }

class FSharpRunner implements Runner {
  readonly lang = 'fsharp' as const;
  state: LoadState = 'idle';
  private worker?: Worker;
  private loading?: Promise<void>;
  private pending?: (a: Answer) => void;
  private queue: Promise<unknown> = Promise.resolve();

  load(onProgress?: (msg: string) => void): Promise<void> {
    if (this.state === 'ready') return Promise.resolve();
    if (this.loading) return this.loading;
    this.state = 'loading';
    onProgress?.('Downloading the F# compiler (≈15 MB, only once)…');
    const dir = RUNTIME_URL + 'fsharp/';
    const w = new Worker(dir + 'worker.min.js');
    this.worker = w;
    w.onmessage = (e) => {
      if (typeof e.data !== 'string' || !e.data) return;
      const msg = JSON.parse(e.data) as Answer;
      const cb = this.pending;
      this.pending = undefined;
      cb?.(msg);
    };
    this.loading = new Promise<void>((resolve, reject) => {
      w.onerror = (e) => reject(new Error('F# compiler failed to start: ' + e.message));
      this.pending = (a) => {
        if (a[0] !== 'Loaded') { reject(new Error('F# compiler failed to load')); return; }
        // Warm up: the first compile is much slower than the rest (JIT), especially on phones.
        onProgress?.('Warming up the F# compiler…');
        this.request(['CompileCode', 'printfn "ok"', 'JavaScript', []]).then((b) => {
          if (b[0] === 'CompilationFinished') { this.state = 'ready'; resolve(); }
          else reject(new Error('F# compiler warm-up failed: ' + b[0]));
        });
      };
      // CreateChecker(refsDirUrl, extraRefs, refsExtraSuffix, otherFSharpOptions, precompiledInfo)
      w.postMessage(JSON.stringify(['CreateChecker', dir + 'metadata', [], null, [], null]));
    }).catch((e) => {
      this.state = 'failed';
      this.loading = undefined;
      w.terminate();
      throw e;
    });
    return this.loading;
  }

  private request(msg: unknown): Promise<Answer> {
    return new Promise((resolve) => {
      this.pending = resolve;
      this.worker!.postMessage(JSON.stringify(msg));
    });
  }

  async compile(code: string): Promise<{ js?: string; errors: string[] }> {
    await this.load();
    const job = this.queue.then(() => this.request(['CompileCode', code, 'JavaScript', []]));
    this.queue = job.catch(() => {});
    const a = await withTimeout(job, 60000, () => {});
    if (a[0] === 'CompilerCrashed') return { errors: ['Compiler crashed: ' + a[1]] };
    if (a[0] !== 'CompilationFinished') return { errors: ['Unexpected answer from compiler: ' + a[0]] };
    const [, js, , errs] = a as [string, string, string, FableError[]];
    const errors = errs
      .filter((e) => String(e.Severity).toLowerCase() === 'error')
      .map((e) => `(${e.StartLine},${e.StartColumn + 1}) error: ${e.Message}`);
    return { js: errors.length ? undefined : js, errors };
  }

  async run(code: string): Promise<RunResult> {
    const t0 = performance.now();
    let c: { js?: string; errors: string[] };
    try {
      c = await this.compile(code);
    } catch (e: any) {
      return { ok: false, stdout: '', stderr: String(e.message ?? e), ms: performance.now() - t0 };
    }
    if (!c.js) return { ok: false, stdout: '', stderr: c.errors.join('\n'), ms: performance.now() - t0 };

    // Point the library imports at our copy of fable-library-js.
    const lib = RUNTIME_URL + 'fsharp/fable-library-js/';
    const js = c.js.replace(/(from\s+|import\s*\(?\s*)(["'])(?:\.{0,2}\/)*fable-library-js\/([^"']+)\2/g,
      (_m, pre, q, rest) => `${pre}${q}${lib}${rest}${q}`);

    const w = new Worker(new URL('./js-exec.worker.ts', import.meta.url), { type: 'module' });
    const p = new Promise<RunResult>((resolve, reject) => {
      w.onmessage = (e) => { w.terminate(); resolve(e.data); };
      w.onerror = (e) => { w.terminate(); reject(new Error(e.message)); };
    });
    w.postMessage({ js });
    return withTimeout(p, 10000, () => w.terminate())
      .then((r) => ({ ...r, ms: performance.now() - t0 }))
      .catch((e) => ({ ok: false, stdout: '', stderr: String(e.message ?? e), ms: performance.now() - t0 }));
  }
}

export const fsharpRunner = new FSharpRunner();
