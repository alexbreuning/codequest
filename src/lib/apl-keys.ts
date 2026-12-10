// APL glyph input: an on-screen glyph bar plus Dyalog-style "backtick" prefix keys (`i → ⍳).

export const BACKTICK: Record<string, string> = {
  '`': '⋄', '1': '¨', '2': '¯', '3': '<', '4': '≤', '5': '=', '6': '≥', '7': '>', '8': '≠', '9': '∨', '0': '∧',
  '-': '×', '=': '÷', q: '?', w: '⍵', e: '∊', r: '⍴', t: '~', y: '↑', u: '↓', i: '⍳', o: '○', p: '*',
  '[': '←', ']': '→', a: '⍺', s: '⌈', d: '⌊', f: '_', g: '∇', h: '∆', j: '∘', k: "'", l: '⎕',
  ';': '⍎', "'": '⍕', '\\': '⊢', '|': '⊣', z: '⊂', x: '⊃', c: '∩', v: '∪', b: '⊥', n: '⊤', m: '|',
  ',': '⍝', '.': '⍀', '/': '⌿', '}': '⍬', '%': '⌽', '&': '⊖', '^': '⍉', '#': '⍒', '$': '⍋',
  '*': '⍟', '(': '⍱', ')': '⍲', '_': '!', '+': '⌹', '{': '⍞', '!': '⌶',
  ':': '≡', '"': '≢', '<': '⍪', E: '⍷', I: '⍸', O: '⍥', P: '⍣', J: '⍤', K: '⌸', L: '⌷', T: '⍨', Z: '⊆',
};

/** What each glyph is called (monadic / dyadic meaning). Every Dyalog glyph is here. */
export const GLYPH_NAMES: Record<string, string> = {
  '←': 'assign', '→': 'branch', '⍵': 'omega (right arg)', '⍺': 'alpha (left arg)', '∇': 'self (recursion)', '⋄': 'statement separator',
  '⍝': 'comment', '⍬': 'zilde (empty vector)', '¯': 'high minus', "'": 'quote', '"': 'double quote',
  '{': 'open dfn', '}': 'close dfn', '(': 'open paren', ')': 'close paren', '[': 'open bracket', ']': 'close bracket',
  ';': 'semicolon', ':': 'colon (guard)', '#': 'root namespace', '_': 'underscore', '∆': 'delta', '⍙': 'delta underbar',
  '⎕': 'quad (system names)', '⍞': 'quote-quad (text I/O)',
  '+': 'conjugate / plus', '-': 'negate / minus', '×': 'direction / times', '÷': 'reciprocal / divide',
  '*': 'exponential / power', '⍟': 'natural log / logarithm', '!': 'factorial / binomial', '○': 'pi times / circular (trig)',
  '?': 'roll / deal', '|': 'magnitude / residue', '⌈': 'ceiling / maximum', '⌊': 'floor / minimum', '⌹': 'matrix inverse / divide',
  '⊥': 'decode (base value)', '⊤': 'encode (representation)',
  '=': 'equal', '≠': 'unique mask / not equal', '<': 'less than', '≤': 'less or equal', '≥': 'greater or equal', '>': 'greater than',
  '~': 'not / without', '∧': 'and (lcm)', '∨': 'or (gcd)', '⍲': 'nand', '⍱': 'nor',
  '⍴': 'shape / reshape', ',': 'ravel / catenate', '⍪': 'table / catenate first', '⌽': 'reverse / rotate', '⊖': 'reverse first / rotate first',
  '⍉': 'transpose', '↑': 'mix / take', '↓': 'split / drop', '⊂': 'enclose / partitioned enclose', '⊃': 'first / pick',
  '⊆': 'nest / partition', '⌷': 'materialise / index', '∊': 'enlist / member of', '⍷': 'find', '⍳': 'iota / index of',
  '⍸': 'where / interval index', '∪': 'unique / union', '∩': 'intersection', '⍋': 'grade up', '⍒': 'grade down',
  '≢': 'tally / not match', '≡': 'depth / match', '⊣': 'same / left', '⊢': 'same / right', '⍕': 'format', '⍎': 'execute',
  '/': 'reduce / replicate', '⌿': 'reduce first / replicate first', '\\': 'scan / expand', '⍀': 'scan first / expand first',
  '¨': 'each', '⍨': 'commute / selfie / constant', '∘': 'jot: bind / beside', '⍤': 'rank / atop', '⍥': 'over',
  '⍣': 'power operator', '.': 'inner / outer product', '⌸': 'key', '⌺': 'stencil', '@': 'at', '&': 'spawn', '⍠': 'variant', '⌶': 'I-beam',
};

/** Pages of the on-screen keyboard. "Common" has what the lessons use most; together the pages hold every glyph. */
export const GLYPH_PAGES: { id: string; label: string; keys: string }[] = [
  { id: 'common', label: 'Common', keys: '←⍵⍺{}()⋄⍳⍴/¨⍨∘×÷¯⌈⌊|≢≡≠∊⌽↑↓⊂⊃,⍬∇⍝\'' },
  { id: 'math', label: 'Math', keys: '+-×÷*⍟!○?|⌈⌊⌹⊥⊤¯=≠<≤≥>~∧∨⍲⍱' },
  { id: 'arrays', label: 'Arrays', keys: '⍴,⍪⌽⊖⍉↑↓⊂⊃⊆⌷∊⍷⍳⍸∪∩~⍋⍒≢≡⊣⊢⍕⍎⍬' },
  { id: 'ops', label: 'Ops', keys: '/⌿\\⍀¨⍨∘⍤⍥⍣.⌸⌺@&⍠⌶' },
  { id: 'syntax', label: 'Syntax', keys: '←→{}()[];:\'"⋄⍝⍵⍺∇∆⍙⎕⍞#_¯⍬' },
];

export const keyFor = (glyph: string) => Object.entries(BACKTICK).find(([, g]) => g === glyph)?.[0];

/** Replace "`x" sequences in a string (used for plain text inputs). */
export function expandBackticks(s: string): string {
  return s.replace(/`(.)/gu, (m, k: string) => BACKTICK[k] ?? m);
}
