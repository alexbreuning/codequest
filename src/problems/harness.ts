// Turns a problem's language-neutral tests into a runnable program for each language.
// Every test prints one marked line ("@@ok" or "@@got …"), so the learner's own output
// can be shown separately and the result of each test is known.
import type { LangId } from '../runners/runner';
import type { Problem, V } from './types';

const MARK = '@@';

/** A literal in the given language. */
export function literal(lang: LangId, v: V): string {
  if (lang === 'haskell') {
    if (typeof v === 'number') return v < 0 ? `(${v})` : String(v);
    if (typeof v === 'boolean') return v ? 'True' : 'False';
    if (typeof v === 'string') return JSON.stringify(v);
    return `[${v.map((x) => literal(lang, x)).join(',')}]`;
  }
  if (lang === 'fsharp') {
    if (typeof v === 'number') return v < 0 ? `(${v})` : String(v);
    if (typeof v === 'boolean') return String(v);
    if (typeof v === 'string') return JSON.stringify(v);
    return `[${v.map((x) => literal(lang, x)).join('; ')}]`;
  }
  return aplLiteral(v);
}

/** APL: vectors need care, since a 1-item vector is `,x` and an empty one is `⍬` or `''`. */
function aplLiteral(v: V): string {
  if (typeof v === 'number') return v < 0 ? `¯${-v}` : String(v);
  if (typeof v === 'boolean') return v ? '1' : '0';
  if (typeof v === 'string') {
    const q = `'${v.replace(/'/g, "''")}'`;
    return v.length === 1 ? `(,${q})` : q;
  }
  if (v.length === 0) return '⍬';
  const simple = v.every((x) => typeof x === 'number' || typeof x === 'boolean');
  if (simple) return v.length === 1 ? `(,${aplLiteral(v[0])})` : `(${v.map(aplLiteral).join(' ')})`;
  const items = v.map((x) => (typeof x === 'number' || typeof x === 'boolean' ? aplLiteral(x) : `(${aplLiteral(x)})`));
  return v.length === 1 ? `(,⊂${items[0]})` : `(${items.join(' ')})`;
}

/** How a call looks in each language, e.g. `solve [1,2] 3`, `solve [1; 2] 3` or `3 solve 1 2`. */
export function call(lang: LangId, p: Problem, args: V[]): string {
  if (lang === 'apl') {
    if (args.length === 1) return `solve ${aplLiteral(args[0])}`;
    return `${aplLiteral(args[0])} solve ${aplLiteral(args[1])}`;
  }
  return `solve ${args.map((a) => literal(lang, a)).join(' ')}`;
}

export function starter(lang: LangId, p: Problem): string {
  const s = p[lang].sig;
  if (lang === 'haskell') return `${s}\nsolve ${p.params.join(' ')} = error "not solved yet"\n`;
  if (lang === 'fsharp') return `${s}\n    failwith "not solved yet"\n`;
  // APL: one dfn; ⍺ is the first argument when there are two
  const args = p.params.length === 2 ? `⍝ ⍺: ${p.params[0]}   ⍵: ${p.params[1]}` : `⍝ ⍵: ${p.params[0]}`;
  return `solve←{\n  ${args}\n  ⍵\n}\n`;
}

/** The learner's code followed by one check per test. */
export function program(lang: LangId, p: Problem, code: string): string {
  const body = code.replace(/\s+$/, '');
  if (lang === 'haskell') {
    const checks = p.tests.map((t) => `  cqCheck (${call(lang, p, t.args)}) ${literal(lang, t.want)}`).join('\n');
    return [
      withHaskellImport(body),
      '',
      'cqCheck :: (Eq a, Show a) => a -> a -> IO ()',
      'cqCheck got want = do',
      '  r <- CQE.try (CQE.evaluate (got == want))',
      '  case r of',
      `    Left e -> putStrLn ("${MARK}error " ++ takeWhile (/= '\\n') (show (e :: CQE.SomeException)))`,
      `    Right True -> putStrLn "${MARK}ok"`,
      `    Right False -> putStrLn ("${MARK}got " ++ show got)`,
      '',
      'main :: IO ()',
      'main = do',
      checks,
      '',
    ].join('\n');
  }
  if (lang === 'fsharp') {
    const checks = p.tests.map((t) => `cqRun (fun () -> ${call(lang, p, t.args)}) ${literal(lang, t.want)}`).join('\n');
    return `${body}\n\nlet cqRun (f: unit -> 'a) (want: 'a) =\n    try\n        let got = f ()\n        if got = want then printfn "${MARK}ok" else printfn "${MARK}got %A" got\n    with e -> printfn "${MARK}error %s" e.Message\n\n${checks}\n`;
  }
  const checks = p.tests.map((t) => `(${call(lang, p, t.args)}) cqCheck ${aplLiteral(t.want)}`).join('\n');
  return `${body}\ncqCheck←{(⍺≡⍵)∨(,⍺)≡,⍵:'${MARK}ok' ⋄ '${MARK}got ',,⍕⍺}\n${checks}\n`;
}

/**
 * Each Haskell test catches its own exception, which needs Control.Exception. The import goes on
 * the learner's first line (`import …; <line 1>`), so compiler errors keep their line numbers.
 */
export function withHaskellImport(body: string): string {
  const imp = 'import qualified Control.Exception as CQE';
  const lines = body.split('\n');
  // A module header or pragma must stay first: then the import gets its own line after them.
  let i = 0;
  while (i < lines.length && /^\s*(\{-#|module\b|$)/.test(lines[i])) {
    if (/^\s*module\b/.test(lines[i])) while (i < lines.length - 1 && !/\bwhere\b/.test(lines[i])) i++;
    i++;
  }
  if (i === 0) return `${imp}; ${body}`;
  if (!lines[i - 1].trim()) return [...lines.slice(0, i - 1), imp, ...lines.slice(i)].join('\n'); // reuse a blank line
  return [...lines.slice(0, i), imp, ...lines.slice(i)].join('\n');
}

export type TestOutcome = { status: 'pass' } | { status: 'fail'; got: string } | { status: 'error'; message: string } | { status: 'not-run' };

/** Splits the program output into one outcome per test, plus whatever else the code printed. */
export function parseResults(p: Problem, stdout: string): { outcomes: TestOutcome[]; other: string } {
  const marked: string[] = [];
  const other: string[] = [];
  for (const line of stdout.split('\n')) {
    const i = line.indexOf(MARK);
    if (i >= 0) marked.push(line.slice(i + MARK.length));
    else if (line.trim()) other.push(line);
  }
  const outcomes = p.tests.map((_, i): TestOutcome => {
    const m = marked[i];
    if (m === undefined) return { status: 'not-run' };
    if (m === 'ok') return { status: 'pass' };
    if (m.startsWith('error ')) return { status: 'error', message: m.slice(6).replace(/^error: "[^"]*",\d+:\d+: /, '') };
    return { status: 'fail', got: m.replace(/^got /, '') };
  });
  return { outcomes, other: other.join('\n') };
}
