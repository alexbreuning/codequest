import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import type { Level, Region, Step } from '../content/schema';
import { Learn } from '../levels/Learn';
import { Quiz } from '../levels/Quiz';
import { Fill } from '../levels/Fill';
import { Parsons } from '../levels/Parsons';
import { CodeChallenge } from '../levels/CodeChallenge';
import { Rich } from '../levels/common';
import { Confetti } from '../components/Confetti';
import { recordLevel, type CommitResult } from '../state/progress';
import { BADGES } from '../state/badges';
import { XP, starsFor } from '../state/rules';
import { sfx } from '../lib/sound';

const HEARTS = 3;

interface Props { region: Region; level: Level; onExit: () => void; onNext?: () => void }

type Phase =
  | { k: 'play' }
  | { k: 'feedback'; correct: boolean }
  | { k: 'done'; xp: number; stars: 1 | 2 | 3; accuracy: number; result: CommitResult }
  | { k: 'failed' };

export function LevelPlayer({ region, level, onExit, onNext }: Props) {
  const [run, setRun] = useState(0); // bump to restart
  return <Play key={run} region={region} level={level} onExit={onExit} onNext={onNext} onRetry={() => setRun((r) => r + 1)} />;
}

function Play({ region, level, onExit, onNext, onRetry }: Props & { onRetry: () => void }) {
  const steps = level.steps;
  const [queue, setQueue] = useState<number[]>(() => steps.map((_, i) => i));
  // Dev only: ?step=N jumps straight to step N (handy when writing lessons)
  const [pos, setPos] = useState(() => {
    if (!import.meta.env.DEV) return 0;
    const n = Number(new URLSearchParams(location.search).get('step'));
    return n > 0 && n <= steps.length ? n - 1 : 0;
  });
  const [phase, setPhase] = useState<Phase>({ k: 'play' });
  const [hearts, setHearts] = useState(HEARTS);
  // Index into the queue of an earlier step being looked at again (null: the current step)
  const [view, setView] = useState<number | null>(null);
  const stats = useRef({ xp: 0, wrong: new Set<number>(), firstTry: 0, answered: 0, codePasses: 0 });
  const answerable = useMemo(() => steps.filter((s) => s.type !== 'learn').length, [steps]);
  const idx = queue[pos];
  const step: Step | undefined = steps[idx];
  const lang = region.id;

  const loseHeart = () => {
    if (!level.boss) return;
    sfx.heart();
    setHearts((h) => {
      if (h - 1 <= 0) { sfx.fail(); setPhase({ k: 'failed' }); }
      return h - 1;
    });
  };

  const finish = () => {
    const s = stats.current;
    const perfect = s.wrong.size === 0;
    const stars = starsFor(s.wrong.size, answerable);
    const xp = s.xp + (perfect ? XP.perfectBonus : 0) + (level.boss ? XP.bossBonus : 0);
    const result = recordLevel({
      levelId: level.id, regionId: region.id, boss: !!level.boss, xpEarned: xp, stars, perfect,
      answered: s.answered, correctFirstTry: s.firstTry, codePasses: s.codePasses,
    });
    if (result.leveledUp) sfx.levelUp(); else sfx.win();
    setPhase({ k: 'done', xp, stars, accuracy: answerable ? s.firstTry / answerable : 1, result });
  };

  const advance = (requeue: boolean) => {
    const nextQueue = requeue ? [...queue, idx] : queue;
    if (requeue) setQueue(nextQueue);
    if (pos + 1 >= nextQueue.length) finish();
    else { setPos(pos + 1); setPhase({ k: 'play' }); setView(null); scrollTo(0, 0); }
  };

  const onAnswer = (correct: boolean) => {
    const s = stats.current;
    if (!step) return;
    if (step.type === 'learn') { s.xp += XP.learn; advance(false); return; }
    const first = !s.wrong.has(idx);
    if (correct) {
      s.answered++;
      if (first) s.firstTry++;
      if (step.type === 'code') { s.codePasses++; s.xp += first ? XP.codeFirstTry : XP.codeRetry; }
      else s.xp += first ? XP.firstTry : XP.retry;
      sfx.correct();
    } else {
      s.wrong.add(idx);
      sfx.wrong();
      loseHeart();
    }
    setPhase((p) => (p.k === 'failed' ? p : { k: 'feedback', correct }));
  };

  const onCodeFail = () => {
    const s = stats.current;
    if (!s.wrong.has(idx)) { s.wrong.add(idx); loseHeart(); }
    sfx.wrong();
  };

  useEffect(() => {
    if (phase.k !== 'feedback' || view !== null) return;
    const h = (e: KeyboardEvent) => { if (e.key === 'Enter') { e.preventDefault(); advance(!phase.correct); } };
    const t = setTimeout(() => addEventListener('keydown', h), 50);
    return () => { clearTimeout(t); removeEventListener('keydown', h); };
  }, [phase, pos, queue, view]);

  if (phase.k === 'done') return <Summary region={region} level={level} phase={phase} onExit={onExit} onNext={onNext} onRetry={onRetry} />;
  if (phase.k === 'failed') {
    return (
      <div class="end-screen failed">
        <div class="end-emoji">💔</div>
        <h1>Out of hearts</h1>
        <p>The {level.title} boss wins this round. Every mistake is a lesson: give it another go!</p>
        <div class="end-actions">
          <button class="btn" onClick={onExit}>Back to map</button>
          <button class="btn primary big" onClick={onRetry}>Try again</button>
        </div>
      </div>
    );
  }
  if (!step) return null;

  const explain = 'explain' in step ? step.explain : undefined;
  const shown = view ?? pos;
  const reviewing = view !== null;
  const look = (i: number) => { setView(i >= pos ? null : Math.max(0, i)); scrollTo(0, 0); };

  return (
    <div class="player">
      <div class="player-top">
        <button class="icon-btn" aria-label="Quit lesson" onClick={() => { if (confirm('Quit this lesson? Your progress in it will be lost.')) onExit(); }}>✕</button>
        <button class="icon-btn back-step" aria-label="Look at the previous step" title="Look at the previous step" disabled={shown === 0} onClick={() => look(shown - 1)}>‹</button>
        <div class="progress" role="progressbar" aria-valuemin={0} aria-valuemax={queue.length} aria-valuenow={pos}>
          <div class="progress-fill" style={{ width: `${(pos / queue.length) * 100}%` }} />
        </div>
        {level.boss
          ? <div class="hearts" aria-label={`${hearts} hearts left`}>{Array.from({ length: HEARTS }, (_, i) => <span key={i} class={i < hearts ? 'heart' : 'heart lost'}>♥</span>)}</div>
          : <div class="step-count">{shown + 1}/{queue.length}</div>}
      </div>

      {/* Earlier steps stay mounted (hidden and locked), so looking back shows them as they were answered. */}
      {queue.slice(0, pos + 1).map((si, p) => (
        <div class="player-body" key={`${p}-${si}`} hidden={p !== shown}>
          <StepView step={steps[si]} lang={lang} locked={p < pos || phase.k === 'feedback'} onAnswer={onAnswer} onCodeFail={onCodeFail} />
        </div>
      ))}

      {reviewing && (
        <div class="review-bar" role="navigation" aria-label="Look back at earlier steps">
          <div class="review-inner">
            <span class="muted">Looking back · step {shown + 1}</span>
            <div class="review-actions">
              <button class="btn" disabled={shown === 0} onClick={() => look(shown - 1)}>‹ Prev</button>
              <button class="btn" onClick={() => look(shown + 1)}>Next ›</button>
              <button class="btn primary" onClick={() => look(pos)}>Back to step {pos + 1}</button>
            </div>
          </div>
        </div>
      )}

      {phase.k === 'feedback' && !reviewing && (
        <div class={`feedback ${phase.correct ? 'good' : 'bad'}`} role="status">
          <div class="feedback-inner">
            <div class="feedback-title">{phase.correct ? pick(['Nice!', 'Correct!', 'Brilliant!', 'Spot on!']) : 'Not quite'}</div>
            {explain && <Rich text={explain} />}
            {!phase.correct && step.type !== 'code' && <p class="muted">This one will come back later in the lesson.</p>}
            <button class="btn big" autoFocus onClick={() => advance(!phase.correct)}>Continue</button>
          </div>
        </div>
      )}
    </div>
  );
}

function StepView({ step, lang, locked, onAnswer, onCodeFail }: {
  step: Step; lang: Region['id']; locked: boolean; onAnswer: (correct: boolean) => void; onCodeFail: () => void;
}) {
  const common = { lang, locked, onAnswer };
  switch (step.type) {
    case 'learn': return <Learn step={step} {...common} />;
    case 'quiz': case 'predict': return <Quiz step={step} {...common} />;
    case 'fill': return <Fill step={step} {...common} />;
    case 'parsons': return <Parsons step={step} {...common} />;
    case 'code': return <CodeChallenge step={step} {...common} onFail={onCodeFail} />;
  }
}

const pick = <T,>(xs: T[]) => xs[Math.floor(Math.random() * xs.length)];

function Summary({ region, level, phase, onExit, onNext, onRetry }: {
  region: Region; level: Level; phase: Extract<Phase, { k: 'done' }>;
  onExit: () => void; onNext?: () => void; onRetry: () => void;
}) {
  const r = phase.result;
  const badges = BADGES.filter((b) => r.newBadges.includes(b.id));
  return (
    <div class="end-screen">
      <Confetti colors={['#ffd166', '#06d6a0', '#ef476f', '#118ab2', '#c77dff']} />
      <div class="end-emoji">{level.boss ? '🏆' : '🎉'}</div>
      <h1>{level.boss ? 'Boss defeated!' : 'Lesson complete!'}</h1>
      <p class="muted">{region.name} · {level.title}</p>
      <div class="stars big" aria-label={`${phase.stars} of 3 stars`}>
        {[1, 2, 3].map((n) => <span key={n} class={n <= phase.stars ? 'star on' : 'star'}>★</span>)}
      </div>
      <div class="stat-row">
        <div class="stat"><div class="stat-num">+{phase.xp}</div><div class="stat-label">XP</div></div>
        <div class="stat"><div class="stat-num">{Math.round(phase.accuracy * 100)}%</div><div class="stat-label">first-try</div></div>
        <div class="stat"><div class="stat-num">🔥 {r.streak}</div><div class="stat-label">day streak</div></div>
      </div>
      {r.leveledUp && <div class="callout">⬆️ Level up! You are now level <strong>{r.newLevel}</strong>.</div>}
      {r.usedFreeze && <div class="callout">🧊 A streak freeze saved your streak.</div>}
      {r.earnedFreeze && <div class="callout">🧊 You earned a streak freeze for a full week!</div>}
      {badges.length > 0 && (
        <div class="new-badges">
          <h3>New badge{badges.length > 1 ? 's' : ''}!</h3>
          {badges.map((b) => (
            <div class="badge-card earned" key={b.id}><div class="badge-emoji">{b.emoji}</div><div><strong>{b.name}</strong><div class="muted">{b.desc}</div></div></div>
          ))}
        </div>
      )}
      <div class="end-actions">
        <button class="btn" onClick={onRetry}>Replay</button>
        {onNext ? <button class="btn primary big" onClick={onNext}>Next lesson →</button>
          : <button class="btn primary big" onClick={onExit}>Back to map</button>}
      </div>
    </div>
  );
}
