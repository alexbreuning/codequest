import { withTimeout, type LoadState, type Runner, type RunOptions, type RunResult } from './runner';

class AplRunner implements Runner {
  readonly lang = 'apl' as const;
  state: LoadState = 'ready'; // bundled with the app: always available offline

  async load(): Promise<void> {}

  run(code: string, opts: RunOptions = {}): Promise<RunResult> {
    const w = new Worker(new URL('./apl.worker.ts', import.meta.url), { type: 'module' });
    const p = new Promise<RunResult>((resolve, reject) => {
      w.onmessage = (e) => { w.terminate(); resolve(e.data); };
      w.onerror = (e) => { w.terminate(); reject(new Error(e.message)); };
    });
    w.postMessage({ code, boxing: !!opts.boxing });
    return withTimeout(p, 5000, () => w.terminate()).catch((e) => ({
      ok: false, stdout: '', stderr: String(e.message ?? e), ms: 5000,
    }));
  }
}

export const aplRunner = new AplRunner();
