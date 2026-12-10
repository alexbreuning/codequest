import type { ComponentChildren } from 'preact';
import type { LangId } from '../runners/runner';

export interface StepProps<T> {
  step: T;
  lang: LangId;
  /** True once the answer was checked; the step shows the solution state. */
  locked: boolean;
  onAnswer: (correct: boolean) => void;
}

/** Minimal rich text: blank-line paragraphs, `code`, **bold**, and "- " bullet lines. */
export function Rich({ text }: { text: string }) {
  const inline = (s: string) =>
    s.split(/(`[^`]+`|\*\*[^*]+\*\*)/g).map((part, i) => {
      if (part.startsWith('`') && part.endsWith('`') && part.length > 1) return <code key={i}>{part.slice(1, -1)}</code>;
      if (part.startsWith('**') && part.endsWith('**')) return <strong key={i}>{part.slice(2, -2)}</strong>;
      return part;
    });
  return (
    <div class="rich">
      {text.trim().split(/\n\s*\n/).map((para, i) => {
        const lines = para.split('\n');
        if (lines.every((l) => l.trim().startsWith('- '))) {
          return <ul key={i}>{lines.map((l, j) => <li key={j}>{inline(l.trim().slice(2))}</li>)}</ul>;
        }
        return <p key={i}>{lines.map((l, j) => <>{j > 0 && <br />}{inline(l)}</>)}</p>;
      })}
    </div>
  );
}

export function CheckBar({ disabled, onCheck, children }: { disabled?: boolean; onCheck: () => void; children?: ComponentChildren }) {
  return (
    <div class="check-bar">
      {children}
      <button class="btn primary big" disabled={disabled} onClick={onCheck}>Check</button>
    </div>
  );
}

export const shuffle = <T,>(xs: T[], seed = Math.random()): T[] => {
  const a = [...xs];
  let s = Math.floor(seed * 2 ** 31) || 1;
  for (let i = a.length - 1; i > 0; i--) {
    s = (s * 1103515245 + 12345) % 2 ** 31;
    const j = s % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
