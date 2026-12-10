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
  { title: 'The Grove', blurb: 'Functions, lists, patterns and types' },
  { title: 'Type Meadow', blurb: 'Types, tuples, strings and classes' },
  { title: 'Recursion Roots', blurb: 'Recursion and the list toolkit' },
  { title: 'Higher Branches', blurb: 'Functions as values, folds and composition' },
  { title: 'Data Thicket', blurb: 'Algebraic data types, trees, Maybe and Either' },
  { title: 'Class Canopy', blurb: 'Type classes, Functor, Monoid and Applicative' },
  { title: 'Monad Marsh', blurb: 'IO, Maybe, Either and list monads, and State' },
  { title: 'Structure Woods', blurb: 'Lookup tables, search trees, text and graphs' },
  { title: 'Lazy River', blurb: 'Laziness, infinite data and efficiency' },
  { title: 'Elder Heights', blurb: 'Put everything together' },
];

/** Only chapters that have been written are shown. */
export const chapters = ALL.slice(0, 1 + parts.length);
export const laterLevels = parts.flat();
