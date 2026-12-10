import type { Step } from '../content/schema';
import { CodeBlock } from '../components/Editor';
import { Rich, type StepProps } from './common';

export function Learn({ step, lang, locked, onAnswer }: StepProps<Extract<Step, { type: 'learn' }>>) {
  return (
    <div class="step learn">
      <div class="badge-pill">📖 New idea</div>
      {step.title && <h2>{step.title}</h2>}
      <Rich text={step.text} />
      {step.code && <CodeBlock lang={lang} code={step.code} />}
      {!locked && (
        <div class="check-bar">
          <button class="btn primary big" onClick={() => onAnswer(true)} autoFocus>Got it</button>
        </div>
      )}
    </div>
  );
}
