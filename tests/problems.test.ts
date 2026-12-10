import { describe, expect, it } from 'vitest';
import { problems } from '../src/problems';
import { literal, parseResults, program, starter } from '../src/problems/harness';
import { runApl } from '../src/runners/apl/apl';

describe('problem set', () => {
  it('has unique ids and enough tests', () => {
    expect(new Set(problems.map((p) => p.id)).size).toBe(problems.length);
    for (const p of problems) {
      expect(p.tests.length, p.id).toBeGreaterThanOrEqual(4);
      for (const t of p.tests) expect(t.args.length, p.id).toBe(p.params.length);
    }
  });

  it('writes literals for every language', () => {
    expect(literal('haskell', [1, -2])).toBe('[1,(-2)]');
    expect(literal('fsharp', [1, -2])).toBe('[1; (-2)]');
    expect(literal('apl', [1, -2])).toBe('(1 ¯2)');
    expect(literal('apl', [5])).toBe('(,5)');
    expect(literal('apl', [])).toBe('⍬');
    expect(literal('apl', 'a')).toBe("(,'a')");
    expect(literal('apl', ['ab', 'c'])).toBe("(('ab') ((,'c')))");
    expect(literal('apl', ['ab'])).toBe("(,⊂('ab'))");
    expect(literal('apl', true)).toBe('1');
    expect(literal('haskell', ['a', 'b'])).toBe('["a","b"]');
  });
});

// The APL interpreter runs in Node, so every APL reference solution is checked here.
describe('APL reference solutions', () => {
  for (const p of problems) {
    it(`${p.id} passes every test`, () => {
      const r = runApl(program('apl', p, p.apl.solution));
      const { outcomes } = parseResults(p, r.stdout);
      expect(r.stderr).toBe('');
      expect(outcomes.map((o, i) => (o.status === 'pass' ? 'pass' : `test ${i + 1}: ${JSON.stringify(o)}`))).toEqual(p.tests.map(() => 'pass'));
    });
    it(`${p.id} starter does not pass`, () => {
      const r = runApl(program('apl', p, starter('apl', p)));
      const { outcomes } = parseResults(p, r.stdout);
      expect(outcomes.every((o) => o.status === 'pass')).toBe(false);
    });
  }
});
