import { describe, expect, it } from 'vitest';
import { regions } from '../src/content';
import { validateRegion } from '../src/content/schema';
import { runApl } from '../src/runners/apl/apl';
import { outputMatches } from '../src/runners/runner';
import { SANDBOX_EXAMPLES } from '../src/content/sandbox-examples';

describe('lesson content', () => {
  for (const r of regions) {
    it(`${r.name} is well-formed`, () => {
      expect(validateRegion(r)).toEqual([]);
      expect(r.levels.at(-1)?.boss).toBe(true);
    });
  }
  it('level ids are unique across regions', () => {
    const ids = regions.flatMap((r) => r.levels.map((l) => l.id));
    expect(new Set(ids).size).toBe(ids.length);
  });
});

// APL runs in Node, so every APL answer and solution is checked against the real interpreter.
describe('APL content is correct', () => {
  const apl = regions.find((r) => r.id === 'apl')!;
  for (const level of apl.levels) {
    level.steps.forEach((s, i) => {
      if (s.type === 'predict') {
        it(`${level.id} #${i + 1} predict: ${s.code}`, () => {
          const r = runApl(s.code);
          expect(r.stderr).toBe('');
          expect(outputMatches(r.stdout, s.options[s.answer], true)).toBe(true);
          // No other option may also be right
          s.options.forEach((o, j) => { if (j !== s.answer) expect(outputMatches(r.stdout, o, true)).toBe(false); });
        });
      }
      if (s.type === 'code') {
        it(`${level.id} #${i + 1} solution passes`, () => {
          const prog = s.harness ? `${s.solution}\n${s.harness}` : s.solution;
          const r = runApl(prog);
          expect(r.stderr).toBe('');
          expect(outputMatches(r.stdout, s.expected, true)).toBe(true);
        });
        it(`${level.id} #${i + 1} starter does not already pass`, () => {
          const prog = s.harness ? `${s.starter}\n${s.harness}` : s.starter;
          const r = runApl(prog);
          expect(r.ok && outputMatches(r.stdout, s.expected, true)).toBe(false);
        });
      }
      if (s.type === 'fill') {
        it(`${level.id} #${i + 1} fill template runs with the first answers`, () => {
          let k = 0;
          const prog = s.template.replace(/___/g, () => s.blanks[k++][0]);
          expect(runApl(prog).stderr).toBe('');
        });
      }
      // Session-style examples: input lines are indented by 6 spaces, the output follows them.
      if (s.type === 'learn' && s.code && /^ {6}\S/m.test(s.code)) {
        it(`${level.id} #${i + 1} learn example matches the interpreter`, () => {
          const inputs: string[] = [];
          const outputs: string[] = [];
          for (const line of s.code!.split('\n')) {
            if (line.startsWith('      ')) inputs.push(line.slice(6));
            else outputs.push(line);
          }
          const r = runApl(inputs.join('\n'));
          expect(r.stderr).toBe('');
          expect(r.stdout.split('\n').map((l) => l.trim().replace(/\s+/g, ' ')).join('\n').trim())
            .toBe(outputs.map((l) => l.trim().replace(/\s+/g, ' ')).join('\n').trim());
        });
      }
      if (s.type === 'parsons') {
        it(`${level.id} #${i + 1} parsons solution runs`, () => {
          expect(runApl(s.lines.join('\n')).stderr).toBe('');
        });
      }
    });
  }
});

describe('APL sandbox examples', () => {
  for (const ex of SANDBOX_EXAMPLES.apl) {
    it(`${ex.title} runs and prints something`, () => {
      const r = runApl(ex.code);
      expect(r.stderr).toBe('');
      expect(r.stdout.trim()).not.toBe('');
    });
  }
});
