/// <reference lib="webworker" />
import { runApl } from './apl/apl';

self.onmessage = (ev: MessageEvent<{ code: string; boxing?: boolean }>) => {
  const t0 = performance.now();
  const r = runApl(ev.data.code, { boxing: ev.data.boxing });
  postMessage({ ...r, ms: performance.now() - t0 });
};
