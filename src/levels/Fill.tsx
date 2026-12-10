import { useState } from 'preact/hooks';
import type { Step } from '../content/schema';
import { expandBackticks } from '../lib/apl-keys';
import { setInputTarget } from '../lib/input-target';
import { AplKeyboard } from '../components/AplKeyboard';
import { CheckBar, Rich, type StepProps } from './common';

const norm = (s: string) => s.replace(/\s+/g, '');

export function Fill({ step, lang, locked, onAnswer }: StepProps<Extract<Step, { type: 'fill' }>>) {
  const parts = step.template.split('___');
  const [vals, setVals] = useState<string[]>(() => step.blanks.map(() => ''));
  const ok = (i: number) => step.blanks[i].some((a) => norm(a) === norm(vals[i]));
  return (
    <div class="step fill">
      <div class="badge-pill">✏️ Fill in the blanks</div>
      <Rich text={step.prompt} />
      <pre class="fill-code">
        {parts.map((p, i) => (
          <>
            {p}
            {i < step.blanks.length && (
              <span class="blank-wrap">
                <input
                  class={`blank ${locked ? (ok(i) ? 'right' : 'wrong') : ''}`}
                  value={vals[i]}
                  disabled={locked}
                  size={Math.max(3, ...step.blanks[i].map((a) => [...a].length)) + 1}
                  autocapitalize="off"
                  autocomplete="off"
                  spellcheck={false}
                  aria-label={`Blank ${i + 1}`}
                  onFocus={(e) => setInputTarget(e.currentTarget)}
                  onInput={(e) => {
                    const el = e.currentTarget;
                    const v = lang === 'apl' ? expandBackticks(el.value) : el.value;
                    if (v !== el.value) el.value = v;
                    setVals((old) => old.map((o, j) => (j === i ? v : o)));
                  }}
                  onKeyDown={(e) => { if (e.key === 'Enter' && vals.every((v) => v.trim())) onAnswer(vals.every((_, j) => ok(j))); }}
                />
                {locked && !ok(i) && <span class="blank-answer">{step.blanks[i][0]}</span>}
              </span>
            )}
          </>
        ))}
      </pre>
      {lang === 'apl' && !locked && <AplKeyboard />}
      {!locked && <CheckBar disabled={vals.some((v) => !v.trim())} onCheck={() => onAnswer(vals.every((_, j) => ok(j)))} />}
    </div>
  );
}
