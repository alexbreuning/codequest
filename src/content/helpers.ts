// Small builders that keep lesson files short. Quiz and predict options are shuffled on screen,
// so the right answer is always written first.
import type { Level, Step } from './schema';

export const L = (...lines: string[]) => lines.join('\n');

export const learn = (title: string, text: string, code?: string): Step => ({ type: 'learn', title, text, code });

/** "What does this print?" — `right` is the exact output. */
export const predict = (code: string, right: string, wrong: string[], explain?: string, prompt?: string): Step =>
  ({ type: 'predict', code, options: [right, ...wrong], answer: 0, explain, prompt });

export const quiz = (prompt: string, right: string, wrong: string[], explain?: string, code?: string): Step =>
  ({ type: 'quiz', prompt, code, options: [right, ...wrong], answer: 0, explain });

/** Each blank lists its accepted answers (a plain string means one answer). */
export const fill = (prompt: string, template: string, blanks: (string | string[])[], explain?: string): Step =>
  ({ type: 'fill', prompt, template, blanks: blanks.map((b) => (Array.isArray(b) ? b : [b])), explain });

/** `harness` is appended when the program is run to compare a reordered answer's output. */
export const parsons = (prompt: string, lines: string[], distractors?: string[], explain?: string, harness?: string): Step =>
  ({ type: 'parsons', prompt, lines, distractors, explain, harness });

export const code = (c: { prompt: string; starter?: string; expected: string; solution: string; hint?: string; harness?: string; explain?: string }): Step =>
  ({ type: 'code', starter: '', ...c });

export const level = (id: string, title: string, blurb: string, steps: Step[], boss = false): Level =>
  ({ id, title, blurb, steps, ...(boss ? { boss: true } : {}) });
