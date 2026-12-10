import { useMemo, useRef, useState } from 'preact/hooks';
import type { Step } from '../content/schema';
import { CheckBar, Rich, shuffle, type StepProps } from './common';

/**
 * Parsons puzzle: tap lines to move them into the program, drag to reorder.
 * Works with mouse and touch (pointer events). Keyboard: Alt+↑/↓ moves a line.
 */
export function Parsons({ step, locked, onAnswer }: StepProps<Extract<Step, { type: 'parsons' }>>) {
  const all = useMemo(() => [...step.lines, ...(step.distractors ?? [])], [step]);
  const [pool, setPool] = useState<number[]>(() => {
    let ids = shuffle(all.map((_, i) => i));
    // Never start already solved
    if (!step.distractors?.length && ids.every((id, i) => id === i)) ids = [...ids.slice(1), ids[0]];
    return ids;
  });
  const [answer, setAnswer] = useState<number[]>([]);
  const listRef = useRef<HTMLOListElement>(null);
  const drag = useRef<{ id: number; startY: number; moved: boolean } | null>(null);
  const [dragging, setDragging] = useState<number | null>(null);

  const correct = () => answer.length === step.lines.length && answer.every((id, i) => all[id] === step.lines[i]);
  const toAnswer = (id: number) => { if (locked) return; setPool((p) => p.filter((x) => x !== id)); setAnswer((a) => [...a, id]); };
  const toPool = (id: number) => { if (locked) return; setAnswer((a) => a.filter((x) => x !== id)); setPool((p) => [...p, id]); };
  const move = (id: number, delta: number) => setAnswer((a) => {
    const i = a.indexOf(id), j = i + delta;
    if (j < 0 || j >= a.length) return a;
    const b = [...a]; [b[i], b[j]] = [b[j], b[i]]; return b;
  });

  const onDown = (e: PointerEvent, id: number) => {
    if (locked) return;
    drag.current = { id, startY: e.clientY, moved: false };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onMove = (e: PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    if (!d.moved && Math.abs(e.clientY - d.startY) < 8) return;
    d.moved = true;
    setDragging(d.id);
    const items = [...(listRef.current?.children ?? [])] as HTMLElement[];
    let target = items.length - 1;
    for (let i = 0; i < items.length; i++) {
      const r = items[i].getBoundingClientRect();
      if (e.clientY < r.top + r.height / 2) { target = i; break; }
    }
    setAnswer((a) => {
      const from = a.indexOf(d.id);
      if (from === target || from < 0) return a;
      const b = a.filter((x) => x !== d.id);
      b.splice(target, 0, d.id);
      return b;
    });
  };
  const onUp = (id: number) => {
    const d = drag.current;
    drag.current = null;
    setDragging(null);
    if (d && !d.moved) toPool(id);
  };

  return (
    <div class="step parsons">
      <div class="badge-pill">🧩 Put the lines in order</div>
      <Rich text={step.prompt} />
      <div class="parsons-label">Your program {answer.length > 1 && !locked && <span class="muted">· drag to reorder, tap to remove</span>}</div>
      <ol class={`parsons-answer ${locked ? (correct() ? 'right' : 'wrong') : ''}`} ref={listRef}>
        {answer.length === 0 && <li class="placeholder">Tap the lines below to build the program</li>}
        {answer.map((id) => (
          <li
            key={id}
            class={`pline ${dragging === id ? 'dragging' : ''}`}
            tabIndex={0}
            onPointerDown={(e) => onDown(e as unknown as PointerEvent, id)}
            onPointerMove={(e) => onMove(e as unknown as PointerEvent)}
            onPointerUp={() => onUp(id)}
            onPointerCancel={() => { drag.current = null; setDragging(null); }}
            onKeyDown={(e) => {
              if (e.altKey && e.key === 'ArrowUp') { e.preventDefault(); move(id, -1); }
              else if (e.altKey && e.key === 'ArrowDown') { e.preventDefault(); move(id, 1); }
              else if (e.key === 'Enter' || e.key === 'Delete' || e.key === 'Backspace') toPool(id);
            }}
          >
            <span class="grip" aria-hidden="true">⋮⋮</span>
            <code>{all[id]}</code>
          </li>
        ))}
      </ol>
      {!locked && (
        <div class="parsons-pool">
          {pool.map((id) => (
            <button key={id} class="pline pool" onClick={() => toAnswer(id)}><code>{all[id]}</code></button>
          ))}
        </div>
      )}
      {locked && !correct() && (
        <div class="solution">
          <div class="parsons-label">Correct order</div>
          <pre>{step.lines.join('\n')}</pre>
        </div>
      )}
      {!locked && <CheckBar disabled={answer.length === 0} onCheck={() => onAnswer(correct())} />}
    </div>
  );
}
