import type { LangId } from '../runners/runner';

/** A lesson is a list of steps. Each step type is one kind of mini-game. */
export type Step =
  /** A short explanation card (no answer). */
  | { type: 'learn'; title?: string; text: string; code?: string }
  /** Multiple choice. */
  | { type: 'quiz'; prompt: string; code?: string; options: string[]; answer: number; explain?: string }
  /** "What does this print?" — multiple choice of outputs. */
  | { type: 'predict'; prompt?: string; code: string; options: string[]; answer: number; explain?: string }
  /** Fill the ___ blanks in a code template. Each blank lists accepted answers. */
  | { type: 'fill'; prompt: string; template: string; blanks: string[][]; explain?: string }
  /** Put the lines in the right order (drag & drop or tap). */
  | { type: 'parsons'; prompt: string; lines: string[]; distractors?: string[]; harness?: string; explain?: string }
  /** Write real code; it is run and its output compared with `expected`. */
  | {
      type: 'code';
      prompt: string;
      starter: string;
      /** Appended after the learner's code before running (e.g. a `main` that calls their function). */
      harness?: string;
      expected: string;
      hint?: string;
      solution: string;
      explain?: string;
    };

export interface Level {
  id: string;
  title: string;
  /** One-line summary shown on the map. */
  blurb: string;
  boss?: boolean;
  steps: Step[];
}

/** A chapter is 10 levels; the 10th is its boss. */
export interface Chapter {
  title: string;
  blurb: string;
}

export const CHAPTER_SIZE = 10;

export interface Region {
  id: LangId;
  name: string;
  language: string;
  tagline: string;
  emoji: string;
  chapters: Chapter[];
  /** chapters[c] holds levels[c*10 … c*10+9] */
  levels: Level[];
}

/** Light validation so a typo in lesson content fails loudly in tests. */
export function validateRegion(r: Region): string[] {
  const problems: string[] = [];
  const ids = new Set<string>();
  if (r.levels.length !== r.chapters.length * CHAPTER_SIZE) problems.push(`${r.chapters.length} chapters need ${r.chapters.length * CHAPTER_SIZE} levels, found ${r.levels.length}`);
  r.levels.forEach((l, i) => {
    const shouldBeBoss = i % CHAPTER_SIZE === CHAPTER_SIZE - 1;
    if (!!l.boss !== shouldBeBoss) problems.push(`${l.id}: ${shouldBeBoss ? 'should be a boss' : 'should not be a boss'}`);
  });
  for (const l of r.levels) {
    if (ids.has(l.id)) problems.push(`duplicate level id ${l.id}`);
    ids.add(l.id);
    if (!l.steps.length) problems.push(`${l.id}: no steps`);
    l.steps.forEach((s, i) => {
      const where = `${l.id} step ${i + 1}`;
      if ((s.type === 'quiz' || s.type === 'predict') && (s.answer < 0 || s.answer >= s.options.length)) problems.push(`${where}: answer out of range`);
      if ((s.type === 'quiz' || s.type === 'predict') && new Set(s.options).size !== s.options.length) problems.push(`${where}: duplicate options`);
      if (s.type === 'fill') {
        const n = s.template.split('___').length - 1;
        if (n !== s.blanks.length) problems.push(`${where}: ${n} blanks in template but ${s.blanks.length} answers`);
      }
      if (s.type === 'parsons' && s.lines.length < 2) problems.push(`${where}: parsons needs 2+ lines`);
      if (s.type === 'parsons' && s.distractors?.some((d) => s.lines.includes(d))) problems.push(`${where}: a distractor is also a correct line`);
      if (s.type === 'fill' && s.blanks.some((b) => !b.length)) problems.push(`${where}: empty blank answer list`);
      if (s.type === 'code' && s.solution.trim() === s.starter.trim()) problems.push(`${where}: starter equals solution`);
    });
  }
  return problems;
}

/** Which chapter a level index belongs to. */
export const chapterOf = (levelIndex: number) => Math.floor(levelIndex / CHAPTER_SIZE);
