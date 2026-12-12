import { useEffect, useRef, useState } from 'preact/hooks';
import { runners, type LangId, type RunResult } from '../runners';
import { Editor } from '../components/Editor';
import { AplKeyboard } from '../components/AplKeyboard';
import { SANDBOX_EXAMPLES } from '../content/sandbox-examples';
import { LANGS } from './Practice';
import { sfx } from '../lib/sound';

const codeKey = (lang: LangId) => `cq-sandbox/${lang}`;
export const sandboxLang = (): LangId => (localStorage.getItem('cq-sandbox-lang') as LangId) || 'apl';
const BOXING_KEY = 'cq-apl-boxing';

/** A free playground: write any program in any of the three languages and run it. Nothing is graded. */
export function Sandbox({ lang, onLang, onBack }: { lang: LangId; onLang: (l: LangId) => void; onBack: () => void }) {
  const runner = runners[lang];
  const examples = SANDBOX_EXAMPLES[lang];
  const [code, setCode] = useState(() => localStorage.getItem(codeKey(lang)) ?? examples[0].code);
  const [status, setStatus] = useState(runner.state);
  const [loadMsg, setLoadMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<RunResult | null>(null);
  // APL: boxed display (like Dyalog's ]box on), on unless switched off
  const [boxing, setBoxingState] = useState(() => localStorage.getItem(BOXING_KEY) !== '0');
  const outRef = useRef<HTMLDivElement>(null);
  // Show the output after a run (on a phone it is often below the screen)
  useEffect(() => { if (result) outRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, [result]);

  useEffect(() => {
    setCode(localStorage.getItem(codeKey(lang)) ?? SANDBOX_EXAMPLES[lang][0].code);
    setResult(null);
    setStatus(runner.state);
    if (runner.state === 'ready') return;
    setStatus('loading');
    runner.load(setLoadMsg)
      .then(() => setStatus('ready'))
      .catch((e) => { setStatus('failed'); setLoadMsg(String(e?.message ?? e)); });
  }, [lang]);

  const edit = (c: string) => {
    setCode(c);
    localStorage.setItem(codeKey(lang), c);
  };

  const run = async (box = boxing) => {
    if (busy || status !== 'ready') return;
    setBusy(true);
    const r = await runner.run(code, { boxing: box });
    setResult(r);
    setBusy(false);
    if (!r.ok) sfx.wrong();
  };

  const setBoxing = (on: boolean) => {
    setBoxingState(on);
    localStorage.setItem(BOXING_KEY, on ? '1' : '0');
    if (result) run(on); // show the same program the other way
  };

  const loadExample = (i: number) => {
    const ex = examples[i];
    if (!ex || code === ex.code) return;
    if (code.trim() && !examples.some((e) => e.code === code) && !confirm(`Replace your code with the "${ex.title}" example?`)) return;
    edit(ex.code);
    setResult(null);
  };

  const name = LANGS.find((l) => l.id === lang)!.name;
  return (
    <div class={`sandbox region-${lang}`}>
      <div class="profile-head">
        <button class="icon-btn" onClick={onBack} aria-label="Back">←</button>
        <div>
          <h1>🧪 Sandbox</h1>
          <p class="muted small">Write any program and run it. Nothing is graded, and your code stays on this device.</p>
        </div>
      </div>

      <div class="lang-picker" role="tablist" aria-label="Language">
        {LANGS.map((l) => (
          <button key={l.id} role="tab" aria-selected={l.id === lang} class={`lang-tab region-${l.id} ${l.id === lang ? 'on' : ''}`} onClick={() => { sfx.click(); onLang(l.id); }}>
            <span class="lang-mark">{l.mark}</span> {l.name}
          </button>
        ))}
      </div>

      <div class="sandbox-examples">
        <span class="muted small">Examples:</span>
        {examples.map((ex, i) => (
          <button key={ex.title} class={`filter ${code === ex.code ? 'on' : ''}`} onClick={() => loadExample(i)}>{ex.title}</button>
        ))}
      </div>

      <Editor lang={lang} value={code} onChange={edit} onRun={() => run()} minLines={Math.max(12, code.split('\n').length + 1)} />
      {lang === 'apl' && <AplKeyboard />}
      {lang === 'apl' && (
        <label class="toggle box-toggle">
          <input type="checkbox" checked={boxing} onChange={(e) => setBoxing(e.currentTarget.checked)} />
          <span>Boxed display <span class="muted small">shows types, nesting and axes, like Dyalog's <code>]box on</code></span></span>
        </label>
      )}
      <p class="muted small">
        {lang === 'apl' && 'Each line that is not an assignment prints its result. '}
        {lang === 'apl' && <>You can also write <code>]box on</code> or <code>]box off</code> in your code. </>}
        {lang === 'haskell' && 'Your program needs a main :: IO (). Use print or putStrLn to see results. '}
        {lang === 'fsharp' && 'Use printfn to see results. '}
        {matchMedia('(pointer: fine)').matches && 'Press Ctrl+Enter to run.'}
      </p>

      {status === 'loading' && <div class="loading"><span class="spinner" /> {loadMsg || `Starting ${name}…`}</div>}
      {status === 'failed' && (
        <div class="runtime-failed">
          <p>⚠️ The {name} runtime could not start{navigator.onLine ? '' : ' (you seem to be offline and it is not cached yet)'}.</p>
          <p class="muted">{loadMsg}</p>
        </div>
      )}

      {result && (
        <div ref={outRef} class={`output sandbox-output ${result.ok ? '' : 'fail'}`} aria-live="polite">
          <div class="output-head">{result.ok ? 'Output' : '❌ Error'} <span class="muted">· {Math.round(result.ms)} ms</span></div>
          {result.stdout ? <pre>{result.stdout}</pre> : !result.stderr && <p class="muted small">(the program printed nothing)</p>}
          {result.stderr && <pre class="stderr">{result.stderr}</pre>}
          {lang === 'apl' && (boxing || result.stdout.includes('┌')) && <BoxLegend />}
        </div>
      )}

      <div class="check-bar">
        <button class="btn" disabled={busy || !result} onClick={() => setResult(null)}>Clear output</button>
        <button class="btn primary big" onClick={() => run()} disabled={busy || status !== 'ready'}>
          {busy ? <span class="spinner" /> : '▶'} Run
        </button>
      </div>
    </div>
  );
}

/** What the marks on the boxes mean. */
function BoxLegend() {
  return (
    <details class="box-legend">
      <summary>What do the marks mean?</summary>
      <ul>
        <li><code>→</code> on top: a vector axis (the array has a last axis); <code>↓</code> on the left: a leading axis, so a matrix has both</li>
        <li><code>⊖</code> / <code>⌽</code>: that axis is empty; the box then shows the array's prototype</li>
        <li><code>~</code> on the bottom edge: numbers · no mark: characters · <code>+</code>: numbers and characters mixed</li>
        <li><code>∊</code> on the bottom edge: nested, the items are themselves arrays (boxes inside)</li>
        <li>A box without arrows is an <strong>enclosed scalar</strong>, like <code>⊂1 2 3</code></li>
        <li><code>-</code> under a single character marks a character scalar, so <code>'1'</code> and <code>1</code> look different</li>
        <li>A plain number with no box is a simple numeric scalar</li>
      </ul>
    </details>
  );
}
