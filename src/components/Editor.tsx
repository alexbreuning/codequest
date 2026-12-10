import { useEffect, useRef } from 'preact/hooks';
import { EditorView, keymap, lineNumbers, drawSelection, highlightActiveLine } from '@codemirror/view';
import { EditorState, type Extension } from '@codemirror/state';
import { StreamLanguage, syntaxHighlighting, HighlightStyle, indentUnit, bracketMatching } from '@codemirror/language';
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
import { tags as t } from '@lezer/highlight';
import { apl } from '@codemirror/legacy-modes/mode/apl';
import { haskell } from '@codemirror/legacy-modes/mode/haskell';
import { fSharp } from '@codemirror/legacy-modes/mode/mllike';
import type { LangId } from '../runners/runner';
import { expandBackticks } from '../lib/apl-keys';
import { clearTarget, setEditorTarget } from '../lib/input-target';

const languages: Record<LangId, Extension> = {
  apl: StreamLanguage.define(apl),
  haskell: StreamLanguage.define(haskell),
  fsharp: StreamLanguage.define(fSharp),
};

const highlight = HighlightStyle.define([
  { tag: t.keyword, color: 'var(--syn-keyword)' },
  { tag: [t.string, t.special(t.string)], color: 'var(--syn-string)' },
  { tag: [t.number, t.bool, t.atom], color: 'var(--syn-number)' },
  { tag: [t.comment, t.lineComment, t.blockComment], color: 'var(--syn-comment)', fontStyle: 'italic' },
  { tag: [t.operator, t.operatorKeyword], color: 'var(--syn-operator)' },
  { tag: [t.typeName, t.className], color: 'var(--syn-type)' },
  { tag: [t.variableName, t.definition(t.variableName)], color: 'var(--syn-var)' },
  { tag: [t.function(t.variableName), t.standard(t.variableName)], color: 'var(--syn-fn)' },
  { tag: [t.punctuation, t.bracket], color: 'var(--syn-punct)' },
]);

const theme = EditorView.theme({
  '&': { backgroundColor: 'var(--code-bg)', color: 'var(--code-fg)', borderRadius: '12px', fontSize: '15px' },
  '.cm-content': { fontFamily: 'var(--mono)', padding: '10px 0', caretColor: 'var(--accent)' },
  '.cm-gutters': { backgroundColor: 'transparent', border: 'none', color: 'var(--muted)' },
  '.cm-activeLine': { backgroundColor: 'rgba(255,255,255,0.04)' },
  '.cm-activeLineGutter': { backgroundColor: 'transparent', color: 'var(--fg)' },
  '&.cm-focused': { outline: '2px solid var(--accent)' },
  '.cm-selectionBackground, &.cm-focused .cm-selectionBackground': { backgroundColor: 'rgba(120,160,255,0.25) !important' },
  '.cm-cursor': { borderLeftColor: 'var(--accent)', borderLeftWidth: '2px' },
}, { dark: true });

/** Turns "`i" into "⍳" while typing, like the Dyalog IDE. */
const aplBacktick = EditorView.inputHandler.of((view, from, to, text) => {
  // Handles single keystrokes ("`" then "i") as well as multi-character input (IME, paste, automation).
  const prevTick = from > 0 && view.state.sliceDoc(from - 1, from) === '`';
  const start = prevTick ? from - 1 : from;
  const combined = (prevTick ? '`' : '') + text;
  const expanded = expandBackticks(combined);
  if (expanded === combined) return false;
  view.dispatch({ changes: { from: start, to, insert: expanded }, selection: { anchor: start + expanded.length } });
  return true;
});

interface Props {
  lang: LangId;
  value: string;
  onChange?: (v: string) => void;
  onRun?: () => void;
  readOnly?: boolean;
  minLines?: number;
}

export function Editor({ lang, value, onChange, onRun, readOnly, minLines = 4 }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView>();
  const cbs = useRef({ onChange, onRun });
  cbs.current = { onChange, onRun };

  useEffect(() => {
    const exts: Extension[] = [
      languages[lang],
      syntaxHighlighting(highlight),
      theme,
      EditorView.lineWrapping,
      indentUnit.of(lang === 'apl' ? '  ' : '    '),
      EditorState.tabSize.of(4),
      EditorView.contentAttributes.of({ autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false', 'aria-label': 'Code editor' }),
    ];
    if (readOnly) exts.push(EditorState.readOnly.of(true), EditorView.editable.of(false));
    else {
      exts.push(
        lineNumbers(), history(), drawSelection(), highlightActiveLine(), bracketMatching(),
        keymap.of([
          { key: 'Mod-Enter', run: () => { cbs.current.onRun?.(); return true; } },
          indentWithTab, ...defaultKeymap, ...historyKeymap,
        ]),
        EditorView.updateListener.of((u) => {
          if (u.docChanged) cbs.current.onChange?.(u.state.doc.toString());
          if (u.focusChanged && u.view.hasFocus) setEditorTarget(u.view);
        }),
      );
      if (lang === 'apl') exts.push(aplBacktick);
    }
    const v = new EditorView({ state: EditorState.create({ doc: value, extensions: exts }), parent: host.current! });
    v.dom.style.minHeight = readOnly ? '' : `${minLines * 1.5 + 1.3}em`;
    view.current = v;
    if (!readOnly) setEditorTarget(v);
    return () => { clearTarget(v); v.destroy(); };
  }, [lang, readOnly]);

  // Replace the text when the parent resets it (e.g. "Reset code").
  useEffect(() => {
    const v = view.current;
    if (v && v.state.doc.toString() !== value) v.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: value } });
  }, [value]);

  return <div class={readOnly ? 'code-view' : 'code-editor'} ref={host} />;
}

/** Read-only, syntax-highlighted code. */
export function CodeBlock({ lang, code }: { lang: LangId; code: string }) {
  return <Editor lang={lang} value={code} readOnly />;
}
