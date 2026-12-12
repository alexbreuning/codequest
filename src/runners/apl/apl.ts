// A compact interpreter for a teaching subset of Dyalog APL (⎕IO=1, ⎕ML=1).
// Supports: arrays & nested arrays, strands, the common primitive functions,
// operators (/ \ ⌿ ⍀ ¨ ⍨ ∘ ∘. . ⍣ ⍤ ⍥ ⌸ @), dfns with guards and ∇ recursion,
// trains (atops and forks), assignment, ⎕← output and Dyalog-like display.

// ───────────────────────────── Values ─────────────────────────────
/** An item of an array: a number, a character (1-char string) or an enclosed array. */
export type Item = number | string | Arr;
/** An APL array: shape + ravel. A scalar has shape []. */
export interface Arr { s: number[]; d: Item[] }

export class AplError extends Error {}
function err(kind: string, detail?: string): never {
  throw new AplError(detail ? `${kind}: ${detail}` : kind);
}

const prod = (s: number[]) => s.reduce((a, b) => a * b, 1);
const arr = (s: number[], d: Item[]): Arr => ({ s, d });
const vec = (d: Item[]): Arr => ({ s: [d.length], d });
const scal = (x: Item): Arr => ({ s: [], d: [x] });
const num = (n: number): Arr => scal(n);
const str = (t: string): Arr => (t.length === 1 ? scal(t) : vec([...t]));
const EMPTY = (): Arr => vec([]);
const isObj = (x: Item): x is Arr => typeof x === 'object';
const isSimpleScalar = (a: Arr) => a.s.length === 0 && !isObj(a.d[0]);
/** Put an array inside another as one item (enclose unless it is a simple scalar). */
const box = (a: Arr): Item => (isSimpleScalar(a) ? a.d[0] : a);
/** Take one item out as an array. */
const unbox = (x: Item): Arr => (isObj(x) ? x : scal(x));
const fillOf = (x: Item | undefined): Item => {
  if (x === undefined) return 0;
  if (typeof x === 'number') return 0;
  if (typeof x === 'string') return ' ';
  return arr(x.s, x.d.map(fillOf));
};
const protoOf = (a: Arr): Item => fillOf(a.d[0]);
const tally = (a: Arr) => (a.s.length ? a.s[0] : 1);

function toNum(x: Item): number {
  if (typeof x !== 'number') err('DOMAIN ERROR');
  return x as number;
}
function toInt(x: Item): number {
  const n = toNum(x);
  if (Math.abs(n - Math.round(n)) > 1e-10) err('DOMAIN ERROR', 'expected an integer');
  return Math.round(n);
}
function nums(a: Arr): number[] { return a.d.map(toNum); }
function ints(a: Arr): number[] { return a.d.map(toInt); }
function asScalarInt(a: Arr): number {
  if (prod(a.s) !== 1) err('LENGTH ERROR');
  return toInt(a.d[0]);
}

const eqItem = (x: Item, y: Item): boolean => {
  if (typeof x === 'number' && typeof y === 'number') return x === y || Math.abs(x - y) <= 1e-14 * Math.max(Math.abs(x), Math.abs(y));
  if (isObj(x) || isObj(y)) return isObj(x) && isObj(y) && match(x, y);
  return x === y;
};
export function match(a: Arr, b: Arr): boolean {
  if (a.s.length !== b.s.length || a.s.some((n, i) => n !== b.s[i])) return false;
  if (a.d.length === 0) return eqItem(protoOf(a), protoOf(b));
  return a.d.every((x, i) => eqItem(x, b.d[i]));
}
function cmpItem(x: Item, y: Item): number {
  const rank = (v: Item) => (typeof v === 'number' ? 0 : typeof v === 'string' ? 1 : 2);
  if (rank(x) !== rank(y)) return rank(x) - rank(y);
  if (typeof x === 'number') return x - (y as number);
  if (typeof x === 'string') return x.codePointAt(0)! - (y as string).codePointAt(0)!;
  const a = x as Arr, b = y as Arr;
  for (let i = 0; i < Math.min(a.d.length, b.d.length); i++) {
    const c = cmpItem(a.d[i], b.d[i]);
    if (c) return c;
  }
  return a.d.length - b.d.length;
}

// Major cells (items along the first axis)
function cells(a: Arr): Arr[] {
  if (a.s.length === 0) return [a];
  const n = a.s[0], sub = a.s.slice(1), sz = prod(sub);
  const out: Arr[] = [];
  for (let i = 0; i < n; i++) out.push(arr(sub, a.d.slice(i * sz, (i + 1) * sz)));
  return out;
}
function fromCells(cs: Arr[], cellShape?: number[]): Arr {
  const sub = cellShape ?? (cs[0]?.s ?? []);
  return arr([cs.length, ...sub], cs.flatMap((c) => c.d));
}

// ───────────────────────────── Numbers & display ─────────────────────────────
export function fmtNum(n: number): string {
  if (Number.isNaN(n)) err('DOMAIN ERROR');
  if (n === Infinity) return '∞';
  if (n === -Infinity) return '¯∞';
  let s: string;
  if (Number.isInteger(n) && Math.abs(n) < 1e15) s = String(n);
  else {
    s = n.toPrecision(10);
    if (s.includes('e')) {
      let [m, e] = s.split('e');
      if (m.includes('.')) m = m.replace(/0+$/, '').replace(/\.$/, '');
      s = m + 'E' + e.replace('+', '');
    } else if (s.includes('.')) s = s.replace(/0+$/, '').replace(/\.$/, '');
  }
  return s.replace(/-/g, '¯');
}

type Block = { lines: string[]; w: number; right: boolean };
const block = (lines: string[], right = false): Block => ({ lines, w: Math.max(0, ...lines.map((l) => [...l].length)), right });
const padTo = (s: string, w: number, right: boolean) => {
  const n = w - [...s].length;
  return n <= 0 ? s : right ? ' '.repeat(n) + s : s + ' '.repeat(n);
};

function itemBlock(x: Item): Block {
  if (typeof x === 'number') return block([fmtNum(x)], true);
  if (typeof x === 'string') return block([x]);
  const inner = format(x);
  return block(inner.map((l) => ' ' + l + ' '));
}

/** Display an array like the Dyalog session does (boxing off). */
export function format(a: Arr): string[] {
  if (a.s.length === 0) {
    const x = a.d[0];
    if (isObj(x)) return format(x).map((l) => ' ' + l);
    return itemBlock(x).lines;
  }
  if (a.d.length === 0) return a.s.length === 1 ? [''] : Array(prod(a.s.slice(0, -1))).fill('');
  const cols = a.s[a.s.length - 1];
  const rows = a.d.length / cols;
  const blocks = a.d.map(itemBlock);
  const charCol: boolean[] = [];
  const width: number[] = [];
  for (let c = 0; c < cols; c++) {
    let w = 0, ch = true;
    for (let r = 0; r < rows; r++) {
      const b = blocks[r * cols + c];
      w = Math.max(w, b.w);
      if (typeof a.d[r * cols + c] !== 'string') ch = false;
    }
    width.push(w); charCol.push(ch);
  }
  const rowsOut: string[][] = [];
  for (let r = 0; r < rows; r++) {
    const bs = blocks.slice(r * cols, (r + 1) * cols);
    const h = Math.max(1, ...bs.map((b) => b.lines.length));
    const lines: string[] = [];
    for (let li = 0; li < h; li++) {
      let line = '';
      for (let c = 0; c < cols; c++) {
        const b = bs[c];
        const isNested = isObj(a.d[r * cols + c]);
        if (c > 0 && !(charCol[c - 1] && charCol[c]) && !(isNested && isObj(a.d[r * cols + c - 1]))) line += ' ';
        line += padTo(b.lines[li] ?? '', width[c], b.right);
      }
      lines.push(line.replace(/\s+$/, ''));
    }
    rowsOut.push(lines);
  }
  // Higher ranks: blank line between each 2-D slice
  const out: string[] = [];
  const perSlice = a.s.length >= 2 ? a.s[a.s.length - 2] : rows;
  rowsOut.forEach((ls, i) => {
    if (i > 0 && a.s.length > 2 && i % perSlice === 0) out.push('');
    out.push(...ls);
  });
  return out;
}

/**
 * Boxed display, like Dyalog's `]box on -style=max` and the DISPLAY function. It shows what
 * plain display hides:
 *   → ↓   axes of a vector / matrix (⊖ ⌽ when that axis is empty; the prototype is shown)
 *   ~     the array holds numbers   (bottom edge)
 *   ─     the array holds characters
 *   ∊     the array is nested (contains boxes); a box without arrows is an enclosed scalar
 *   +     the array mixes numbers and characters
 *   -     under a character scalar, so '1' and 1 look different
 */
export function formatBoxed(a: Arr): string[] {
  if (isSimpleScalar(a)) return boxCell(a.d[0]);
  if (a.s.length === 0) return drawBox(boxCell(a.d[0]).map((l) => ' ' + l + ' '), [], '∊');
  const empty = a.d.length === 0;
  const items = empty ? [protoOf(a)] : a.d;
  const nested = items.some(isObj);
  const chars = items.filter((x) => typeof x === 'string').length;
  const kind = nested ? '∊' : chars === items.length ? '─' : chars === 0 ? '~' : '+';
  let lines: string[];
  if (empty) lines = boxCell(items[0]).map((l) => (nested ? ' ' + l + ' ' : l));
  else if (kind === '~' || kind === '─') lines = format(a);
  else lines = boxGrid(a, nested);
  return drawBox(lines, a.s, kind);
}

/** One item: a box for arrays, the value for a number, and the character over a "-" mark. */
function boxCell(x: Item): string[] {
  if (isObj(x)) return formatBoxed(x);
  if (typeof x === 'number') return [fmtNum(x)];
  return [x, '-'];
}

/** Lays out the items of a nested or mixed array, a row of cells per row of the array. */
function boxGrid(a: Arr, pad: boolean): string[] {
  const cols = a.s[a.s.length - 1];
  const rows = a.d.length / cols;
  const cells = a.d.map(boxCell);
  const width = Array.from({ length: cols }, (_, c) =>
    Math.max(...Array.from({ length: rows }, (_, r) => Math.max(...cells[r * cols + c].map((l) => [...l].length)))));
  const perSlice = a.s.length >= 2 ? a.s[a.s.length - 2] : rows;
  const out: string[] = [];
  for (let r = 0; r < rows; r++) {
    if (r > 0 && a.s.length > 2 && r % perSlice === 0) out.push('');
    const row = cells.slice(r * cols, (r + 1) * cols);
    const h = Math.max(...row.map((cl) => cl.length));
    for (let li = 0; li < h; li++) {
      const parts = row.map((cl, c) => padTo(cl[li] ?? '', width[c], typeof a.d[r * cols + c] === 'number'));
      out.push(pad ? ' ' + parts.join(' ') + ' ' : parts.join(' '));
    }
  }
  return out;
}

/** Draws the frame: axis marks on the top and left edges, the type mark on the bottom edge. */
function drawBox(lines: string[], shape: number[], kind: string): string[] {
  const rank = shape.length;
  const w = Math.max(1, ...lines.map((l) => [...l].length));
  const body = (lines.length ? lines : ['']).map((l) => padTo(l, w, false));
  const p = Math.max(1, rank - 1); // one left edge per leading axis
  const top = rank === 0 ? '─'.repeat(w) : (shape[rank - 1] === 0 ? '⊖' : '→') + '─'.repeat(w - 1);
  const lead = rank >= 2 ? shape.slice(0, -1).map((n) => (n === 0 ? '⌽' : '↓')).join('') : '│';
  return [
    '┌'.repeat(p) + top + '┐',
    ...body.map((l, i) => (i === 0 ? lead : '│'.repeat(p)) + l + '│'),
    '└'.repeat(p) + kind + '─'.repeat(w - 1) + '┘',
  ];
}

// ───────────────────────────── Scalar functions ─────────────────────────────
function pervade1(f: (x: number | string) => Item, a: Arr): Arr {
  return arr(a.s, a.d.map((x) => (isObj(x) ? box(pervade1(f, x)) : f(x))));
}
function pervade2(f: (x: number | string, y: number | string) => Item, a: Arr, b: Arr): Arr {
  let s: number[];
  let ga: (i: number) => Item, gb: (i: number) => Item;
  const na = prod(a.s), nb = prod(b.s);
  if (a.s.length === 0 || (na === 1 && (nb !== 1 || b.s.length > a.s.length))) {
    s = b.s; ga = () => a.d[0]; gb = (i) => b.d[i];
  } else if (b.s.length === 0 || nb === 1) {
    s = a.s; ga = (i) => a.d[i]; gb = () => b.d[0];
  } else {
    if (a.s.length !== b.s.length) err('RANK ERROR');
    if (a.s.some((n, i) => n !== b.s[i])) err('LENGTH ERROR');
    s = a.s; ga = (i) => a.d[i]; gb = (i) => b.d[i];
  }
  const n = prod(s);
  const d: Item[] = new Array(n);
  for (let i = 0; i < n; i++) {
    const x = ga(i), y = gb(i);
    d[i] = isObj(x) || isObj(y) ? box(pervade2(f, unbox(x), unbox(y))) : f(x as number | string, y as number | string);
  }
  return arr(s, d);
}
const N = (f: (x: number) => number) => (x: number | string) => {
  if (typeof x !== 'number') err('DOMAIN ERROR');
  const r = f(x as number);
  if (Number.isNaN(r)) err('DOMAIN ERROR');
  return r;
};
const N2 = (f: (x: number, y: number) => number) => (x: number | string, y: number | string) => {
  if (typeof x !== 'number' || typeof y !== 'number') err('DOMAIN ERROR');
  const r = f(x as number, y as number);
  if (Number.isNaN(r)) err('DOMAIN ERROR');
  return r;
};
const bool = (x: number) => { if (x !== 0 && x !== 1) err('DOMAIN ERROR'); return x; };
const gcd = (a: number, b: number): number => { a = Math.abs(a); b = Math.abs(b); while (b > 1e-10) [a, b] = [b, a % b]; return a; };
function gamma(x: number): number {
  if (Number.isInteger(x) && x >= 0 && x < 171) { let r = 1; for (let i = 2; i <= x; i++) r *= i; return r; }
  // Lanczos approximation of Γ(x+1)
  const g = 7, c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  const z = x;
  if (z < -0.5) return Math.PI / (Math.sin(Math.PI * (z + 1)) * gamma(-z - 1));
  let s = c[0];
  for (let i = 1; i < g + 2; i++) s += c[i] / (z + i);
  const t = z + g + 0.5;
  return Math.sqrt(2 * Math.PI) * Math.pow(t, z + 0.5) * Math.exp(-t) * s;
}
const floorT = (x: number) => { const r = Math.round(x); return Math.abs(r - x) < 1e-10 ? r : Math.floor(x); };
const ceilT = (x: number) => { const r = Math.round(x); return Math.abs(r - x) < 1e-10 ? r : Math.ceil(x); };
const circ = (k: number, x: number): number => {
  switch (k) {
    case 0: return Math.sqrt(1 - x * x);
    case 1: return Math.sin(x); case 2: return Math.cos(x); case 3: return Math.tan(x);
    case 4: return Math.sqrt(1 + x * x); case 5: return Math.sinh(x); case 6: return Math.cosh(x); case 7: return Math.tanh(x);
    case -1: return Math.asin(x); case -2: return Math.acos(x); case -3: return Math.atan(x);
    case -4: return Math.sqrt(x * x - 1); case -5: return Math.asinh(x); case -6: return Math.acosh(x); case -7: return Math.atanh(x);
  }
  return err('DOMAIN ERROR');
};
const eqS = (x: number | string, y: number | string) => (eqItem(x, y) ? 1 : 0);

// ───────────────────────────── Functions ─────────────────────────────
export interface Fn {
  m?: (w: Arr) => Arr;
  d?: (a: Arr, w: Arr) => Arr;
  id?: Item; // identity element for reductions on empty arrays
  glyph?: string;
}
const fn = (m?: Fn['m'], d?: Fn['d'], id?: Item, glyph?: string): Fn => ({ m, d, id, glyph });
function callM(f: Fn, w: Arr): Arr { if (!f.m) err('VALENCE ERROR'); return f.m!(w); }
function callD(f: Fn, a: Arr, w: Arr): Arr { if (!f.d) err('VALENCE ERROR'); return f.d!(a, w); }

const scalarFn = (m: ((x: number | string) => Item) | undefined, d: ((x: number | string, y: number | string) => Item) | undefined, id?: number) =>
  fn(m && ((w) => pervade1(m, w)), d && ((a, w) => pervade2(d, a, w)), id);

// --- structural helpers ---
function reshape(shape: number[], w: Arr): Arr {
  const n = prod(shape);
  if (w.d.length === 0) return arr(shape, Array(n).fill(protoOf(w)));
  const d: Item[] = new Array(n);
  for (let i = 0; i < n; i++) d[i] = w.d[i % w.d.length];
  return arr(shape, d);
}
function strides(s: number[]) {
  const st = new Array(s.length).fill(1);
  for (let i = s.length - 2; i >= 0; i--) st[i] = st[i + 1] * s[i + 1];
  return st;
}
/** Apply g to each vector along axis k; g returns the new items for that vector (same count, or a new count). */
function alongAxis(a: Arr, k: number, g: (v: Item[]) => Item[]): Arr {
  const s = a.s, st = strides(s);
  const outer = prod(s.slice(0, k)), inner = prod(s.slice(k + 1)), n = s[k];
  let newN = -1;
  const results: Item[][] = [];
  for (let o = 0; o < outer; o++) for (let i = 0; i < inner; i++) {
    const v: Item[] = [];
    for (let j = 0; j < n; j++) v.push(a.d[o * n * inner + j * st[k] + i]);
    const r = g(v);
    newN = r.length;
    results.push(r);
  }
  if (newN < 0) newN = g([]).length;
  const ns = [...s]; ns[k] = newN;
  const d: Item[] = new Array(prod(ns));
  let idx = 0;
  for (let o = 0; o < outer; o++) for (let i = 0; i < inner; i++, idx++) {
    const r = results[idx];
    for (let j = 0; j < newN; j++) d[o * newN * inner + j * inner + i] = r[j];
  }
  return arr(ns, d);
}
function reduceAxis(f: Fn, w: Arr, k: number): Arr {
  if (w.s.length === 0) return w;
  const s = w.s, n = s[k];
  const outer = prod(s.slice(0, k)), inner = prod(s.slice(k + 1));
  const d: Item[] = [];
  for (let o = 0; o < outer; o++) for (let i = 0; i < inner; i++) {
    if (n === 0) {
      if (f.id === undefined) err('DOMAIN ERROR', 'empty reduction');
      d.push(f.id!);
      continue;
    }
    let acc = unbox(w.d[o * n * inner + (n - 1) * inner + i]);
    for (let j = n - 2; j >= 0; j--) acc = callD(f, unbox(w.d[o * n * inner + j * inner + i]), acc);
    d.push(box(acc));
  }
  return arr([...s.slice(0, k), ...s.slice(k + 1)], d);
}
function scanAxis(f: Fn, w: Arr, k: number): Arr {
  if (w.s.length === 0) return w;
  return alongAxis(w, k, (v) => v.map((_, j) => {
    let acc = unbox(v[j]);
    for (let i = j - 1; i >= 0; i--) acc = callD(f, unbox(v[i]), acc);
    return box(acc);
  }));
}
function replicate(a: Arr, w: Arr, k: number): Arr {
  if (w.s.length === 0) w = vec([w.d[0]]);
  k = Math.min(k, w.s.length - 1);
  const n = w.s[k];
  const counts = a.d.length === 1 ? Array(n).fill(toInt(a.d[0])) : ints(a);
  if (counts.length !== n && n !== 1) err('LENGTH ERROR');
  return alongAxis(w, k, (v) => {
    const out: Item[] = [];
    counts.forEach((c, j) => {
      const x = v[n === 1 ? 0 : j];
      if (c > 0) for (let t = 0; t < c; t++) out.push(x);
      else for (let t = 0; t < -c; t++) out.push(fillOf(x));
    });
    return out;
  });
}
function expand(a: Arr, w: Arr, k: number): Arr {
  if (w.s.length === 0) w = vec([w.d[0]]);
  k = Math.min(k, w.s.length - 1);
  const mask = ints(a);
  return alongAxis(w, k, (v) => {
    const out: Item[] = [];
    let j = 0;
    for (const m of mask) {
      if (m > 0) { const x = v[j++]; for (let t = 0; t < m; t++) out.push(x); }
      else for (let t = 0; t < Math.max(1, -m); t++) out.push(fillOf(v[0]));
    }
    if (j !== v.length) err('LENGTH ERROR');
    return out;
  });
}
function catenate(a: Arr, w: Arr, k: number | 'first' | 'last'): Arr {
  const r = Math.max(a.s.length, w.s.length, 1);
  const ax = k === 'first' ? 0 : k === 'last' ? r - 1 : Math.min(k, r - 1);
  const shapeFor = (x: Arr, other: Arr): Arr => {
    if (x.s.length === r) return x;
    if (x.s.length === 0) {
      const s = other.s.length ? [...other.s] : [1];
      s[ax] = 1;
      return reshape(s, x);
    }
    const s = [...x.s];
    s.splice(ax, 0, 1);
    return arr(s, x.d);
  };
  const A = shapeFor(a, w), W = shapeFor(w, a);
  if (A.s.length !== W.s.length) err('RANK ERROR');
  A.s.forEach((n, i) => { if (i !== ax && n !== W.s[i]) err('LENGTH ERROR'); });
  const outer = prod(A.s.slice(0, ax)), ia = prod(A.s.slice(ax)), iw = prod(W.s.slice(ax));
  const d: Item[] = [];
  for (let o = 0; o < outer; o++) {
    d.push(...A.d.slice(o * ia, (o + 1) * ia));
    d.push(...W.d.slice(o * iw, (o + 1) * iw));
  }
  const s = [...A.s]; s[ax] = A.s[ax] + W.s[ax];
  return arr(s, d);
}
function take(spec: number[], w: Arr): Arr {
  if (w.s.length === 0) w = arr(Array(spec.length).fill(1), w.d);
  if (spec.length > w.s.length) err('RANK ERROR');
  const ns = w.s.map((n, i) => (i < spec.length ? Math.abs(spec[i]) : n));
  const fill = protoOf(w);
  const st = strides(w.s), nst = strides(ns);
  const total = prod(ns);
  const d: Item[] = new Array(total);
  for (let p = 0; p < total; p++) {
    let src = 0, ok = true;
    for (let i = 0; i < ns.length; i++) {
      let c = Math.floor(p / nst[i]) % ns[i];
      if (i < spec.length && spec[i] < 0) c = c - (ns[i] - w.s[i]);
      if (c < 0 || c >= w.s[i]) { ok = false; break; }
      src += c * st[i];
    }
    d[p] = ok ? w.d[src] : fill;
  }
  return arr(ns, d);
}
function drop(spec: number[], w: Arr): Arr {
  if (w.s.length === 0) w = arr(Array(spec.length).fill(1), w.d);
  const t = w.s.map((n, i) => {
    if (i >= spec.length) return n;
    const k = Math.max(0, n - Math.abs(spec[i]));
    return spec[i] >= 0 ? -k : k;
  });
  return take(t, w);
}
function mix(a: Arr): Arr {
  if (a.d.length === 0) return a;
  const items = a.d.map(unbox);
  const r = Math.max(...items.map((x) => x.s.length));
  const norm = items.map((x) => arr([...Array(r - x.s.length).fill(1), ...x.s], x.d));
  const maxS = Array.from({ length: r }, (_, i) => Math.max(...norm.map((x) => x.s[i])));
  const d: Item[] = [];
  for (const x of norm) d.push(...take(maxS, x).d);
  return arr([...a.s, ...maxS], d);
}
function split(w: Arr): Arr {
  if (w.s.length === 0) return w;
  const n = w.s[w.s.length - 1];
  const out: Item[] = [];
  for (let i = 0; i < w.d.length; i += n) out.push(vec(w.d.slice(i, i + n)));
  return arr(w.s.slice(0, -1), out);
}
function enlist(w: Arr): Item[] {
  return w.d.flatMap((x) => (isObj(x) ? enlist(x) : [x]));
}
function depth(w: Arr): number {
  if (isSimpleScalar(w)) return 0;
  const inner = w.d.map((x) => (isObj(x) ? depth(x) : 0));
  return 1 + Math.max(0, ...inner);
}
function indexOf(a: Arr, w: Arr): Arr {
  const hay = a.s.length > 1 ? cells(a) : a.d.map(unbox);
  const find = (x: Arr) => { const i = hay.findIndex((h) => match(h, x)); return i < 0 ? hay.length + 1 : i + 1; };
  if (a.s.length > 1) {
    const cellR = a.s.length - 1;
    const frame = w.s.slice(0, w.s.length - cellR);
    const sz = prod(a.s.slice(1));
    const out: Item[] = [];
    for (let i = 0; i < w.d.length; i += sz) out.push(find(arr(a.s.slice(1), w.d.slice(i, i + sz))));
    return arr(frame, out);
  }
  return arr(w.s, w.d.map((x) => find(unbox(x))));
}
function grade(w: Arr, down: boolean): Arr {
  const cs = cells(w);
  const idx = cs.map((_, i) => i);
  const cmp = (x: Arr, y: Arr) => {
    for (let i = 0; i < Math.min(x.d.length, y.d.length); i++) { const c = cmpItem(x.d[i], y.d[i]); if (c) return c; }
    return x.d.length - y.d.length;
  };
  idx.sort((i, j) => (down ? cmp(cs[j], cs[i]) : cmp(cs[i], cs[j])) || i - j);
  return vec(idx.map((i) => i + 1));
}
function unique(w: Arr): Arr {
  const cs = cells(w);
  const out: Arr[] = [];
  for (const c of cs) if (!out.some((o) => match(o, c))) out.push(c);
  return w.s.length <= 1 ? vec(out.map(box)) : fromCells(out, w.s.slice(1));
}
function where(w: Arr): Arr {
  const out: Item[] = [];
  const st = strides(w.s);
  w.d.forEach((x, p) => {
    const n = toInt(x);
    if (n < 0) err('DOMAIN ERROR');
    const ix = w.s.length === 1 ? p + 1 : vec(w.s.map((m, i) => (Math.floor(p / st[i]) % m) + 1));
    for (let t = 0; t < n; t++) out.push(ix);
  });
  return vec(out);
}
function rotate(a: Arr, w: Arr, k: number): Arr {
  if (w.s.length === 0) return w;
  const n0 = a.d.length === 1 ? toInt(a.d[0]) : null;
  let count = 0;
  const amounts = a.d.length === 1 ? null : ints(a);
  return alongAxis(w, k, (v) => {
    const r = n0 ?? amounts![count++];
    const n = v.length;
    if (!n) return v;
    const sh = ((r % n) + n) % n;
    return [...v.slice(sh), ...v.slice(0, sh)];
  });
}
function transpose(w: Arr): Arr {
  if (w.s.length < 2) return w;
  const ns = [...w.s].reverse();
  const st = strides(w.s), nst = strides(ns);
  const d: Item[] = new Array(w.d.length);
  for (let p = 0; p < d.length; p++) {
    let src = 0;
    for (let i = 0; i < ns.length; i++) src += (Math.floor(p / nst[i]) % ns[i]) * st[ns.length - 1 - i];
    d[p] = w.d[src];
  }
  return arr(ns, d);
}
function iota(w: Arr): Arr {
  if (w.s.length === 0 || prod(w.s) === 1 && w.s.length <= 1) {
    const n = toInt(w.d[0]);
    if (n < 0) err('DOMAIN ERROR');
    return vec(Array.from({ length: n }, (_, i) => i + 1));
  }
  const shape = ints(w);
  const st = strides(shape);
  const d: Item[] = [];
  for (let p = 0; p < prod(shape); p++) d.push(vec(shape.map((m, i) => (Math.floor(p / st[i]) % m) + 1)));
  return arr(shape, d);
}
function pick(a: Arr, w: Arr): Arr {
  const path = a.s.length === 0 ? [a.d[0]] : a.d;
  let cur = w;
  for (const p of path) {
    const ix = isObj(p) ? ints(p) : [toInt(p)];
    if (ix.length !== cur.s.length) err('RANK ERROR');
    const st = strides(cur.s);
    let off = 0;
    ix.forEach((v, i) => { if (v < 1 || v > cur.s[i]) err('INDEX ERROR'); off += (v - 1) * st[i]; });
    cur = unbox(cur.d[off]);
  }
  return cur;
}
/** n-wise reduce: `2-/v` reduces each window of 2 items (a negative n reverses each window). */
function nwise(f: Fn, a: Arr, w: Arr, k: number): Arr {
  const n = asScalarInt(a);
  if (w.s.length === 0) err('RANK ERROR');
  const m = Math.abs(n), len = w.s[k];
  if (m > len + 1) err('LENGTH ERROR', 'window is longer than the array');
  return alongAxis(w, k, (v) => {
    const out: Item[] = [];
    for (let i = 0; i + m <= len; i++) {
      const win = v.slice(i, i + m);
      if (n < 0) win.reverse();
      out.push(box(reduceAxis(f, vec(win), 0)));
    }
    return out;
  });
}
/** Interval index: for each item of ⍵, how many items of the sorted ⍺ are ≤ it. */
function intervalIndex(a: Arr, w: Arr): Arr {
  const key = (x: Item) => (typeof x === 'number' ? x : typeof x === 'string' ? x.codePointAt(0)! : err('DOMAIN ERROR'));
  const cuts = a.d.map(key);
  for (let i = 1; i < cuts.length; i++) if (cuts[i] < cuts[i - 1]) err('DOMAIN ERROR', 'left argument must be sorted');
  return arr(w.s, w.d.map((x) => { const v = key(x); let c = 0; while (c < cuts.length && cuts[c] <= v) c++; return c; }));
}
/** name[i;j]←value */
function indexAssign(w: Arr, idx: (Arr | null)[], val: Arr): Arr {
  if (idx.length !== w.s.length) err('RANK ERROR');
  const sel = idx.map((ix, i) => (ix ? ints(ix) : Array.from({ length: w.s[i] }, (_, k) => k + 1)));
  sel.forEach((s, i) => s.forEach((v) => { if (v < 1 || v > w.s[i]) err('INDEX ERROR'); }));
  const st = strides(w.s);
  const offs: number[] = [];
  const rec = (axis: number, off: number) => {
    if (axis === sel.length) { offs.push(off); return; }
    for (const v of sel[axis]) rec(axis + 1, off + (v - 1) * st[axis]);
  };
  rec(0, 0);
  if (val.d.length !== 1 && val.d.length !== offs.length) err('LENGTH ERROR');
  const d = [...w.d];
  offs.forEach((o, i) => { d[o] = val.d.length === 1 ? val.d[0] : val.d[i]; });
  return arr(w.s, d);
}
function indexArr(w: Arr, idx: (Arr | null)[]): Arr {
  if (idx.length !== w.s.length) err('RANK ERROR');
  const sel = idx.map((ix, i) => (ix ? ints(ix) : Array.from({ length: w.s[i] }, (_, k) => k + 1)));
  sel.forEach((s, i) => s.forEach((v) => { if (v < 1 || v > w.s[i]) err('INDEX ERROR'); }));
  const shape = idx.flatMap((ix, i) => (ix ? ix.s : [w.s[i]]));
  const st = strides(w.s);
  const d: Item[] = [];
  const rec = (axis: number, off: number) => {
    if (axis === sel.length) { d.push(w.d[off]); return; }
    for (const v of sel[axis]) rec(axis + 1, off + (v - 1) * st[axis]);
  };
  rec(0, 0);
  return arr(shape, d);
}
function partition(a: Arr, w: Arr): Arr {
  const keys = a.d.length === 1 ? Array(w.d.length).fill(toInt(a.d[0])) : ints(a);
  if (w.s.length > 1) err('RANK ERROR', 'only vectors are supported');
  if (keys.length !== w.d.length) err('LENGTH ERROR');
  const out: Item[] = [];
  let cur: Item[] | null = null, prev = 0;
  keys.forEach((k, i) => {
    if (k === 0) { if (cur) out.push(vec(cur)); cur = null; }
    else if (!cur || k > prev) { if (cur) out.push(vec(cur)); cur = [w.d[i]]; }
    else cur.push(w.d[i]);
    prev = k;
  });
  if (cur) out.push(vec(cur));
  return vec(out);
}
function partEnclose(a: Arr, w: Arr): Arr {
  if (w.s.length > 1) err('RANK ERROR', 'only vectors are supported');
  const keys = a.d.length === 1 ? Array(w.d.length).fill(toInt(a.d[0])) : ints(a);
  const out: Item[] = [];
  let cur: Item[] | null = null;
  w.d.forEach((x, i) => {
    const k = keys[i] ?? 0;
    for (let t = 0; t < k; t++) { if (cur) out.push(vec(cur)); cur = []; }
    if (cur) cur.push(x);
  });
  if (cur) out.push(vec(cur));
  return vec(out);
}
function find(a: Arr, w: Arr): Arr {
  const pat = a.s.length === 0 ? [a.d[0]] : a.d;
  return arr(w.s, w.d.map((_, i) => (pat.every((p, j) => i + j < w.d.length && eqItem(p, w.d[i + j])) ? 1 : 0)));
}
function encode(a: Arr, w: Arr): Arr {
  const radix = nums(a);
  const enc = (n: number) => {
    const out = new Array(radix.length).fill(0);
    for (let i = radix.length - 1; i >= 0; i--) {
      const r = radix[i];
      if (r === 0) { out[i] = n; n = 0; } else { out[i] = ((n % r) + r) % r; n = (n - out[i]) / r; }
    }
    return out;
  };
  if (w.s.length === 0) return vec(enc(toNum(w.d[0])));
  const cols = nums(w).map(enc);
  const d: Item[] = [];
  for (let i = 0; i < radix.length; i++) for (const c of cols) d.push(c[i]);
  return arr([radix.length, ...w.s], d);
}
function decode(a: Arr, w: Arr): Arr {
  const digits = w.s.length <= 1 ? [nums(w.s.length ? w : vec(w.d))] : null;
  const run = (ds: number[]) => {
    const radix = a.d.length === 1 ? Array(ds.length).fill(toNum(a.d[0])) : nums(a);
    let n = 0;
    ds.forEach((d, i) => { n = n * radix[i] + d; });
    return n;
  };
  if (digits) return num(run(digits[0]));
  const cs = transpose(w);
  return vec(cells(cs).map((c) => run(nums(c))));
}
function formatToChars(w: Arr, digits?: number): Arr {
  if (digits !== undefined) {
    return str(nums(w).map((n) => n.toFixed(digits).replace(/-/g, '¯')).join(' '));
  }
  if (w.s.length <= 1 && w.d.every((x) => typeof x === 'string')) return w.s.length ? w : vec(w.d);
  const lines = format(w);
  if (lines.length === 1) return vec([...lines[0]]);
  const width = Math.max(...lines.map((l) => [...l].length));
  return arr([lines.length, width], lines.flatMap((l) => [...padTo(l, width, false)]));
}

function makePrimitives(exec: (src: string) => Arr): Record<string, Fn> {
  const P: Record<string, Fn> = {
    '+': scalarFn((x) => N((v) => v)(x), N2((a, b) => a + b), 0),
    '-': scalarFn(N((v) => -v), N2((a, b) => a - b), 0),
    '×': scalarFn(N(Math.sign), N2((a, b) => a * b), 1),
    '÷': scalarFn(N((v) => (v === 0 ? err('DOMAIN ERROR', 'divide by zero') : 1 / v)), N2((a, b) => (b === 0 ? (a === 0 ? 1 : err('DOMAIN ERROR', 'divide by zero')) : a / b)), 1),
    '|': scalarFn(N(Math.abs), N2((a, b) => (a === 0 ? b : b - a * Math.floor(b / a))), 0),
    '⌈': scalarFn(N(ceilT), N2(Math.max), -Infinity),
    '⌊': scalarFn(N(floorT), N2(Math.min), Infinity),
    '*': scalarFn(N(Math.exp), N2(Math.pow), 1),
    '⍟': scalarFn(N(Math.log), N2((a, b) => Math.log(b) / Math.log(a))),
    '!': scalarFn(N(gamma), N2((a, b) => Math.round(gamma(b) / (gamma(a) * gamma(b - a)) * 1e9) / 1e9), 1),
    '○': scalarFn(N((v) => Math.PI * v), N2((k, x) => circ(k, x))),
    '~': fn((w) => pervade1(N((v) => 1 - bool(v)), w), (a, w) => {
      const ws = w.s.length > 1 ? cells(w) : w.d.map(unbox);
      const out = (a.s.length > 1 ? cells(a) : a.d.map(unbox)).filter((x) => !ws.some((y) => match(x, y)));
      return a.s.length > 1 ? fromCells(out, a.s.slice(1)) : vec(out.map(box));
    }),
    '?': fn((w) => pervade1(N((v) => (v === 0 ? Math.random() : 1 + Math.floor(Math.random() * v))), w), (a, w) => {
      const k = asScalarInt(a), n = asScalarInt(w);
      if (k > n) err('DOMAIN ERROR');
      const pool = Array.from({ length: n }, (_, i) => i + 1);
      for (let i = 0; i < k; i++) { const j = i + Math.floor(Math.random() * (n - i)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
      return vec(pool.slice(0, k));
    }),
    '∧': scalarFn(undefined, N2((a, b) => (a <= 1 && b <= 1 && a >= 0 && b >= 0 && Number.isInteger(a) && Number.isInteger(b) ? a * b : Math.abs(a * b) / (gcd(a, b) || 1))), 1),
    '∨': scalarFn(undefined, N2((a, b) => gcd(a, b)), 0),
    '⍲': scalarFn(undefined, N2((a, b) => 1 - bool(a) * bool(b))),
    '⍱': scalarFn(undefined, N2((a, b) => 1 - Math.max(bool(a), bool(b)))),
    '<': scalarFn(undefined, N2((a, b) => +(a < b)), 0),
    '≤': scalarFn(undefined, N2((a, b) => +(a <= b)), 1),
    '=': scalarFn(undefined, eqS, 1),
    '≥': scalarFn(undefined, N2((a, b) => +(a >= b)), 1),
    '>': scalarFn(undefined, N2((a, b) => +(a > b)), 0),
    '≠': fn((w) => {
      const cs = cells(w);
      return vec(cs.map((c, i) => (cs.findIndex((o) => match(o, c)) === i ? 1 : 0)));
    }, (a, w) => pervade2((x, y) => 1 - eqS(x, y), a, w), 0),
    '≡': fn((w) => num(depth(w)), (a, w) => num(match(a, w) ? 1 : 0)),
    '≢': fn((w) => num(tally(w)), (a, w) => num(match(a, w) ? 0 : 1)),
    '⍴': fn((w) => vec(w.s), (a, w) => reshape(ints(a), w)),
    ',': fn((w) => vec(w.d), (a, w) => catenate(a, w, 'last')),
    '⍪': fn((w) => (w.s.length === 0 ? arr([1, 1], w.d) : arr([w.s[0], prod(w.s.slice(1))], w.d)), (a, w) => catenate(a, w, 'first')),
    '⌽': fn((w) => (w.s.length ? alongAxis(w, w.s.length - 1, (v) => [...v].reverse()) : w), (a, w) => rotate(a, w, Math.max(0, w.s.length - 1))),
    '⊖': fn((w) => (w.s.length ? alongAxis(w, 0, (v) => [...v].reverse()) : w), (a, w) => rotate(a, w, 0)),
    '⍉': fn(transpose),
    '↑': fn(mix, (a, w) => take(ints(a), w)),
    '↓': fn(split, (a, w) => drop(ints(a), w)),
    '⊂': fn((w) => (isSimpleScalar(w) ? w : scal(w)), partEnclose),
    '⊃': fn((w) => (w.d.length ? unbox(w.d[0]) : unbox(protoOf(w))), pick),
    '⊆': fn((w) => (depth(w) <= 1 && !isSimpleScalar(w) ? scal(w) : w), partition),
    '∊': fn((w) => vec(enlist(w)), (a, w) => {
      const hay = w.d;
      return arr(a.s, a.d.map((x) => (hay.some((y) => eqItem(x, y)) ? 1 : 0)));
    }),
    '⍷': fn(undefined, find),
    '⍳': fn(iota, indexOf),
    '⍸': fn(where, intervalIndex),
    '∪': fn(unique, (a, w) => {
      const av = a.s.length ? a.d : [a.d[0]];
      const extra = (w.s.length ? w.d : [w.d[0]]).filter((x) => !av.some((y) => eqItem(x, y)));
      return vec([...av, ...extra]);
    }),
    '∩': fn(undefined, (a, w) => vec((a.s.length ? a.d : [a.d[0]]).filter((x) => w.d.some((y) => eqItem(x, y))))),
    '⍋': fn((w) => grade(w, false)),
    '⍒': fn((w) => grade(w, true)),
    '⊣': fn((w) => w, (a) => a),
    '⊢': fn((w) => w, (_a, w) => w),
    '⍕': fn((w) => formatToChars(w), (a, w) => formatToChars(w, asScalarInt(a))),
    '⍎': fn((w) => exec(w.d.join(''))),
    '⊥': fn(undefined, decode),
    '⊤': fn(undefined, encode),
  };
  for (const [k, v] of Object.entries(P)) v.glyph = k;
  P['−'] = P['-'];
  // Squad: missing trailing indices select everything, so `2⌷m` is row 2.
  P['⌷'] = fn(undefined, (a, w) => {
    const idx: (Arr | null)[] = (a.s.length === 0 ? [a.d[0]] : a.d).map((x) => unbox(x));
    while (idx.length < w.s.length) idx.push(null);
    return indexArr(w, idx);
  });
  return P;
}

// ───────────────────────────── Operators ─────────────────────────────
type Operand = { c: 'A'; v: Arr } | { c: 'F'; f: Fn };
const asFn = (o: Operand): Fn => (o.c === 'F' ? o.f : fn(() => o.v, () => o.v));

function each(f: Fn): Fn {
  return fn(
    (w) => arr(w.s, w.d.map((x) => box(callM(f, unbox(x))))),
    (a, w) => pervadeEach(f, a, w),
  );
}
function pervadeEach(f: Fn, a: Arr, w: Arr): Arr {
  let s: number[], ga: (i: number) => Item, gw: (i: number) => Item;
  if (prod(a.s) === 1 && a.s.length <= w.s.length) { s = w.s; ga = () => a.d[0]; gw = (i) => w.d[i]; }
  else if (prod(w.s) === 1) { s = a.s; ga = (i) => a.d[i]; gw = () => w.d[0]; }
  else {
    if (a.s.length !== w.s.length || a.s.some((n, i) => n !== w.s[i])) err('LENGTH ERROR');
    s = a.s; ga = (i) => a.d[i]; gw = (i) => w.d[i];
  }
  const d: Item[] = [];
  for (let i = 0; i < prod(s); i++) d.push(box(callD(f, unbox(ga(i)), unbox(gw(i)))));
  return arr(s, d);
}
function outer(f: Fn): Fn {
  return fn(undefined, (a, w) => {
    const d: Item[] = [];
    for (const x of a.d) for (const y of w.d) d.push(box(callD(f, unbox(x), unbox(y))));
    return arr([...a.s, ...w.s], d);
  });
}
function inner(f: Fn, g: Fn): Fn {
  return fn(undefined, (a, w) => {
    const A = a.s.length ? a : vec(a.d), W = w.s.length ? w : vec(w.d);
    const n = A.s[A.s.length - 1];
    const wn = W.s[0];
    const nn = n === 1 ? wn : wn === 1 ? n : n;
    if (n !== wn && n !== 1 && wn !== 1) err('LENGTH ERROR');
    const rowsA = A.d.length / n, colsW = W.d.length / wn;
    const d: Item[] = [];
    for (let i = 0; i < rowsA; i++) for (let j = 0; j < colsW; j++) {
      const row = Array.from({ length: nn }, (_, k) => A.d[i * n + (n === 1 ? 0 : k)]);
      const col = Array.from({ length: nn }, (_, k) => W.d[(wn === 1 ? 0 : k) * colsW + j]);
      const prodV = callD(g, vec(row), vec(col));
      d.push(reduceAxis(f, prodV, prodV.s.length - 1).d[0]);
    }
    return arr([...A.s.slice(0, -1), ...W.s.slice(1)], d);
  });
}
function power(f: Fn, g: Operand): Fn {
  const iterate = (h: (x: Arr) => Arr, w: Arr) => {
    if (g.c === 'A') {
      const n = asScalarInt(g.v);
      if (n < 0) err('DOMAIN ERROR', 'inverse not supported');
      for (let i = 0; i < n; i++) w = h(w);
      return w;
    }
    for (let i = 0; i < 100000; i++) {
      const next = h(w);
      if (toInt(callD(g.f, next, w).d[0]) === 1) return next;
      w = next;
    }
    return err('LIMIT ERROR', 'power did not converge');
  };
  return fn((w) => iterate((x) => callM(f, x), w), (a, w) => iterate((x) => callD(f, a, x), w));
}
function cellsOfRank(w: Arr, k: number): { frame: number[]; cells: Arr[] } {
  const r = w.s.length;
  let kk = k < 0 ? Math.max(0, r + k) : Math.min(k, r);
  const frame = w.s.slice(0, r - kk), cs = w.s.slice(r - kk), sz = prod(cs);
  const out: Arr[] = [];
  for (let i = 0; i < prod(frame); i++) out.push(arr(cs, w.d.slice(i * sz, (i + 1) * sz)));
  return { frame, cells: out };
}
function rank(f: Fn, g: Arr): Fn {
  const k = ints(g);
  const [km, kl, kr] = k.length === 1 ? [k[0], k[0], k[0]] : k.length === 2 ? [k[1], k[0], k[1]] : [k[0], k[1], k[2]];
  return fn(
    (w) => {
      const { frame, cells: cs } = cellsOfRank(w, km);
      return mix(arr(frame, cs.map((c) => box(callM(f, c)))));
    },
    (a, w) => {
      const A = cellsOfRank(a, kl), W = cellsOfRank(w, kr);
      let frame: number[], pairs: [Arr, Arr][];
      if (A.cells.length === 1 && A.frame.length === 0) { frame = W.frame; pairs = W.cells.map((c) => [A.cells[0], c]); }
      else if (W.cells.length === 1 && W.frame.length === 0) { frame = A.frame; pairs = A.cells.map((c) => [c, W.cells[0]]); }
      else {
        if (A.frame.join() !== W.frame.join()) err('LENGTH ERROR');
        frame = A.frame; pairs = A.cells.map((c, i) => [c, W.cells[i]]);
      }
      return mix(arr(frame, pairs.map(([x, y]) => box(callD(f, x, y)))));
    },
  );
}
function key(f: Fn): Fn {
  const run = (keys: Arr, vals: (idx: number[]) => Arr) => {
    const ks = cells(keys);
    const uniq: Arr[] = [], groups: number[][] = [];
    ks.forEach((k, i) => {
      const j = uniq.findIndex((u) => match(u, k));
      if (j < 0) { uniq.push(k); groups.push([i]); } else groups[j].push(i);
    });
    return mix(vec(uniq.map((u, j) => box(callD(f, u, vals(groups[j]))))));
  };
  return fn(
    (w) => run(w, (idx) => vec(idx.map((i) => i + 1))),
    (a, w) => {
      const wc = cells(w);
      return run(a, (idx) => (w.s.length <= 1 ? vec(idx.map((i) => w.d[i])) : fromCells(idx.map((i) => wc[i]), w.s.slice(1))));
    },
  );
}
function at(left: Operand, right: Operand): Fn {
  return fn((w) => {
    const W = w.s.length ? w : vec(w.d);
    let positions: number[];
    if (right.c === 'F') {
      const mask = callM(right.f, W);
      positions = mask.d.flatMap((m, i) => (toInt(m) ? [i] : []));
    } else {
      // Indices select major cells: items of a vector, rows of a matrix.
      const n = W.s[0], cs = prod(W.s.slice(1));
      const rows = ints(right.v).map((i) => { if (i < 1 || i > n) err('INDEX ERROR'); return i - 1; });
      positions = rows.flatMap((r) => Array.from({ length: cs }, (_, j) => r * cs + j));
      if (W.s.length > 1) {
        const d = [...W.d];
        const selected = arr([rows.length, ...W.s.slice(1)], positions.map((p) => W.d[p]));
        const repl = left.c === 'F' ? callM(left.f, selected) : left.v;
        positions.forEach((p, i) => { d[p] = repl.d.length === 1 ? repl.d[0] : repl.d[i % repl.d.length]; });
        return arr(W.s, d);
      }
    }
    const d = [...W.d];
    const selected = vec(positions.map((p) => W.d[p]));
    const repl = left.c === 'F' ? callM(left.f, selected) : left.v;
    positions.forEach((p, i) => { d[p] = repl.d.length === 1 ? repl.d[0] : repl.d[i]; });
    return arr(W.s, d);
  });
}
function jot(l: Operand, r: Operand): Fn {
  if (l.c === 'A' && r.c === 'F') return fn((w) => callD(r.f, l.v, w));
  if (l.c === 'F' && r.c === 'A') return fn((w) => callD(l.f, w, r.v));
  if (l.c === 'F' && r.c === 'F') return fn((w) => callM(l.f, callM(r.f, w)), (a, w) => callD(l.f, a, callM(r.f, w)));
  return err('SYNTAX ERROR');
}

// ───────────────────────────── Tokenizer ─────────────────────────────
type Tok =
  | { t: 'num'; v: number } | { t: 'str'; v: string } | { t: 'name'; v: string }
  | { t: 'prim'; v: string } | { t: 'mop'; v: string } | { t: 'dop'; v: string } | { t: 'outer' }
  | { t: 'assign' } | { t: 'sep' } | { t: 'colon' } | { t: 'semi' }
  | { t: '(' } | { t: ')' } | { t: '{' } | { t: '}' } | { t: '[' } | { t: ']' }
  | { t: 'alpha' } | { t: 'omega' } | { t: 'aa' } | { t: 'ww' } | { t: 'del' } | { t: 'zilde' };

const PRIMS = '+-−×÷|⌈⌊*⍟!○~?∧∨⍲⍱<≤=≥>≠≡≢⍴,⍪⌽⊖⍉↑↓⊂⊃⊆∊⍷⍳⍸∪∩⊣⊢⍋⍒⍕⍎⊥⊤⌷';
const MOPS = '/\\⌿⍀¨⍨⌸&';
const DOPS = '∘.⍤⍣⍥@⍠';

export function tokenize(src: string): Tok[] {
  const out: Tok[] = [];
  const cs = [...src];
  let i = 0;
  const peek = (k = 0) => cs[i + k] ?? '';
  while (i < cs.length) {
    const c = cs[i];
    if (c === ' ' || c === '\t' || c === '\r') { i++; continue; }
    if (c === '\n' || c === '⋄') { out.push({ t: 'sep' }); i++; continue; }
    if (c === '⍝') { while (i < cs.length && cs[i] !== '\n') i++; continue; }
    if (c === "'" || c === '"') {
      let s = '';
      i++;
      for (;;) {
        if (i >= cs.length) err('SYNTAX ERROR', 'unterminated string');
        if (cs[i] === c) { if (cs[i + 1] === c) { s += c; i += 2; continue; } i++; break; }
        s += cs[i++];
      }
      out.push({ t: 'str', v: s });
      continue;
    }
    if (/[0-9¯]/.test(c) || (c === '.' && /[0-9]/.test(peek(1)))) {
      let s = '';
      if (c === '¯') { s = '-'; i++; }
      if (peek() === '∞') { i++; out.push({ t: 'num', v: s ? -Infinity : Infinity }); continue; }
      while (/[0-9]/.test(peek())) s += cs[i++];
      if (peek() === '.' && /[0-9]/.test(peek(1))) { s += cs[i++]; while (/[0-9]/.test(peek())) s += cs[i++]; }
      if (/[eE]/.test(peek()) && /[0-9¯]/.test(peek(1))) {
        s += 'e'; i++;
        if (peek() === '¯') { s += '-'; i++; }
        while (/[0-9]/.test(peek())) s += cs[i++];
      }
      if (s === '-' || s === '') err('SYNTAX ERROR', 'bad number');
      out.push({ t: 'num', v: Number(s) });
      continue;
    }
    if (/[A-Za-z_∆⍙]/.test(c)) {
      let s = '';
      while (/[A-Za-z_0-9∆⍙]/.test(peek())) s += cs[i++];
      out.push({ t: 'name', v: s });
      continue;
    }
    if (c === '⎕') {
      let s = '⎕'; i++;
      while (/[A-Za-z]/.test(peek())) s += cs[i++];
      out.push({ t: 'name', v: s.toUpperCase() });
      continue;
    }
    if (c === '⍺') { if (peek(1) === '⍺') { out.push({ t: 'aa' }); i += 2; } else { out.push({ t: 'alpha' }); i++; } continue; }
    if (c === '⍵') { if (peek(1) === '⍵') { out.push({ t: 'ww' }); i += 2; } else { out.push({ t: 'omega' }); i++; } continue; }
    if (c === '∇') { out.push({ t: 'del' }); i++; continue; }
    if (c === '⍬') { out.push({ t: 'zilde' }); i++; continue; }
    if (c === '←') { out.push({ t: 'assign' }); i++; continue; }
    if (c === ':') { out.push({ t: 'colon' }); i++; continue; }
    if (c === ';') { out.push({ t: 'semi' }); i++; continue; }
    if ('(){}[]'.includes(c)) { out.push({ t: c as '(' }); i++; continue; }
    if (c === '∘' && peek(1) === '.' && !/[0-9]/.test(peek(2))) { out.push({ t: 'outer' }); i += 2; continue; }
    if (PRIMS.includes(c)) { out.push({ t: 'prim', v: c }); i++; continue; }
    if (MOPS.includes(c)) { out.push({ t: 'mop', v: c }); i++; continue; }
    if (DOPS.includes(c)) { out.push({ t: 'dop', v: c }); i++; continue; }
    err('SYNTAX ERROR', `unknown symbol ${c}`);
  }
  return out;
}

// ───────────────────────────── Parser ─────────────────────────────
type Node =
  | Exclude<Tok, { t: '(' } | { t: ')' } | { t: '{' } | { t: '}' } | { t: '[' } | { t: ']' } | { t: 'sep' } | { t: 'semi' }>
  | { t: 'paren'; body: Node[] }
  | { t: 'dfn'; stmts: Node[][]; kind: 'fn' | 'mop' | 'dop' }
  | { t: 'brack'; parts: Node[][] }
  | { t: 'val'; v: Arr };

function parse(toks: Tok[]): Node[][] {
  let i = 0;
  const parseUntil = (closers: string[]): { stmts: Node[][]; closer: string; usesAA: boolean; usesWW: boolean } => {
    const stmts: Node[][] = [];
    let cur: Node[] = [];
    let usesAA = false, usesWW = false;
    while (i < toks.length) {
      const tk = toks[i];
      if (closers.includes(tk.t)) { i++; stmts.push(cur); return { stmts, closer: tk.t, usesAA, usesWW }; }
      i++;
      switch (tk.t) {
        case ')': case '}': case ']': err('SYNTAX ERROR', `unexpected ${tk.t}`); break;
        case 'sep': stmts.push(cur); cur = []; break;
        case 'semi': stmts.push(cur); cur = []; break;
        case '(': {
          const r = parseUntil([')']);
          usesAA ||= r.usesAA; usesWW ||= r.usesWW;
          cur.push({ t: 'paren', body: r.stmts.flat() });
          break;
        }
        case '{': {
          const r = parseUntil(['}']);
          cur.push({ t: 'dfn', stmts: r.stmts.filter((s) => s.length), kind: r.usesWW ? 'dop' : r.usesAA ? 'mop' : 'fn' });
          break;
        }
        case '[': {
          const r = parseUntil([']']);
          usesAA ||= r.usesAA; usesWW ||= r.usesWW;
          cur.push({ t: 'brack', parts: r.stmts });
          break;
        }
        default:
          if (tk.t === 'aa') usesAA = true;
          if (tk.t === 'ww') usesWW = true;
          cur.push(tk as Node);
      }
    }
    if (closers.length && !closers.includes('EOF')) err('SYNTAX ERROR', `missing ${closers.join(' or ')}`);
    stmts.push(cur);
    return { stmts, closer: 'EOF', usesAA, usesWW };
  };
  return parseUntil(['EOF']).stmts.filter((s) => s.length);
}

// ───────────────────────────── Evaluator ─────────────────────────────
type Op = { kind: 'mop'; apply: (l: Operand) => Fn } | { kind: 'dop'; apply: (l: Operand, r: Operand) => Fn };
type Val = { c: 'A'; v: Arr } | { c: 'F'; f: Fn } | { c: 'O'; op: Op };

class Env {
  vars = new Map<string, Val>();
  constructor(public parent?: Env) {}
  get(n: string): Val | undefined { return this.vars.get(n) ?? this.parent?.get(n); }
  has(n: string): boolean { return this.vars.has(n); }
  set(n: string, v: Val) { this.vars.set(n, v); }
}

type It =
  | { c: 'A'; v: Arr } | { c: 'F'; f: Fn }
  | { c: 'M'; op: string | Op } | { c: 'D'; op: string | Op } | { c: 'OUT' }
  | { c: 'T'; name: string; names?: string[] } | { c: 'G' }
  | { c: 'X'; idx: (Arr | null)[] };

export class Interpreter {
  out: string[] = [];
  global = new Env();
  prims: Record<string, Fn>;
  steps = 0;

  constructor() {
    this.prims = makePrimitives((src) => {
      const r = this.runStatements(parse(tokenize(src)), this.global, false);
      return r ?? EMPTY();
    });
  }

  /** Boxed display (`]box on`): shows types, nesting and axes of each result. */
  boxing = false;

  print(a: Arr) { this.out.push(...(this.boxing ? formatBoxed(a) : format(a))); }

  /**
   * Run a whole program, printing each statement's value like the session does.
   * A line `]box on` / `]box off` (or `]boxing …`) switches boxed display from there on.
   */
  run(src: string): void {
    let chunk: string[] = [];
    const flush = () => {
      if (chunk.length) this.runStatements(parse(tokenize(chunk.join('\n'))), this.global, true);
      chunk = [];
    };
    for (const line of src.split('\n')) {
      const cmd = /^\s*\]\s*box(?:ing)?\b\s*(\S*)/i.exec(line);
      if (!cmd) { chunk.push(line); continue; }
      flush();
      const arg = cmd[1].toLowerCase();
      if (arg === 'on' || arg === 'off') {
        this.out.push(this.boxing ? 'Was ON' : 'Was OFF'); // like Dyalog
        this.boxing = arg === 'on';
      } else err('COMMAND ERROR', 'use ]box on or ]box off');
    }
    flush();
  }

  private runStatements(stmts: Node[][], env: Env, show: boolean): Arr | undefined {
    let last: Arr | undefined;
    for (const st of stmts) {
      const r = this.evalStmt(st, env);
      if (r.c === 'A') {
        last = r.v;
        if (show && !r.shy) this.print(r.v);
      }
    }
    return last;
  }

  private evalStmt(nodes: Node[], env: Env): { c: 'A'; v: Arr; shy: boolean } | { c: 'F' | 'O' | 'none'; shy: true } {
    return this.evalItems(this.resolve(this.assignFirst(nodes, env), env), env);
  }

  /**
   * APL evaluates right to left, so in `(s≠' ')⊆s←'a b'` the assignment runs before s is read.
   * Names are looked up left to right in resolve(), so an embedded `name←…` is run first and
   * replaced by its value.
   */
  private assignFirst(nodes: Node[], env: Env): Node[] {
    const j = nodes.findIndex((n, i) => n.t === 'assign' && i >= 2 && nodes[i - 1].t === 'name' && nodes[i - 2].t !== 'brack');
    if (j < 0) return nodes;
    const r = this.evalStmt(nodes.slice(j - 1), env);
    if (r.c !== 'A') return nodes;
    return [...nodes.slice(0, j - 1), { t: 'val', v: r.v }];
  }

  // Step 1: turn nodes into values, functions and operator markers.
  private resolve(nodes: Node[], env: Env): It[] {
    const out: It[] = [];
    for (let k = 0; k < nodes.length; k++) {
      const n = nodes[k];
      const next = nodes[k + 1];
      if (++this.steps > 5_000_000) err('LIMIT ERROR', 'program ran too long');
      switch (n.t) {
        case 'num': {
          // A numeric literal strand is one token, so `1 2 3[2]` indexes the whole strand
          const ns: number[] = [n.v];
          while (nodes[k + 1]?.t === 'num') ns.push((nodes[++k] as { v: number }).v);
          out.push({ c: 'A', v: ns.length === 1 ? num(ns[0]) : vec(ns) });
          break;
        }
        case 'str': out.push({ c: 'A', v: str(n.v) }); break;
        case 'zilde': out.push({ c: 'A', v: EMPTY() }); break;
        case 'val': out.push({ c: 'A', v: n.v }); break;
        case 'name': {
          const after = (j: number) => nodes[j]?.t === 'assign' || (nodes[j]?.t === 'prim' && nodes[j + 1]?.t === 'assign');
          if (next?.t === 'assign' || (next?.t === 'prim' && nodes[k + 2]?.t === 'assign' && n.v !== '⎕') || (next?.t === 'brack' && after(k + 2))) {
            out.push({ c: 'T', name: n.v });
            break;
          }
          out.push(this.lookup(n.v, env));
          break;
        }
        case 'alpha': { const v = env.get('⍺'); if (!v) err('VALUE ERROR', '⍺ has no value'); out.push(next?.t === 'assign' ? { c: 'T', name: '⍺' } : (v as It)); break; }
        case 'omega': { const v = env.get('⍵'); if (!v) err('SYNTAX ERROR', '⍵ used outside a dfn'); out.push(v as It); break; }
        case 'aa': { const v = env.get('⍺⍺'); if (!v) err('SYNTAX ERROR'); out.push(v as It); break; }
        case 'ww': { const v = env.get('⍵⍵'); if (!v) err('SYNTAX ERROR'); out.push(v as It); break; }
        case 'del': { const v = env.get('∇'); if (!v) err('SYNTAX ERROR', '∇ used outside a dfn'); out.push(v as It); break; }
        case 'prim': out.push({ c: 'F', f: this.prims[n.v] }); break;
        case 'mop': {
          const prev = out[out.length - 1];
          // After an array (or as the right operand of ⍤, as in `⊢⍤/`) the slashes are replicate/expand.
          if ('/\\⌿⍀'.includes(n.v) && (!prev || prev.c === 'A' || prev.c === 'G' || prev.c === 'T' || prev.c === 'D')) {
            const first = n.v === '⌿' || n.v === '⍀';
            const isRep = n.v === '/' || n.v === '⌿';
            out.push({ c: 'F', f: fn(undefined, (a, w) => (isRep ? replicate(a, w, first ? 0 : w.s.length - 1) : expand(a, w, first ? 0 : w.s.length - 1))) });
          } else out.push({ c: 'M', op: n.v });
          break;
        }
        case 'dop': out.push({ c: 'D', op: n.v }); break;
        case 'outer': out.push({ c: 'OUT' }); break;
        case 'assign': out.push({ c: 'G' }); break;
        case 'colon': err('SYNTAX ERROR', 'unexpected :'); break;
        case 'paren': {
          // Strand assignment: (a b c)←1 2 3
          if (next?.t === 'assign' && n.body.length > 1 && n.body.every((b) => b.t === 'name')) {
            out.push({ c: 'T', name: '', names: n.body.map((b) => (b as { v: string }).v) });
            break;
          }
          const r = this.evalItems(this.resolve(this.assignFirst(n.body, env), env), env, true);
          if (r.c === 'A') out.push({ c: 'A', v: r.v });
          else if (r.c === 'F') out.push({ c: 'F', f: (r as any).f });
          else err('SYNTAX ERROR');
          break;
        }
        case 'dfn': {
          if (n.kind === 'fn') out.push({ c: 'F', f: this.makeDfn(n.stmts, env) });
          else {
            const self = this;
            const op: Op = n.kind === 'mop'
              ? { kind: 'mop', apply: (l) => self.makeDfn(n.stmts, env, l) }
              : { kind: 'dop', apply: (l, r) => self.makeDfn(n.stmts, env, l, r) };
            out.push({ c: n.kind === 'mop' ? 'M' : 'D', op });
          }
          break;
        }
        case 'brack': {
          const idx = n.parts.map((p) => {
            if (!p.length) return null;
            const r = this.evalItems(this.resolve(p, env), env);
            if (r.c !== 'A') err('SYNTAX ERROR');
            return (r as any).v as Arr;
          });
          const prev = out[out.length - 1];
          if (prev?.c === 'T') out.push({ c: 'X', idx });
          else if (prev?.c === 'A') out[out.length - 1] = { c: 'A', v: indexArr(prev.v, idx) };
          else if (prev?.c === 'F' || prev?.c === 'M') out.push({ c: 'X', idx });
          else err('SYNTAX ERROR');
          break;
        }
      }
    }
    return out;
  }

  private lookup(name: string, env: Env): It {
    switch (name) {
      case '⎕A': return { c: 'A', v: str('ABCDEFGHIJKLMNOPQRSTUVWXYZ') };
      case '⎕D': return { c: 'A', v: str('0123456789') };
      case '⎕IO': return { c: 'A', v: num(1) };
      case '⎕UCS': return { c: 'F', f: fn((w) => pervade1((x) => (typeof x === 'number' ? String.fromCodePoint(x) : x.codePointAt(0)!), w)) };
      case '⎕C': return { c: 'F', f: fn((w) => pervade1((x) => (typeof x === 'string' ? x.toLowerCase() : x), w), (a, w) => pervade1((x) => (typeof x === 'string' ? (asScalarInt(a) === 1 ? x.toUpperCase() : x.toLowerCase()) : x), w)) };
    }
    const v = env.get(name);
    if (!v) err('VALUE ERROR', `undefined name: ${name}`);
    if (v!.c === 'O') return { c: v!.op.kind === 'mop' ? 'M' : 'D', op: v!.op };
    return v as It;
  }

  private makeDfn(stmts: Node[][], env: Env, aa?: Operand, ww?: Operand): Fn {
    const self = this;
    const f: Fn = {};
    const call = (a: Arr | undefined, w: Arr): Arr => {
      const e = new Env(env);
      e.set('⍵', { c: 'A', v: w });
      if (a) e.set('⍺', { c: 'A', v: a });
      e.set('∇', { c: 'F', f });
      if (aa) e.set('⍺⍺', aa);
      if (ww) e.set('⍵⍵', ww);
      for (const st of stmts) {
        // Guard?
        const ci = st.findIndex((n) => n.t === 'colon');
        if (ci >= 0) {
          const cond = self.evalItems(self.resolve(st.slice(0, ci), e), e);
          if (cond.c !== 'A') err('SYNTAX ERROR');
          const cv = (cond as any).v as Arr;
          if (prod(cv.s) !== 1) err('LENGTH ERROR', 'guard must be a single 0 or 1');
          if (toInt(cv.d[0]) === 1) {
            const r = self.evalItems(self.resolve(st.slice(ci + 1), e), e);
            if (r.c === 'A') return (r as any).v;
            err('SYNTAX ERROR');
          }
          continue;
        }
        // Default left argument: ⍺←value only applies when ⍺ is missing
        if (st[0]?.t === 'alpha' && st[1]?.t === 'assign') {
          if (!e.has('⍺')) {
            const r = self.evalItems(self.resolve(st.slice(2), e), e);
            e.set('⍺', r.c === 'A' ? { c: 'A', v: (r as any).v } : { c: 'F', f: (r as any).f });
          }
          continue;
        }
        const r = self.evalItems(self.resolve(st, e), e);
        if (r.c === 'A' && !r.shy) return (r as any).v;
      }
      return err('VALUE ERROR', 'dfn returned no result');
    };
    f.m = (w) => call(undefined, w);
    f.d = (a, w) => call(a, w);
    return f;
  }

  // Steps 2-4: bind operators, form strands, then evaluate right to left.
  private evalItems(items: It[], env: Env, allowFn = false): { c: 'A'; v: Arr; shy: boolean } | { c: 'F'; f: Fn; shy: true } | { c: 'O'; op: Op; shy: true } | { c: 'none'; shy: true } {
    // A lone user-defined operator, e.g. the right side of `twice←{⍺⍺ ⍺⍺ ⍵}`
    if (items.length === 1 && (items[0].c === 'M' || items[0].c === 'D') && typeof items[0].op !== 'string') {
      return { c: 'O', op: items[0].op, shy: true };
    }
    // Assignment: find the leftmost arrow
    const g = items.findIndex((x) => x.c === 'G');
    if (g >= 0) {
      const rhs = this.evalItems(items.slice(g + 1), env, true);
      let tIdx = g - 1;
      let modifier: Fn | undefined;
      if (items[tIdx]?.c === 'F' && (items[tIdx - 1]?.c === 'T' || (items[tIdx - 1]?.c === 'X' && items[tIdx - 2]?.c === 'T'))) { modifier = (items[tIdx] as any).f; tIdx--; }
      let index: (Arr | null)[] | undefined;
      if (items[tIdx]?.c === 'X' && items[tIdx - 1]?.c === 'T') { index = (items[tIdx] as any).idx; tIdx--; }
      const target = items[tIdx];
      if (!target || target.c !== 'T') {
        if (target?.c === 'A' && tIdx === 0 && items.length === 2 + (modifier ? 1 : 0)) err('SYNTAX ERROR', 'cannot assign to a value');
        err('SYNTAX ERROR', 'bad assignment');
      }
      const name = (target as { name: string }).name;
      const names = (target as { names?: string[] }).names;
      if (names) {
        if (rhs.c !== 'A') err('SYNTAX ERROR');
        const v = (rhs as any).v as Arr;
        if (v.d.length !== 1 && v.d.length !== names.length) err('LENGTH ERROR');
        names.forEach((nm, i) => env.set(nm, { c: 'A', v: unbox(v.d.length === 1 ? v.d[0] : v.d[i]) }));
        const rest = items.slice(0, tIdx);
        if (!rest.length) return { c: 'A', v, shy: true };
        return this.evalItems([...rest, { c: 'A', v }], env, allowFn);
      }
      if (index) {
        if (rhs.c !== 'A') err('SYNTAX ERROR');
        const old = env.get(name);
        if (!old || old.c !== 'A') err('VALUE ERROR', name);
        let v = (rhs as any).v as Arr;
        if (modifier) v = callD(modifier, indexArr((old as any).v, index), v);
        env.set(name, { c: 'A', v: indexAssign((old as any).v, index, v) });
        const rest = items.slice(0, tIdx);
        if (!rest.length) return { c: 'A', v: (rhs as any).v, shy: true };
        return this.evalItems([...rest, { c: 'A', v: (rhs as any).v }], env, allowFn);
      }
      let val: Val;
      if (rhs.c === 'A') {
        let v = rhs.v;
        if (modifier) {
          const old = env.get(name);
          if (!old || old.c !== 'A') err('VALUE ERROR', name);
          v = callD(modifier, (old as any).v, v);
        }
        val = { c: 'A', v };
      } else if (rhs.c === 'F') val = { c: 'F', f: rhs.f };
      else if (rhs.c === 'O') { env.set(name, { c: 'O', op: rhs.op }); return { c: 'none', shy: true }; }
      else return err('SYNTAX ERROR');
      if (name === '⎕') {
        if (val.c !== 'A') err('SYNTAX ERROR');
        this.print((val as any).v);
      } else if (name !== '⍺' || !env.has('⍺')) {
        env.set(name, val);
      }
      const rest = items.slice(0, tIdx);
      if (!rest.length) return val.c === 'A' ? { c: 'A', v: (val as any).v, shy: true } : { c: 'F', f: (val as any).f, shy: true };
      return this.evalItems([...rest, val.c === 'A' ? { c: 'A', v: (val as any).v } : { c: 'F', f: (val as any).f }], env, allowFn);
    }
    if (items.some((x) => x.c === 'T')) {
      // ⎕← and names followed by a primitive that is not an assignment
      err('SYNTAX ERROR');
    }

    // Bind operators (left to right)
    const R: It[] = [];
    for (let k = 0; k < items.length; k++) {
      const it = items[k];
      if (it.c === 'M') {
        const l = R.pop();
        if (!l || (l.c !== 'F' && l.c !== 'A')) err('SYNTAX ERROR', 'operator needs an operand');
        let axis: (Arr | null)[] | undefined;
        if (items[k + 1]?.c === 'X') { axis = (items[k + 1] as any).idx; k++; }
        R.push({ c: 'F', f: this.applyMop(it.op, l as Operand, axis) });
      } else if (it.c === 'D') {
        const l = R.pop();
        const r = items[++k];
        if (!l || !r || (l.c !== 'F' && l.c !== 'A') || (r.c !== 'F' && r.c !== 'A')) err('SYNTAX ERROR', 'operator needs two operands');
        R.push({ c: 'F', f: this.applyDop(it.op, l as Operand, r as Operand) });
      } else if (it.c === 'OUT') {
        const r = items[++k];
        if (!r || r.c !== 'F') err('SYNTAX ERROR', '∘. needs a function');
        R.push({ c: 'F', f: outer((r as any).f) });
      } else if (it.c === 'X') {
        const f = R.pop();
        if (!f || f.c !== 'F') err('SYNTAX ERROR');
        R.push({ c: 'F', f: this.withAxis((f as any).f, it.idx) });
      } else R.push(it);
    }

    // Strands: adjacent arrays form a vector
    const S: It[] = [];
    for (let k = 0; k < R.length;) {
      if (R[k].c === 'A') {
        const run: Arr[] = [];
        while (k < R.length && R[k].c === 'A') run.push((R[k++] as { v: Arr }).v);
        S.push({ c: 'A', v: run.length === 1 ? run[0] : vec(run.map(box)) });
      } else S.push(R[k++]);
    }

    if (!S.length) return { c: 'none', shy: true };

    // A trailing function means the whole thing is a function (a train)
    if (S[S.length - 1].c === 'F') {
      if (!allowFn && S.length === 1) return { c: 'F', f: (S[0] as any).f, shy: true };
      return { c: 'F', f: this.train(S), shy: true };
    }

    // Right-to-left evaluation
    let i = S.length - 1;
    let v = (S[i] as any).v as Arr;
    i--;
    while (i >= 0) {
      const it = S[i];
      if (++this.steps > 5_000_000) err('LIMIT ERROR', 'program ran too long');
      if (it.c !== 'F') err('SYNTAX ERROR');
      const f = (it as any).f as Fn;
      if (i > 0 && S[i - 1].c === 'A') { v = callD(f, (S[i - 1] as any).v, v); i -= 2; }
      else { v = callM(f, v); i--; }
    }
    return { c: 'A', v, shy: false };
  }

  private train(S: It[]): Fn {
    const parts = S.map((x) => {
      if (x.c === 'F') return { c: 'F', f: x.f } as Operand;
      if (x.c === 'A') return { c: 'A', v: x.v } as Operand;
      return err('SYNTAX ERROR');
    });
    const build = (ps: Operand[]): Fn => {
      if (ps.length === 1) { if (ps[0].c !== 'F') err('SYNTAX ERROR'); return ps[0].f; }
      if (ps.length === 2) {
        const [f, g] = ps;
        if (f.c !== 'F' || g.c !== 'F') err('SYNTAX ERROR');
        const F = (f as any).f as Fn, G = (g as any).f as Fn;
        return fn((w) => callM(F, callM(G, w)), (a, w) => callM(F, callD(G, a, w)));
      }
      const h = build(ps.slice(ps.length - 1));
      const gOp = ps[ps.length - 2];
      if (gOp.c !== 'F') err('SYNTAX ERROR');
      const G = gOp.f;
      const fOp = ps[ps.length - 3];
      const F = asFn(fOp);
      const fork = fn(
        (w) => callD(G, callM(F, w), callM(h, w)),
        (a, w) => callD(G, fOp.c === 'A' ? fOp.v : callD(F, a, w), callD(h, a, w)),
      );
      if (ps.length === 3) return fork;
      return build([...ps.slice(0, ps.length - 3), { c: 'F', f: fork }]);
    };
    return build(parts);
  }

  private withAxis(f: Fn, idx: (Arr | null)[]): Fn {
    const k = idx[0] ? asScalarInt(idx[0]) - 1 : 0;
    if (f.glyph === ',' || f.glyph === '⍪') return fn(undefined, (a, w) => catenate(a, w, k === 0 ? 'first' : k));
    if (f.glyph === '⌽' || f.glyph === '⊖') return fn((w) => alongAxis(w, k, (v) => [...v].reverse()), (a, w) => rotate(a, w, k));
    return err('AXIS ERROR');
  }

  private applyMop(op: string | Op, l: Operand, axis?: (Arr | null)[]): Fn {
    if (typeof op !== 'string') { if (op.kind !== 'mop') err('SYNTAX ERROR'); return op.apply(l); }
    const ax = axis?.[0] ? asScalarInt(axis[0]) - 1 : undefined;
    const lf = () => { if (l.c !== 'F') err('SYNTAX ERROR'); return (l as any).f as Fn; };
    switch (op) {
      case '/': { const f = lf(); return fn((w) => reduceAxis(f, w, ax ?? Math.max(0, w.s.length - 1)), (a, w) => nwise(f, a, w, ax ?? Math.max(0, w.s.length - 1))); }
      case '⌿': { const f = lf(); return fn((w) => reduceAxis(f, w, ax ?? 0), (a, w) => nwise(f, a, w, ax ?? 0)); }
      case '\\': { const f = lf(); return fn((w) => scanAxis(f, w, ax ?? Math.max(0, w.s.length - 1))); }
      case '⍀': { const f = lf(); return fn((w) => scanAxis(f, w, ax ?? 0)); }
      case '¨': return each(lf());
      case '⍨': {
        if (l.c === 'A') return fn(() => l.v, () => l.v);
        const f = l.f;
        return fn((w) => callD(f, w, w), (a, w) => callD(f, w, a));
      }
      case '⌸': return key(lf());
      case '&': return lf();
    }
    return err('SYNTAX ERROR');
  }

  private applyDop(op: string | Op, l: Operand, r: Operand): Fn {
    if (typeof op !== 'string') { if (op.kind !== 'dop') err('SYNTAX ERROR'); return op.apply(l, r); }
    switch (op) {
      case '∘': return jot(l, r);
      case '.': if (l.c !== 'F' || r.c !== 'F') err('SYNTAX ERROR'); return inner((l as any).f, (r as any).f);
      case '⍣': if (l.c !== 'F') err('SYNTAX ERROR'); return power((l as any).f, r);
      case '⍤': {
        if (l.c !== 'F') err('SYNTAX ERROR');
        if (r.c === 'A') return rank((l as any).f, (r as any).v);
        // Atop: f⍤g ⍵ is f g ⍵, and ⍺ f⍤g ⍵ is f (⍺ g ⍵)
        const F = (l as any).f as Fn, G = (r as any).f as Fn;
        return fn((w) => callM(F, callM(G, w)), (a, w) => callM(F, callD(G, a, w)));
      }
      case '⍥': {
        if (l.c !== 'F' || r.c !== 'F') err('SYNTAX ERROR');
        const F = (l as any).f as Fn, G = (r as any).f as Fn;
        return fn((w) => callM(F, callM(G, w)), (a, w) => callD(F, callM(G, a), callM(G, w)));
      }
      case '@': return at(l, r);
    }
    return err('SYNTAX ERROR', `operator ${op} is not supported`);
  }
}

export interface AplRun { ok: boolean; stdout: string; stderr: string }

/** Run an APL program; returns the session-style output. */
export function runApl(src: string, opts: { boxing?: boolean } = {}): AplRun {
  const it = new Interpreter();
  it.boxing = !!opts.boxing;
  try {
    it.run(src);
    return { ok: true, stdout: it.out.join('\n'), stderr: '' };
  } catch (e) {
    const msg = e instanceof AplError ? e.message : e instanceof RangeError ? 'DEPTH ERROR: recursion too deep' : 'INTERNAL ERROR: ' + String((e as Error)?.message ?? e);
    return { ok: false, stdout: it.out.join('\n'), stderr: msg };
  }
}
