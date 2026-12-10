// Remembers which text field had focus last, so the APL glyph bar can type into it.
import type { EditorView } from '@codemirror/view';

type Target = { kind: 'cm'; view: EditorView } | { kind: 'input'; el: HTMLInputElement | HTMLTextAreaElement };
let target: Target | null = null;

export function setEditorTarget(view: EditorView) { target = { kind: 'cm', view }; }
export function setInputTarget(el: HTMLInputElement | HTMLTextAreaElement) { target = { kind: 'input', el }; }
export function clearTarget(match?: unknown) {
  if (!match || (target && ((target as any).view === match || (target as any).el === match))) target = null;
}

export function insertText(text: string) {
  if (!target) return;
  if (target.kind === 'cm') {
    const v = target.view;
    if (!v.dom.isConnected) return;
    const { from, to } = v.state.selection.main;
    v.dispatch({ changes: { from, to, insert: text }, selection: { anchor: from + text.length }, scrollIntoView: true });
    v.focus();
  } else {
    const el = target.el;
    if (!el.isConnected) return;
    const start = el.selectionStart ?? el.value.length, end = el.selectionEnd ?? start;
    el.setRangeText(text, start, end, 'end');
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.focus();
  }
}
