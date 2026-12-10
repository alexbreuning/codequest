import { useEffect, useState } from 'preact/hooks';
import type { Step } from '../content/schema';
import { Editor, CodeBlock } from '../components/Editor';
import { AplKeyboard } from '../components/AplKeyboard';
import { runners, outputMatches, type RunResult } from '../runners';
import { Rich, type StepProps } from './common';

type CodeStep = Extract<Step, { type: 'code' }>;

interface Props extends StepProps<CodeStep> {
  /** Called after every failed check (the step stays open so the player can fix the code). */
  onFail: () => void;
}

export function CodeChallenge({ step, lang, locked, onAnswer, onFail }: Props) {
  const runner = runners[lang];
  const [code, setCode] = useState(step.starter);
  const [status, setStatus] = useState(runner.state);
  const [loadMsg, setLoadMsg] = useState('');
  const [busy, setBusy] = useState<'run' | 'check' | null>(null);
  const [result, setResult] = useState<(RunResult & { verdict?: 'pass' | 'fail' }) | null>(null);
  const [fails, setFails] = useState(0);
  const [showSolution, setShowSolution] = useState(false);

  useEffect(() => {
    if (runner.state === 'ready') return;
    setStatus('loading');
    runner.load(setLoadMsg)
      .then(() => setStatus('ready'))
      .catch((e) => { setStatus('failed'); setLoadMsg(String(e?.message ?? e)); });
  }, [lang]);

  const program = () => (step.harness ? `${code.replace(/\s+$/, '')}\n${step.harness}\n` : code);

  const run = async (check: boolean) => {
    if (busy || status !== 'ready') return;
    setBusy(check ? 'check' : 'run');
    const r = await runner.run(program());
    let verdict: 'pass' | 'fail' | undefined;
    if (check) {
      verdict = r.ok && outputMatches(r.stdout, step.expected, lang === 'apl') ? 'pass' : 'fail';
      if (verdict === 'pass') onAnswer(true);
      else { setFails((f) => f + 1); onFail(); }
    }
    setResult({ ...r, verdict });
    setBusy(null);
  };

  return (
    <div class="step code">
      <div class="badge-pill">⌨️ Code challenge</div>
      <Rich text={step.prompt} />

      {status === 'failed' ? (
        <div class="runtime-failed">
          <p>⚠️ The {lang === 'haskell' ? 'Haskell' : lang === 'fsharp' ? 'F#' : 'APL'} runtime could not start
            {navigator.onLine ? '' : ' (you seem to be offline and it is not cached yet)'}.</p>
          <p class="muted">{loadMsg}</p>
          <p>Study the solution instead, then continue:</p>
          <CodeBlock lang={lang} code={step.solution} />
          {step.explain && <Rich text={step.explain} />}
          {!locked && <div class="check-bar"><button class="btn primary big" onClick={() => onAnswer(true)}>I studied it</button></div>}
        </div>
      ) : (
        <>
          <Editor lang={lang} value={code} onChange={setCode} onRun={() => run(true)} minLines={Math.max(3, step.starter.split('\n').length)} />
          {lang === 'apl' && !locked && <AplKeyboard />}
          {step.harness && (
            <details class="harness">
              <summary>Code that runs after yours</summary>
              <CodeBlock lang={lang} code={step.harness.trim()} />
            </details>
          )}
          <div class="expected"><span class="muted">Expected output</span><pre>{step.expected}</pre></div>

          {status === 'loading' && <div class="loading"><span class="spinner" /> {loadMsg || 'Starting…'}</div>}

          {result && (
            <div class={`output ${result.verdict ?? ''}`}>
              <div class="output-head">
                {result.verdict === 'pass' ? '✅ Output matches!' : result.verdict === 'fail' ? '❌ Not quite yet' : '▶ Output'}
                <span class="muted"> · {Math.round(result.ms)} ms</span>
              </div>
              {result.stdout && <pre>{result.stdout}</pre>}
              {result.stderr && <pre class="stderr">{result.stderr}</pre>}
              {!result.stdout && !result.stderr && <pre class="muted">(no output)</pre>}
            </div>
          )}

          {fails >= 1 && step.hint && !locked && <div class="hint">💡 <Rich text={step.hint} /></div>}
          {fails >= 2 && !locked && !showSolution && (
            <button class="link" onClick={() => setShowSolution(true)}>Show a solution</button>
          )}
          {showSolution && !locked && (
            <div class="solution">
              <CodeBlock lang={lang} code={step.solution} />
              <button class="btn" onClick={() => setCode(step.solution)}>Use this code</button>
            </div>
          )}

          {!locked && (
            <div class="check-bar">
              <button class="btn" onClick={() => setCode(step.starter)} disabled={!!busy}>Reset</button>
              <button class="btn" onClick={() => run(false)} disabled={!!busy || status !== 'ready'}>
                {busy === 'run' ? <span class="spinner" /> : '▶'} Run
              </button>
              <button class="btn primary big" onClick={() => run(true)} disabled={!!busy || status !== 'ready'}>
                {busy === 'check' ? <span class="spinner" /> : null} Check
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
