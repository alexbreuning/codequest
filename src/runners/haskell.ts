import { RUNTIME_URL, withTimeout, type LoadState, type Runner, type RunResult } from './runner';

class HaskellRunner implements Runner {
  readonly lang = 'haskell' as const;
  state: LoadState = 'idle';
  private loading?: Promise<void>;
  private runTimeout = 30000;

  load(onProgress?: (msg: string) => void): Promise<void> {
    if (this.state === 'ready') return Promise.resolve();
    if (this.loading) return this.loading;
    this.state = 'loading';
    onProgress?.('Downloading the Haskell compiler (≈2 MB)…');
    // Warm the cache, then check with a tiny program that the compiler really works.
    this.loading = Promise.all(
      ['mhs-embed.js', 'mhs-embed.wasm'].map((f) =>
        fetch(RUNTIME_URL + 'haskell/' + f).then((r) => { if (!r.ok) throw new Error(f + ': ' + r.status); return r.arrayBuffer(); })),
    )
      .then(() => {
        onProgress?.('Starting the Haskell compiler…');
        const slow = setTimeout(() => onProgress?.('Still starting… on slower phones this takes up to a minute.'), 8000);
        return this.exec('main = putStrLn "ok"', 240000).finally(() => clearTimeout(slow));
      })
      .then((r) => {
        if (!r.stdout.includes('ok')) throw new Error(r.stderr || 'Haskell self-test failed');
        // Every run starts a fresh compiler, so a run takes about as long as this self-test.
        // Scale the "infinite loop?" timeout to the device: 30 s on a PC, longer on slow phones.
        this.runTimeout = Math.min(300000, Math.max(30000, 4 * r.ms));
        this.state = 'ready';
      })
      .catch((e) => { this.state = 'failed'; this.loading = undefined; throw e; });
    return this.loading;
  }

  async run(code: string): Promise<RunResult> {
    await this.load();
    return this.exec(code, this.runTimeout);
  }

  private exec(code: string, timeoutMs: number): Promise<RunResult> {
    const w = new Worker(new URL('./haskell.worker.ts', import.meta.url), { type: 'module' });
    const p = new Promise<RunResult>((resolve, reject) => {
      w.onmessage = (e) => { w.terminate(); resolve(e.data); };
      w.onerror = (e) => { w.terminate(); reject(new Error(e.message)); };
    });
    w.postMessage({ code, runtimeUrl: RUNTIME_URL });
    return withTimeout(p, timeoutMs, () => w.terminate()).catch((e) => ({
      ok: false, stdout: '', stderr: String(e.message ?? e), ms: timeoutMs,
    }));
  }
}

export const haskellRunner = new HaskellRunner();
