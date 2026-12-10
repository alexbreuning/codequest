// Chapters 2-10. Each chapter file exports 10 levels; the last one is the boss.
import type { Chapter, Level } from '../schema';

import ch02 from './ch02';
import ch03 from './ch03';
import ch04 from './ch04';
import ch05 from './ch05';
import ch06 from './ch06';
import ch07 from './ch07';
import ch08 from './ch08';
import ch09 from './ch09';
import ch10 from './ch10';

const parts: Level[][] = [ch02, ch03, ch04, ch05, ch06, ch07, ch08, ch09, ch10];

const ALL: Chapter[] = [
  { title: 'Base Camp', blurb: 'First glyphs, reduce, dfns and trains' },
  { title: 'The Toolkit', blurb: 'Logic, take and drop, rotate, search and sort' },
  { title: 'Text Trail', blurb: 'Characters, case, splitting and formatting' },
  { title: 'Matrix Ridge', blurb: 'Two dimensions, axes and products' },
  { title: 'Dfn Gorge', blurb: 'Guards, recursion and your own operators' },
  { title: 'Operator Pass', blurb: 'Each, compose, rank, power, key and at' },
  { title: 'Nested Glacier', blurb: 'Enclose, pick, partition and depth' },
  { title: 'Tacit Cliffs', blurb: 'Trains and point-free style' },
  { title: 'Idiom Caves', blurb: 'Classic APL idioms and algorithms' },
  { title: 'The Summit', blurb: 'Put everything together' },
];

/** Only chapters that have been written are shown. */
export const chapters = ALL.slice(0, 1 + parts.length);
export const laterLevels = parts.flat();
