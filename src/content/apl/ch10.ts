// APL chapter 10: small projects that combine everything.
import { L, code, fill, learn, level, parsons, predict, quiz } from '../helpers';

export default [
  level('apl-91', 'FizzBuzz', 'The classic, the APL way', [
    learn('Guards for each number', 'A dfn with guards decides what to say for one number; `¨` applies it to all of them. Multiples of 15 must be checked **first**.', L("      fb←{0=15|⍵:'FizzBuzz' ⋄ 0=3|⍵:'Fizz' ⋄ 0=5|⍵:'Buzz' ⋄ ⍕⍵}", '      ⊃fb¨15', 'FizzBuzz', '      ∊fb¨9 10', 'FizzBuzz')),
    predict("{0=3|⍵:'Fizz' ⋄ ⍕⍵}¨3", 'Fizz', ['3', 'Fizz3', '0']),
    quiz('Why must the `15|` guard come first?', 'Otherwise 15 would stop at the `Fizz` guard', ['It is faster', 'Guards are tried from the bottom', '15 is not divisible by 3'], 'The first true guard wins.'),
    learn('One per row', 'The result of `fb¨⍳15` is a nested vector of texts. `↑` mixes it into a character matrix, which prints one entry per row.', L("      ↑'Fizz' '4' 'Buzz'", 'Fizz', '4', 'Buzz')),
    predict("+/0=3|⍳15", '5', ['3', '15', '4'], '3, 6, 9, 12 and 15.'),
    parsons('Print FizzBuzz for 1–15, one item per row.', ["fb←{0=15|⍵:'FizzBuzz' ⋄ 0=3|⍵:'Fizz' ⋄ 0=5|⍵:'Buzz' ⋄ ⍕⍵}", 'r←fb¨⍳15', '↑r'], ["fb←{0=3|⍵:'Fizz' ⋄ 0=15|⍵:'FizzBuzz' ⋄ 0=5|⍵:'Buzz' ⋄ ⍕⍵}"]),
    code({ prompt: 'Print FizzBuzz for 1 to 15, **one entry per row**.', expected: '1\n2\nFizz\n4\nBuzz\nFizz\n7\n8\nFizz\nBuzz\n11\nFizz\n13\n14\nFizzBuzz', solution: "fb←{0=15|⍵:'FizzBuzz' ⋄ 0=3|⍵:'Fizz' ⋄ 0=5|⍵:'Buzz' ⋄ ⍕⍵}\n↑fb¨⍳15", hint: 'A guard dfn applied with `¨`, then `↑` to put each entry on its own row.' }),
  ]),

  level('apl-92', 'Anagrams', 'Same letters, different order', [
    learn('Sorted letters', 'Two words are anagrams when their **sorted letters** match.', L("      key←{⍵[⍋⍵]}", "      key 'listen'", 'eilnst', "      'listen' ≡⍥key 'silent'", '1')),
    predict("{⍵[⍋⍵]}'cab'", 'abc', ['cab', 'bac', '3 1 2']),
    predict("'abc'≡⍥{⍵[⍋⍵]}'cba'", '1', ['0', 'abc', '3']),
    learn('Counting groups', 'Key on the sorted words groups anagrams together.', L("      w←'listen' 'silent' 'google' 'enlist'", "      ({⍵[⍋⍵]}¨w){≢⍵}⌸w", '3 1')),
    quiz('Why sort the letters?', 'Anagrams become identical after sorting', ['Sorting removes duplicates', 'To count the letters', 'Words must be sorted to compare them'], 'Sorting gives every anagram the same key.'),
    predict("+/'evil'∘{⍺≡⍥{⍵[⍋⍵]}⍵}¨'vile' 'live' 'veil' 'love'", '3', ['4', '1', '0'], '`love` has an o, not an i.'),
    fill('Are the two words anagrams?', "'night'≡___{⍵[⍋⍵]}'thing'", ['⍥'], 'Over sorts both: 1.'),
    code({ prompt: "Which words in `'stop' 'pots' 'tops' 'spot' 'post' 'stoop'` are **not** anagrams of `'stop'`? Print it: `stoop`.", starter: "w←'stop' 'pots' 'tops' 'spot' 'post' 'stoop'", expected: 'stoop', solution: "w←'stop' 'pots' 'tops' 'spot' 'post' 'stoop'\nk←{⍵[⍋⍵]}\n∊(~(⊂k 'stop')≡¨k¨w)/w", hint: 'Compare each sorted word with the sorted `stop` using `≡¨`, then keep the mismatches.' }),
  ]),

  level('apl-93', 'Caesar Cipher', 'Shift letters around the alphabet', [
    learn('Shifting', 'Find each letter in `⎕A`, add the shift, wrap around with `26|`, and index back into the alphabet. The `¯1+` and `1+` convert between APL positions (1–26) and 0–25.', L("      ⎕A[1+26|3+¯1+⎕A⍳'HELLO']", 'KHOOR', "      ⎕A[1+26|¯3+¯1+⎕A⍳'KHOOR']", 'HELLO')),
    predict("⎕A[1+26|1+¯1+⎕A⍳'HAL']", 'IBM', ['GZK', 'HAL', 'IBN']),
    predict("⎕A[1+26|1+¯1+⎕A⍳'Z']", 'A', ['Z', 'B', '[']),
    learn('Leave other characters alone', 'Only shift the characters that **are** letters: use `@` with a membership mask.', L("      caesar←{⎕A[1+26|⍺+¯1+⎕A⍳⍵]}", "      3∘caesar@(∊∘⎕A)⊢'HI THERE!'", 'KL WKHUH!')),
    quiz("What is `26|` for?", 'It wraps positions past Z back to the start', ['It counts letters', 'It converts to uppercase', 'It removes spaces'], 'Residue keeps the shifted positions in 0–25.'),
    predict("⎕A[1+26|13+¯1+⎕A⍳'URYYB']", 'HELLO', ['URYYB', 'HRYYB', 'ABCDE'], 'ROT13 is its own inverse.'),
    fill('Decode by shifting back by 3.', "⎕A[1+26|___+¯1+⎕A⍳'DSO']", ['¯3'], 'It gives `APL`.'),
    code({ prompt: "Encode `'ATTACK AT DAWN'` with a shift of 5, leaving spaces alone: `FYYFHP FY IFBS`.", expected: 'FYYFHP FY IFBS', solution: "caesar←{⎕A[1+26|⍺+¯1+⎕A⍳⍵]}\n5∘caesar@(∊∘⎕A)⊢'ATTACK AT DAWN'", hint: 'Write the shifting dfn, bind the shift with `5∘`, and apply it with `@` to the letters only.' }),
  ]),

  level('apl-94', 'Pascal’s Triangle', 'Binomials and the power operator', [
    learn('Next row', 'Each row of Pascal’s triangle comes from the previous one: add it to a shifted copy of itself.', L('      {(0,⍵)+⍵,0}1 2 1', '1 3 3 1', '      {(0,⍵)+⍵,0}⍣4⊢1', '1 4 6 4 1')),
    predict('{(0,⍵)+⍵,0}1 1', '1 2 1', ['1 1 0', '2 2', '1 1 1']),
    learn('Binomial coefficients', '`k!n` is "n choose k". The whole row n is `(0,⍳n)!n`.', L('      2!4', '6', '      (0,⍳4)!4', '1 4 6 4 1')),
    predict('(0,⍳3)!3', '1 3 3 1', ['3 3 1', '1 3 3', '0 1 2 3']),
    quiz('What is the sum of row n of Pascal’s triangle?', '`2*n`', ['`n*2`', '`!n`', '`n`'], 'Each row sums to a power of 2.'),
    predict('+/(0,⍳5)!5', '32', ['25', '120', '15']),
    fill('Row 6 of the triangle with the power operator.', '{(0,⍵)+⍵,0}___6⊢1', ['⍣'], 'It gives `1 6 15 20 15 6 1`.'),
    code({ prompt: 'Print the first 5 rows of Pascal’s triangle as a matrix, padded with zeros (row k has k numbers).', expected: '1 0 0 0 0\n1 1 0 0 0\n1 2 1 0 0\n1 3 3 1 0\n1 4 6 4 1', solution: '↑{(0,⍳⍵)!⍵}¨0,⍳4', hint: 'Build each row with `(0,⍳n)!n` for n from 0 to 4, then mix them.' }),
  ]),

  level('apl-95', 'Collatz', 'Hailstone sequences', [
    learn('The rule', 'If n is even, halve it; otherwise take 3n+1. The sequence seems to always reach 1.', L('      step←{0=2|⍵:⍵÷2 ⋄ 1+3×⍵}', '      step¨6 3 10', '3 10 5')),
    predict('{0=2|⍵:⍵÷2 ⋄ 1+3×⍵}¨5 16', '16 8', ['2.5 8', '16 49', '5 16']),
    learn('Collecting the sequence', 'Keep appending the next step to a vector until the last item is 1.', L('      step←{0=2|⍵:⍵÷2 ⋄ 1+3×⍵}', '      {⍵,step⊃⌽⍵}⍣{1=⊃⌽⍺}⊢6', '6 3 10 5 16 8 4 2 1')),
    predict('step←{0=2|⍵:⍵÷2 ⋄ 1+3×⍵} ⋄ ≢{⍵,step⊃⌽⍵}⍣{1=⊃⌽⍺}⊢3', '8', ['7', '3', '16'], '3 10 5 16 8 4 2 1.'),
    quiz('In `f⍣{1=⊃⌽⍺}`, what is ⍺ in the condition?', 'The newest result', ['The previous result', 'The original argument', 'A counter'], 'The condition gets the new value as ⍺ and the old one as ⍵.'),
    predict('step←{0=2|⍵:⍵÷2 ⋄ 1+3×⍵} ⋄ ⌈/{⍵,step⊃⌽⍵}⍣{1=⊃⌽⍺}⊢7', '52', ['22', '7', '17'], 'Starting at 7 the sequence peaks at 52.'),
    fill('Stop when the latest value is 1.', 'step←{0=2|⍵:⍵÷2 ⋄ 1+3×⍵} ⋄ {⍵,step⊃⌽⍵}⍣{1=___⌽⍺}⊢4', ['⊃'], 'It gives `4 2 1`.'),
    code({ prompt: 'Which starting number from 1 to 10 has the **longest** Collatz sequence? Print it (`9`).', expected: '9', solution: "step←{0=2|⍵:⍵÷2 ⋄ 1+3×⍵}\nlen←{≢{⍵,step⊃⌽⍵}⍣{1=⊃⌽⍺}⊢⍵}\nn←1↓⍳10\nn[⊃⍒len¨n]", hint: 'Write `len` for one start value, apply it to 2–10 with `¨` (1 is already at 1), and pick the start with the largest length.' }),
  ]),

  level('apl-96', 'Balanced Brackets', 'Running depth with +\\', [
    learn('Depth', 'Count +1 for every `(` and −1 for every `)`. The running sum is the **nesting depth**. A string is balanced when the depth never goes below 0 and ends at 0.', L("      s←'(()())'", "      +\\('('=s)-')'=s", '1 2 1 2 1 0')),
    predict("+\\('('=s)-')'=s←'())('", '1 0 ¯1 0', ['1 0 1 0', '0 0 0 0', '1 2 1 2']),
    learn('The test', 'Combine both conditions.', L("      bal←{d←+\\('('=⍵)-')'=⍵ ⋄ (0=⊃⌽d)∧∧/d≥0}", "      bal¨'(())' '())(' '(()'", '1 0 0')),
    predict("⌈/+\\('('=s)-')'=s←'((a)(b(c)))'", '3', ['2', '4', '11'], 'The deepest nesting level.'),
    quiz("Why is `'())('` unbalanced although it has as many `(` as `)`?", 'The depth drops below 0 at the third character', ['It ends at depth 1', 'It has letters', 'It is balanced'], 'A `)` without a matching `(` before it.'),
    predict("bal←{d←+\\('('=⍵)-')'=⍵ ⋄ (0=⊃⌽d)∧∧/d≥0} ⋄ bal ''", '1', ['0', '', 'DOMAIN ERROR'], 'The empty string is balanced: `⊃⌽⍬` is 0 and `∧/⍬` is 1.'),
    fill('Running depth of the brackets.', "s←'(())' ⋄ ___\\('('=s)-')'=s", ['+'], 'It gives `1 2 1 0`.'),
    code({ prompt: "Write `bal←{…}` for **square** brackets and print `bal '[[]][]'` (`1`).", starter: "bal←{\n  ⍵\n}\nbal '[[]][]'", expected: '1', solution: "bal←{\n  d←+\\('['=⍵)-']'=⍵\n  (0=⊃⌽d)∧∧/d≥0\n}\nbal '[[]][]'", hint: 'Same as the round-bracket version, with `[` and `]`.' }),
  ]),

  level('apl-97', 'Word Frequency', 'Count the words of a text', [
    learn('Split and count', 'Lowercase, split into words, then count each distinct word with key.', L("      t←'The cat and the hat'", "      w←' '(≠⊆⊢)⎕C t", '      ≢∪w', '4', '      {≢⍵}⌸w', '2 1 1 1')),
    predict("≢∪' '(≠⊆⊢)'a b a c a'", '3', ['5', '2', '1']),
    predict("{≢⍵}⌸' '(≠⊆⊢)'x y x'", '2 1', ['1 2', '3', '2']),
    learn('The most common word', 'Pair the distinct words with their counts and pick the one with the largest count.', L("      w←' '(≠⊆⊢)'to be or not to be'", '      ⊃(∪w)[⍒{≢⍵}⌸w]', 'to')),
    quiz('Why lowercase the text first?', 'So that "The" and "the" count as the same word', ['Key only works on lowercase', 'To remove punctuation', 'It is not needed'], 'Otherwise the capitalised word is a different item.'),
    predict("w←' '(≠⊆⊢)'b a b' ⋄ ∊(∪w)[⍒{≢⍵}⌸w]", 'ba', ['ab', 'b', 'bab']),
    fill('Number of different words.', "w←' '(≠⊆⊢)'up up and away' ⋄ ≢___w", ['∪'], 'It gives 3.'),
    code({ prompt: "Print how many times the word `'the'` appears in `'The sun and the moon and the stars'`, ignoring case (`3`).", expected: '3', solution: "w←' '(≠⊆⊢)⎕C 'The sun and the moon and the stars'\n+/w≡¨⊂'the'", hint: "Lowercase and split, then compare each word with `⊂'the'` using `≡¨`." }),
  ]),

  level('apl-98', 'Game of Life', 'A cellular automaton with rotations', [
    learn('Counting neighbours', 'Rotating the board by −1, 0 and 1 in both directions and adding the 9 copies counts each cell **plus** its 8 neighbours.', L('      m←5 5⍴0 ⋄ m[2 3 4;3]←1', '      n←⊃+/,¯1 0 1∘.{⍺⊖⍵⌽m}¯1 0 1', '      n[3;]', '0 3 3 3 0')),
    predict('m←3 3⍴0 ⋄ m[2;2]←1 ⋄ ⊃+/,¯1 0 1∘.{⍺⊖⍵⌽m}¯1 0 1', '1 1 1\n1 1 1\n1 1 1', ['0 0 0\n0 1 0\n0 0 0', '9', '8 8 8\n8 1 8\n8 8 8'], 'With wrap-around, the single live cell is in every 3×3 neighbourhood.'),
    learn('The rule', 'With the count n including the cell itself, a cell lives in the next step if `n=3` (a birth, or a live cell with 2 neighbours), or if it is alive and `n=4` (3 neighbours). As one expression: `(n=3)∨m∧n=4`.'),
    quiz('Why does the rule use 3 and 4 rather than 2 and 3?', 'The count includes the cell itself', ['APL counts from 1', 'Rotations double count', 'It is a different game'], 'An alive cell with 2 or 3 neighbours has a total of 3 or 4.'),
    predict('n←3 3⍴3 4 2 4 1 3 0 0 3 ⋄ m←3 3⍴1 1 1 0 0 0 0 0 0 ⋄ (n=3)∨m∧n=4', '1 1 0\n0 0 1\n0 0 1', ['1 1 1\n0 0 0\n0 0 0', '0 1 0\n1 0 1\n0 0 1', '1 0 0\n0 0 1\n0 0 1']),
    parsons('One step of the game for the board m.', ['m←5 5⍴0 ⋄ m[2 3 4;3]←1', 'n←⊃+/,¯1 0 1∘.{⍺⊖⍵⌽m}¯1 0 1', '(n=3)∨m∧n=4'], ['(n=2)∨m∧n=3']),
    fill('Count the live cells after the step.', 'm←5 5⍴0 ⋄ m[2 3 4;3]←1 ⋄ n←⊃+/,¯1 0 1∘.{⍺⊖⍵⌽m}¯1 0 1 ⋄ +/,(n=3)∨m∧n=___', ['4'], 'The blinker still has 3 cells.'),
    code({ prompt: 'A vertical **blinker** sits in column 3 of a 5×5 board. Print the board after one step: it becomes horizontal.', starter: 'm←5 5⍴0\nm[2 3 4;3]←1\nm', expected: '0 0 0 0 0\n0 0 0 0 0\n0 1 1 1 0\n0 0 0 0 0\n0 0 0 0 0', solution: 'm←5 5⍴0\nm[2 3 4;3]←1\nn←⊃+/,¯1 0 1∘.{⍺⊖⍵⌽m}¯1 0 1\n(n=3)∨m∧n=4', hint: 'Count with the rotations, then apply `(n=3)∨m∧n=4`.' }),
  ]),

  level('apl-99', 'Roman Numerals', 'Decode MCMXCIV', [
    learn('Letter values', 'Look up each letter’s value. A letter **smaller than the one after it** is subtracted instead of added (the I in IV).', L("      s←'MCMXCIV'", "      v←1000 500 100 50 10 5 1['MDCLXVI'⍳s]", '      v', '1000 100 1000 10 100 1 5')),
    predict("1000 500 100 50 10 5 1['MDCLXVI'⍳'XVI']", '10 5 1', ['16', '1 5 10', 'XVI']),
    learn('Signs', 'Compare each value with the next one (`1↓v,0` shifts left), then turn the comparison into +1 or −1.', L('      v←10 1 5', '      v<1↓v,0', '0 1 0', '      +/v×1-2×v<1↓v,0', '14')),
    predict('v←1 10 ⋄ +/v×1-2×v<1↓v,0', '9', ['11', '10', '1']),
    quiz('Why append 0 in `1↓v,0`?', 'So the last letter has something to compare with, and is always added', ['To make it longer', 'Because ⎕IO is 0', 'To remove the first letter'], 'Nothing is smaller than 0, so the last value counts positively.'),
    predict("rom←{v←1000 500 100 50 10 5 1['MDCLXVI'⍳⍵] ⋄ +/v×1-2×v<1↓v,0} ⋄ rom 'XLII'", '42', ['62', '40', '52']),
    fill('Complete the decoder.', "rom←{v←1000 500 100 50 10 5 1['MDCLXVI'⍳⍵] ⋄ +/v×1-2×v___1↓v,0} ⋄ rom 'IX'", ['<'], 'It gives 9.'),
    code({ prompt: "Write `rom←{…}` and print `rom¨'MCMXCIV' 'MMXXIV'` (`1994 2024`).", starter: "rom←{\n  ⍵\n}\nrom¨'MCMXCIV' 'MMXXIV'", expected: '1994 2024', solution: "rom←{\n  v←1000 500 100 50 10 5 1['MDCLXVI'⍳⍵]\n  +/v×1-2×v<1↓v,0\n}\nrom¨'MCMXCIV' 'MMXXIV'", hint: 'Look up the values, then add or subtract each one depending on the next.' }),
  ]),

  level('apl-100', 'Final Boss: The APL Titan', 'Everything you have learned', [
    predict('+/⍳100', '5050', ['100', '5000', '10100']),
    predict("≢' '(≠⊆⊢)'array programming is fun'", '4', ['3', '24', '1']),
    predict('(+/÷≢)⍳9', '5', ['45', '9', '4.5']),
    quiz('Which expression is the identity matrix of size n?', '`(⍳n)∘.=⍳n`', ['`n n⍴1`', '`⍳n n`', '`(⍳n)∘.×⍳n`'], 'Ones exactly where row = column.'),
    code({ prompt: 'Print the multiples of 7 up to 50 whose **digit sum is even**: `28 35 42`.', expected: '28 35 42', solution: "n←⍳50\nd←+/¨⍎¨¨⍕¨n\n((0=7|n)∧0=2|d)/n", hint: 'Two masks: `0=7|n` and an even digit sum (`+/¨⍎¨¨⍕¨n`). Combine with `∧`.' }),
    code({ prompt: "Print the **second most common** letter of `'mississippi'` (`s` and `i` tie for first with 4; `p` comes next): `p`.", expected: 'p', solution: "s←'mississippi'\nu←∪s\n(u[⍒{≢⍵}⌸s])[3]", hint: 'Sort the distinct letters by count (downward). The first two are the tied `i` and `s`; the third is `p`.' }),
    code({ prompt: 'Print a 5×5 matrix with 1s on **both diagonals** and 0s elsewhere.', expected: '1 0 0 0 1\n0 1 0 1 0\n0 0 1 0 0\n0 1 0 1 0\n1 0 0 0 1', solution: 'i←⍳5\n(i∘.=i)∨i∘.=⌽i', hint: 'The main diagonal is `i∘.=i`; the other one is `i∘.=⌽i`. Combine with `∨`.' }),
  ], true),
];
