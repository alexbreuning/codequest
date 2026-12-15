import { describe, expect, it } from 'vitest';
import { checkParsons, type RunFn } from '../src/levels/parsons-check';
import { runApl } from '../src/runners/apl/apl';
import { regions } from '../src/content';

const apl: RunFn = async (code) => ({ ...runApl(code), ms: 0 });

describe('checkParsons', () => {
  const cost = { lines: ['price←4 10 25', 'qty←3 1 2', 'price×qty'] };

  it('accepts the reference order without running anything', async () => {
    expect(await checkParsons(cost, cost.lines, null)).toBe(true);
  });
  it('accepts another order that prints the same', async () => {
    expect(await checkParsons(cost, ['qty←3 1 2', 'price←4 10 25', 'price×qty'], apl)).toBe(true);
  });
  it('rejects an order that fails', async () => {
    expect(await checkParsons(cost, ['price←4 10 25', 'price×qty', 'qty←3 1 2'], apl)).toBe(false);
  });
  it('rejects missing lines and distractors even if the output matches', async () => {
    const pal = { lines: ["s←'Abba!'", 's←⎕C s', 's←(s∊⎕C ⎕A)/s', '{⍵≡⌽⍵}s'] };
    expect(await checkParsons(pal, ["s←'Abba!'", 's←⎕C s', '{⍵≡⌽⍵}s'], apl)).toBe(false);
    expect(await checkParsons(cost, ['qty←3 1 2', 'price←4 10 25', 'qty←3 1 2'], apl)).toBe(false);
  });
  it('only accepts the reference order when the program prints nothing', async () => {
    const quiet = { lines: ['a←1', 'b←2'] };
    expect(await checkParsons(quiet, ['b←2', 'a←1'], apl)).toBe(false);
    expect(await checkParsons({ ...quiet, harness: 'a+b' }, ['b←2', 'a←1'], apl)).toBe(true);
  });
  it('rejects when the runtime is unavailable or crashes', async () => {
    expect(await checkParsons(cost, ['qty←3 1 2', 'price←4 10 25', 'price×qty'], null)).toBe(false);
    expect(await checkParsons(cost, ['qty←3 1 2', 'price←4 10 25', 'price×qty'], () => Promise.reject(new Error('x')))).toBe(false);
  });
});

describe('APL parsons content', () => {
  const steps = regions.find((r) => r.id === 'apl')!.levels.flatMap((l) =>
    l.steps.flatMap((s, i) => (s.type === 'parsons' ? [{ id: `${l.id}#${i}`, s }] : [])));
  for (const { id, s } of steps) {
    it(`${id} runs and prints what the prompt promises`, () => {
      const r = runApl(s.lines.join('\n') + (s.harness ? `\n${s.harness}` : ''));
      expect(r.stderr).toBe('');
      expect(r.stdout.trim()).not.toBe('');
      // "prints `X`" / ": `X`." at the end: a single promised value must be the whole output
      const promised = /(?:prints?|:) `([^`]+)`\.?$/.exec(s.prompt.trim())?.[1];
      if (promised) expect(r.stdout.trim()).toBe(promised);
    });
  }
});
