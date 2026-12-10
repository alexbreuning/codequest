// Practice dojo: stand-alone algorithm problems, solvable in any of the three languages.
import { useEffect, useMemo, useState } from 'preact/hooks';
import { problems, XP_FOR, type Problem } from '../problems';
import { call, literal, parseResults, program, starter, type TestOutcome } from '../problems/harness';
import { recordProblem, solvedCount, solvedKey, useProgress, type ProblemOutcome } from '../state/progress';
import { BADGES } from '../state/badges';
import { runners, type LangId, type RunResult } from '../runners';
import { Editor, CodeBlock } from '../components/Editor';
import { AplKeyboard } from '../components/AplKeyboard';
import { Confetti } from '../components/Confetti';
import { Rich } from '../levels/common';
import { sfx } from '../lib/sound';

export const LANGS: { id: LangId; name: string; mark: string }[] = [
  { id: 'apl', name: 'APL', mark: '⍺' },
  { id: 'haskell', name: 'Haskell', mark: 'λ' },
  { id: 'fsharp', name: 'F#', mark: '|>' },
];
type Diff = Problem['difficulty'];
const DIFF_LABEL: Record<Diff, string> = { easy: 'Easy', medium: 'Medium', hard: 'Hard' };

export const practiceLang = (): LangId => (localStorage.getItem('cq-practice-lang') as LangId) || 'apl';

export function PracticeList({ onOpen, onBack }: { onOpen: (id: string) => void; onBack: () => void }) {
  const p = useProgress();
  const [filter, setFilter] = useState<Diff | 'all' | 'todo'>(() => (sessionStorage.getItem('cq-practice-filter') as any) || 'all');
  useEffect(() => sessionStorage.setItem('cq-practice-filter', filter), [filter]);
  const solvedIn = (id: string, l: LangId) => !!p.solved[solvedKey(id, l)];
  const shown = problems.filter((x) =>
    filter === 'all' ? true : filter === 'todo' ? !LANGS.some((l) => solvedIn(x.id, l.id)) : x.difficulty === filter);

  return (
    <div class="practice">
      <div class="profile-head">
        <button class="icon-btn" onClick={onBack} aria-label="Back to the map">←</button>
        <div>
          <h1>🧩 Practice Dojo</h1>
          <p class="muted">Classic interview-style puzzles, apart from the courses. Solve each one in APL, Haskell or F#: or all three.</p>
        </div>
      </div>
      <div class="dojo-stats">
        <span class="chip">✅ {solvedCount(p)}/{problems.length} solved</span>
        {LANGS.map((l) => (
          <span key={l.id} class={`chip lang-chip region-${l.id}`}>{l.mark} {problems.filter((x) => solvedIn(x.id, l.id)).length}</span>
        ))}
      </div>
      <div class="filters" role="tablist" aria-label="Filter problems">
        {(['all', 'todo', 'easy', 'medium', 'hard'] as const).map((f) => (
          <button key={f} role="tab" aria-selected={filter === f} class={`filter ${filter === f ? 'on' : ''} ${f}`} onClick={() => { sfx.click(); setFilter(f); }}>
            {f === 'all' ? 'All' : f === 'todo' ? 'Unsolved' : DIFF_LABEL[f]}
          </button>
        ))}
      </div>
      <ol class="problem-list">
        {shown.map((x) => {
          const n = problems.indexOf(x) + 1;
          return (
            <li key={x.id}>
              <button class="problem-row" onClick={() => { sfx.click(); onOpen(x.id); }}>
                <span class="problem-num">{n}</span>
                <span class="problem-main">
                  <strong>{x.title}</strong>
                  <span class="problem-tags">
                    <span class={`diff ${x.difficulty}`}>{DIFF_LABEL[x.difficulty]}</span>
                    {x.tags.map((t) => <span key={t} class="tag">{t}</span>)}
                  </span>
                </span>
                <span class="problem-langs" aria-label={`Solved in: ${LANGS.filter((l) => solvedIn(x.id, l.id)).map((l) => l.name).join(', ') || 'none yet'}`}>
                  {LANGS.map((l) => <span key={l.id} class={`lang-dot region-${l.id} ${solvedIn(x.id, l.id) ? 'on' : ''}`} title={l.name}>{l.mark}</span>)}
                </span>
              </button>
            </li>
          );
        })}
        {shown.length === 0 && <li class="muted empty">Nothing here: every problem in this group is solved. 🎉</li>}
      </ol>
    </div>
  );
}

const codeKey = (id: string, lang: LangId) => `cq-code/${id}/${lang}`;

export function ProblemView({ problem, lang, onLang, onBack, onNext }: {
  problem: Problem; lang: LangId; onLang: (l: LangId) => void; onBack: () => void; onNext?: () => void;
}) {
  const p = useProgress();
  const runner = runners[lang];
  const fresh = useMemo(() => starter(lang, problem), [lang, problem]);
  const [code, setCode] = useState(() => localStorage.getItem(codeKey(problem.id, lang)) ?? fresh);
  const [status, setStatus] = useState(runner.state);
  const [loadMsg, setLoadMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [run, setRun] = useState<{ r: RunResult; outcomes: TestOutcome[]; other: string } | null>(null);
  const [fails, setFails] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [won, setWon] = useState<ProblemOutcome | null>(null);
  const solved = !!p.solved[solvedKey(problem.id, lang)];

  // Switching language: load that language's saved code and its runtime.
  useEffect(() => {
    setCode(localStorage.getItem(codeKey(problem.id, lang)) ?? starter(lang, problem));
    setRun(null); setFails(0); setRevealed(false); setWon(null);
    setStatus(runner.state);
    if (runner.state === 'ready') return;
    setStatus('loading');
    runner.load(setLoadMsg)
      .then(() => setStatus('ready'))
      .catch((e) => { setStatus('failed'); setLoadMsg(String(e?.message ?? e)); });
  }, [lang, problem.id]);

  const edit = (c: string) => {
    setCode(c);
    if (c === fresh) localStorage.removeItem(codeKey(problem.id, lang));
    else localStorage.setItem(codeKey(problem.id, lang), c);
  };

  const runTests = async () => {
    if (busy || status !== 'ready') return;
    setBusy(true);
    const r = await runner.run(program(lang, problem, code));
    const { outcomes, other } = parseResults(problem, r.stdout);
    setRun({ r, outcomes, other });
    setBusy(false);
    if (outcomes.every((o) => o.status === 'pass')) {
      const res = recordProblem(problem, lang, revealed);
      if (res.leveledUp) sfx.levelUp(); else sfx.win();
      setWon(res);
    } else {
      sfx.wrong();
      setFails((f) => f + 1);
    }
  };

  const passed = run ? run.outcomes.filter((o) => o.status === 'pass').length : 0;
  const examples = problem.tests.slice(0, 2);
  const newBadges = won ? BADGES.filter((b) => won.newBadges.includes(b.id)) : [];

  return (
    <div class={`problem region-${lang}`}>
      <div class="profile-head">
        <button class="icon-btn" onClick={onBack} aria-label="Back to the problem list">←</button>
        <div>
          <h1>{problem.title}</h1>
          <span class="problem-tags">
            <span class={`diff ${problem.difficulty}`}>{DIFF_LABEL[problem.difficulty]}</span>
            <span class="tag">+{XP_FOR[problem.difficulty]} XP</span>
            {problem.tags.map((t) => <span key={t} class="tag">{t}</span>)}
          </span>
        </div>
      </div>

      <div class="lang-picker" role="tablist" aria-label="Language">
        {LANGS.map((l) => (
          <button key={l.id} role="tab" aria-selected={l.id === lang} class={`lang-tab region-${l.id} ${l.id === lang ? 'on' : ''}`} onClick={() => { sfx.click(); onLang(l.id); }}>
            <span class="lang-mark">{l.mark}</span> {l.name} {p.solved[solvedKey(problem.id, l.id)] && <span aria-label="solved">✓</span>}
          </button>
        ))}
      </div>

      <section class="card problem-text">
        <Rich text={problem.text} />
        <h3>Examples</h3>
        {examples.map((t, i) => (
          <pre key={i} class="example"><code>{call(lang, problem, t.args)}</code>{'\n'}<span class="muted">→ </span>{literal(lang, t.want)}</pre>
        ))}
        {lang === 'apl' && problem.params.length === 2 && <p class="muted small">In APL, <code>⍺</code> is the first argument ({problem.params[0]}) and <code>⍵</code> the second ({problem.params[1]}).</p>}
      </section>

      {status === 'failed' ? (
        <div class="runtime-failed">
          <p>⚠️ The {LANGS.find((l) => l.id === lang)!.name} runtime could not start{navigator.onLine ? '' : ' (you seem to be offline and it is not cached yet)'}.</p>
          <p class="muted">{loadMsg}</p>
          <p>Try another language, or study a reference solution:</p>
          <CodeBlock lang={lang} code={problem[lang].solution} />
        </div>
      ) : (
        <>
          <Editor lang={lang} value={code} onChange={edit} onRun={runTests} minLines={Math.max(6, code.split('\n').length)} />
          {lang === 'apl' && <AplKeyboard />}
          {status === 'loading' && <div class="loading"><span class="spinner" /> {loadMsg || 'Starting…'}</div>}

          {run && (
            <div class={`output ${passed === problem.tests.length ? 'pass' : 'fail'}`}>
              <div class="output-head">
                {passed === problem.tests.length ? '✅ All tests pass!' : `❌ ${passed}/${problem.tests.length} tests pass`}
                <span class="muted"> · {Math.round(run.r.ms)} ms</span>
              </div>
              <ul class="test-results">
                {run.outcomes.map((o, i) => <TestRow key={i} i={i} o={o} lang={lang} problem={problem} />)}
              </ul>
              {run.other && <><div class="muted small">Your program also printed:</div><pre>{run.other}</pre></>}
              {run.r.stderr && <pre class="stderr">{run.r.stderr}</pre>}
            </div>
          )}

          {won && (
            <div class="win-card">
              {won.firstSolve && !revealed && <Confetti colors={['#ffd166', '#06d6a0', '#ef476f', '#118ab2', '#c77dff']} />}
              <strong>{won.xp > 0 ? `🎉 Solved! +${won.xp} XP` : won.firstSolve ? '✅ Solved (no XP after revealing the solution)' : '✅ Solved again'}</strong>
              {won.leveledUp && <div>⬆️ Level up! You are now level <strong>{won.newLevel}</strong>.</div>}
              {newBadges.map((b) => <div key={b.id} class="badge-card earned"><div class="badge-emoji">{b.emoji}</div><div><strong>{b.name}</strong><div class="muted">{b.desc}</div></div></div>)}
              <div class="muted small">Try it in another language for more XP.</div>
            </div>
          )}

          {(fails >= 3 || solved || revealed) && !revealed && (
            <button class="link" onClick={() => setRevealed(true)}>
              {solved ? 'Compare with a reference solution' : 'Show a reference solution (no XP for this language then)'}
            </button>
          )}
          {revealed && (
            <div class="solution">
              <CodeBlock lang={lang} code={problem[lang].solution} />
              <button class="btn" onClick={() => edit(problem[lang].solution)}>Use this code</button>
            </div>
          )}

          <div class="check-bar">
            <button class="btn" onClick={() => { if (code === fresh || confirm('Throw away your code and start over?')) edit(fresh); }} disabled={busy}>Reset</button>
            {won && onNext && <button class="btn" onClick={onNext}>Next problem →</button>}
            <button class="btn primary big" onClick={runTests} disabled={busy || status !== 'ready'}>
              {busy ? <span class="spinner" /> : '▶'} Run tests
            </button>
          </div>
        </>
      )}
    </div>
  );
}

function TestRow({ i, o, lang, problem }: { i: number; o: TestOutcome; lang: LangId; problem: Problem }) {
  const t = problem.tests[i];
  const icon = o.status === 'pass' ? '✅' : o.status === 'not-run' ? '⏸️' : '❌';
  return (
    <li class={`test ${o.status}`}>
      <span>{icon} {i < 2 ? `Example ${i + 1}` : `Hidden test ${i - 1}`}</span>
      {(o.status === 'fail' || o.status === 'error') && (
        <div class="test-detail">
          <code>{call(lang, problem, t.args)}</code>
          <div><span class="muted">expected</span> <code>{literal(lang, t.want)}</code></div>
          {o.status === 'fail' && <div><span class="muted">got</span> <code>{o.got}</code></div>}
          {o.status === 'error' && <div><span class="muted">error</span> <code>{o.message}</code></div>}
        </div>
      )}
      {o.status === 'not-run' && <span class="muted small"> did not run (compile error or crash?)</span>}
    </li>
  );
}
