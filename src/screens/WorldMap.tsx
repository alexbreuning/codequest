import { useEffect, useState } from 'preact/hooks';
import { CHAPTER_SIZE, chapterOf, type Region } from '../content/schema';
import { problems } from '../problems';
import { solvedCount } from '../state/progress';
import { regions } from '../content';
import { isUnlocked, useProgress } from '../state/progress';
import { runners } from '../runners';
import { sfx } from '../lib/sound';
import { Capacitor } from '@capacitor/core';

const native = Capacitor.isNativePlatform();

interface Props { regionId: Region['id']; onRegion: (id: Region['id']) => void; onPlay: (levelId: string) => void; onPractice: () => void; onSandbox: () => void }

export function WorldMap({ regionId, onRegion, onPlay, onPractice, onSandbox }: Props) {
  const p = useProgress();
  const region = regions.find((r) => r.id === regionId) ?? regions[0];
  const done = region.levels.filter((l) => p.completed[l.id]).length;
  const nextIdx = region.levels.findIndex((l) => !p.completed[l.id]);
  const currentChapter = nextIdx < 0 ? region.chapters.length - 1 : chapterOf(nextIdx);
  const [open, setOpen] = useState<Set<number>>(() => new Set([currentChapter]));
  useEffect(() => setOpen(new Set([currentChapter])), [region.id]);
  // Bring the next level into view (the path is long).
  useEffect(() => {
    const el = document.querySelector('.node.current');
    if (el && currentChapter > 0) el.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }, [region.id]);
  const toggle = (c: number) => setOpen((o) => { const n = new Set(o); if (n.has(c)) n.delete(c); else n.add(c); return n; });

  return (
    <div class={`map region-${region.id}`}>
      <nav class="region-tabs" aria-label="Regions">
        {regions.map((r) => {
          const n = r.levels.filter((l) => p.completed[l.id]).length;
          return (
            <button key={r.id} class={`region-tab region-${r.id} ${r.id === region.id ? 'active' : ''}`} onClick={() => { sfx.click(); onRegion(r.id); }}>
              <span class="region-emoji">{r.emoji}</span>
              <span class="region-name">{r.language}</span>
              <span class="region-count">{n}/{r.levels.length}</span>
            </button>
          );
        })}
        <button class="region-tab practice-tab" onClick={() => { sfx.click(); onPractice(); }}>
          <span class="region-emoji">🧩</span>
          <span class="region-name">Practice</span>
          <span class="region-count">{solvedCount(p)}/{problems.length}</span>
        </button>
        <button class="region-tab sandbox-tab" onClick={() => { sfx.click(); onSandbox(); }}>
          <span class="region-emoji">🧪</span>
          <span class="region-name">Sandbox</span>
          <span class="region-count">free code</span>
        </button>
      </nav>

      <header class="region-header">
        <div>
          <h1>{region.emoji} {region.name}</h1>
          <p class="muted">{region.tagline}</p>
        </div>
        <div class="region-progress">
          <div class="ring" style={{ '--pct': `${(done / region.levels.length) * 100}%` } as any}><span>{done}/{region.levels.length}</span></div>
        </div>
      </header>

      <RuntimeChip key={region.id} regionId={region.id} />

      <div class="chapters">
        {region.chapters.map((ch, c) => {
          const levels = region.levels.slice(c * CHAPTER_SIZE, (c + 1) * CHAPTER_SIZE);
          const first = c * CHAPTER_SIZE;
          const reachable = isUnlocked(p, region.levels, first);
          const n = levels.filter((l) => p.completed[l.id]).length;
          const isOpen = open.has(c);
          return (
            <section key={c} class={`chapter ${reachable ? '' : 'locked'} ${n === levels.length ? 'cleared' : ''}`}>
              <button class="chapter-head" aria-expanded={isOpen} disabled={!reachable} onClick={() => { sfx.click(); toggle(c); }}>
                <span class="chapter-num">{reachable ? (n === levels.length ? '👑' : c + 1) : '🔒'}</span>
                <span class="chapter-text">
                  <strong>Chapter {c + 1} · {ch.title}</strong>
                  <span class="muted">{ch.blurb}</span>
                </span>
                <span class="chapter-count">{n}/{levels.length}</span>
                <span class="chevron" aria-hidden="true">{isOpen ? '▾' : '▸'}</span>
              </button>
              {isOpen && (
                <ol class="path">
                  {levels.map((l, j) => {
                    const i = first + j;
                    const unlocked = isUnlocked(p, region.levels, i);
                    const res = p.completed[l.id];
                    const current = i === nextIdx;
                    const offset = Math.round(Math.sin(i * 1.1) * 32);
                    return (
                      <li key={l.id} class="path-item" style={{ '--offset': `${offset}%` } as any}>
                        {j > 0 && <div class={`path-link ${unlocked ? 'on' : ''}`} aria-hidden="true" />}
                        <button
                          class={`node ${l.boss ? 'boss' : ''} ${res ? 'done' : ''} ${current ? 'current' : ''} ${unlocked ? '' : 'locked'}`}
                          disabled={!unlocked}
                          onClick={() => { sfx.click(); onPlay(l.id); }}
                          aria-label={`Level ${i + 1}: ${l.title}${l.boss ? ' (boss)' : ''}${res ? `, completed with ${res.stars} stars` : unlocked ? '' : ', locked'}`}
                        >
                          <span class="node-icon">{!unlocked ? '🔒' : l.boss ? '👑' : res ? '✓' : i + 1}</span>
                        </button>
                        <div class="node-label">
                          <strong>{l.title}</strong>
                          <span class="muted">{l.blurb}</span>
                          {res && <span class="stars small">{[1, 2, 3].map((k) => <span key={k} class={k <= res.stars ? 'star on' : 'star'}>★</span>)}</span>}
                          {current && <span class="start-here">{done === 0 ? 'Start here' : 'Up next'}</span>}
                        </div>
                      </li>
                    );
                  })}
                </ol>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}

/** Shows whether the region's compiler is downloaded, so code challenges also work offline. */
function RuntimeChip({ regionId }: { regionId: Region['id'] }) {
  const runner = runners[regionId];
  const [state, setState] = useState(runner.state);
  const [msg, setMsg] = useState('');
  // One chip per region (keyed by the parent). If loading started elsewhere, follow it.
  const get = () => {
    setState('loading');
    runner.load(setMsg).then(() => setState('ready')).catch((e) => { setState('failed'); setMsg(String(e?.message ?? e)); });
  };
  useEffect(() => { if (runner.state === 'loading') get(); }, []);
  if (regionId === 'apl') return <div class="runtime-chip ready">⚡ APL interpreter built in: code runs instantly, even offline</div>;
  const name = regionId === 'haskell' ? 'Haskell compiler (MicroHs, ≈2 MB)' : 'F# compiler (Fable, ≈15 MB)';
  return (
    <div class={`runtime-chip ${state}`}>
      {state === 'ready' && <>✅ {name} ready: works offline</>}
      {state === 'idle' && (native
        ? <>📦 {name} loads when you first run code. <button class="link" onClick={get}>Load it now</button></>
        : <>📦 {name} downloads when you first run code. <button class="link" onClick={get}>Get it now</button></>)}
      {state === 'loading' && <><span class="spinner" /> {msg || 'Loading…'}</>}
      {state === 'failed' && <>⚠️ Could not load the compiler. {msg} <button class="link" onClick={get}>Retry</button></>}
    </div>
  );
}
