// Runs one Haskell program with MicroHs (compiled to WebAssembly by Emscripten).
// A fresh worker is used per run, because the Emscripten program exits after `main`.

/// <reference lib="webworker" />

interface Req { code: string; runtimeUrl: string }

self.onmessage = async (ev: MessageEvent<Req>) => {
  const { code, runtimeUrl } = ev.data;
  const dir = runtimeUrl + 'haskell/';
  const dec = new TextDecoder();
  const outBytes: number[] = [];
  const errBytes: number[] = [];
  const t0 = performance.now();
  let finished = false;

  const finish = (exitCode: number) => {
    if (finished) return;
    finished = true;
    // MicroHs warns about a config file the embedded build doesn't need.
    const stdout = dec.decode(new Uint8Array(outBytes)).replace(/^Warning: cannot find config file:.*\n/m, '');
    const stderr = dec.decode(new Uint8Array(errBytes));
    postMessage({ ok: exitCode === 0 && !stderr.trim(), stdout, stderr, ms: performance.now() - t0 });
  };

  const g = globalThis as any;
  g.Module = {
    arguments: ['-r', 'Main'],
    locateFile: (p: string) => dir + p,
    preRun: [() => {
      const FS = g.Module.FS;
      FS.init(() => null, (c: number | null) => { if (c !== null) outBytes.push(c); }, (c: number | null) => { if (c !== null) errBytes.push(c); });
      FS.mkdirTree('/home/learner');
      FS.chdir('/home/learner');
      FS.writeFile('Main.hs', code);
    }],
    print: (s: string) => { for (const b of new TextEncoder().encode(s + '\n')) outBytes.push(b); },
    printErr: (s: string) => { for (const b of new TextEncoder().encode(s + '\n')) errBytes.push(b); },
    onExit: (c: number) => finish(c),
    onAbort: (what: unknown) => { errBytes.push(...new TextEncoder().encode('\n' + String(what))); finish(1); },
    // MicroHs is built with Asyncify: the C `main` unwinds at its first async call and the
    // program keeps running from the event loop. Emscripten never calls onExit afterwards,
    // so we poll Asyncify's state to see when the program has really finished.
    onRuntimeInitialized: () => {
      let seenAsync = false;
      const iv = setInterval(() => {
        const A = g.Asyncify;
        if (!A) return;
        if (A.currData) { seenAsync = true; return; }
        if (seenAsync && A.exportCallStack.length === 0) { clearInterval(iv); finish(0); }
      }, 20);
    },
  };
  try {
    const src = await (await fetch(dir + 'mhs-embed.js')).text();
    // Indirect eval runs the Emscripten loader in global scope, like importScripts would.
    (0, eval)(src);
  } catch (e) {
    errBytes.push(...new TextEncoder().encode(String(e)));
    finish(1);
  }
};
