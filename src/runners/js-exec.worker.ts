// Executes JavaScript produced by the Fable F# compiler, capturing console output.
/// <reference lib="webworker" />

self.onmessage = async (ev: MessageEvent<{ js: string }>) => {
  const out: string[] = [];
  const err: string[] = [];
  const fmt = (args: unknown[]) => args.map((a) => (typeof a === 'string' ? a : JSON.stringify(a))).join(' ');
  console.log = (...a: unknown[]) => { out.push(fmt(a)); };
  console.info = console.log;
  console.warn = (...a: unknown[]) => { err.push(fmt(a)); };
  console.error = console.warn;
  const t0 = performance.now();
  const url = URL.createObjectURL(new Blob([ev.data.js], { type: 'text/javascript' }));
  try {
    await import(/* @vite-ignore */ url);
    postMessage({ ok: err.length === 0, stdout: out.join('\n'), stderr: err.join('\n'), ms: performance.now() - t0 });
  } catch (e: any) {
    postMessage({ ok: false, stdout: out.join('\n'), stderr: 'Runtime error: ' + (e?.message ?? String(e)), ms: performance.now() - t0 });
  } finally {
    URL.revokeObjectURL(url);
  }
};
