/// <reference lib="webworker" />
import { runApl } from './apl/apl';

self.onmessage = (ev: MessageEvent<{ code: string }>) => {
  const t0 = performance.now();
  const r = runApl(ev.data.code);
  postMessage({ ...r, ms: performance.now() - t0 });
};
