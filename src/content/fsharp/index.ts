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
  { title: 'The Docks', blurb: 'Values, functions, lists and types' },
  { title: 'Value Wharf', blurb: 'Types, formatting, strings, arrays and sequences' },
  { title: 'Collection Cove', blurb: 'The List, Map, Set and Seq modules' },
  { title: 'Function Reef', blurb: 'Currying, composition, recursion and closures' },
  { title: 'Pattern Lagoon', blurb: 'Patterns, guards and active patterns' },
  { title: 'Type Shipyard', blurb: 'Records, unions, Option, Result and members' },
  { title: 'Engine Room', blurb: 'Mutable state, loops, collections and exceptions' },
  { title: 'Expression Bay', blurb: 'Sequence and computation expressions' },
  { title: 'Data Cargo', blurb: 'Text processing and data wrangling' },
  { title: 'Open Sea', blurb: 'Put everything together' },
];

/** Only chapters that have been written are shown. */
export const chapters = ALL.slice(0, 1 + parts.length);
export const laterLevels = parts.flat();
