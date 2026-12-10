import { useMemo, useState } from 'preact/hooks';
import type { Step } from '../content/schema';
import { CodeBlock } from '../components/Editor';
import { CheckBar, Rich, shuffle, type StepProps } from './common';

type QuizStep = Extract<Step, { type: 'quiz' | 'predict' }>;

/** Multiple choice. Also used for "predict the output" with the code shown on top. */
export function Quiz({ step, lang, locked, onAnswer }: StepProps<QuizStep>) {
  const [picked, setPicked] = useState<number | null>(null);
  // Shuffle once per mount so the right answer isn't always in the same place.
  const order = useMemo(() => shuffle(step.options.map((_, i) => i)), [step]);
  const isPredict = step.type === 'predict';
  const monoOptions = isPredict || step.options.every((o) => o.length < 40 && /[^\sA-Za-z,.'’!?-]/.test(o));
  return (
    <div class="step quiz">
      <div class="badge-pill">{isPredict ? '🔮 Predict the output' : '❓ Quiz'}</div>
      <Rich text={step.prompt ?? 'What does this print?'} />
      {step.code && <CodeBlock lang={lang} code={step.code} />}
      <div class="options" role="radiogroup">
        {order.map((i, n) => {
          const state = locked ? (i === step.answer ? 'right' : i === picked ? 'wrong' : 'dim') : i === picked ? 'picked' : '';
          return (
            <button
              key={i}
              role="radio"
              aria-checked={picked === i}
              class={`option ${state} ${monoOptions ? 'mono' : ''}`}
              disabled={locked}
              onClick={() => setPicked(i)}
            >
              <span class="opt-key">{n + 1}</span>
              <span class="opt-text">{step.options[i] === '' ? '(nothing)' : step.options[i]}</span>
            </button>
          );
        })}
      </div>
      {!locked && <CheckBar disabled={picked === null} onCheck={() => onAnswer(picked === step.answer)} />}
    </div>
  );
}
