// APL chapter 2: the everyday toolkit of primitive functions.
import { L, code, fill, learn, level, parsons, predict, quiz } from '../helpers';

export default [
  level('apl-11', 'More Arithmetic', 'Residue, power, logs, floor and ceiling', [
    learn('Residue and magnitude', 'Dyadic `|` is **residue**, the remainder of a division. The divisor goes on the **left**: `3|10` is the remainder of 10÷3.\n\nMonadic `|` is the absolute value.', L('      3|10 11 12', '1 2 0', '      |¯4 2 ¯7', '4 2 7')),
    predict('2|1 2 3 4 5', '1 0 1 0 1', ['0 1 0 1 0', '2 4', '1 1 1 1 1'], '`2|n` is 1 for odd numbers and 0 for even ones.'),
    learn('Power and logarithm', '`*` is **power**: `2*10` is 1024. `⍟` is its inverse, the **logarithm**: `2⍟1024` is 10.\n\nMonadic `⌊` and `⌈` round down and up.', L('      2*3', '8', '      10⍟1000', '3', '      ⌊3.7 ¯1.2', '3 ¯2', '      ⌈3.2', '4')),
    predict('2*⍳5', '2 4 8 16 32', ['1 4 9 16 25', '2 4 6 8 10', '32'], 'Two to the power of each of 1…5.'),
    quiz('Which expression gives the **remainder** of 17 divided by 5?', '`5|17`', ['`17|5`', '`17÷5`', '`⌊17÷5`'], 'Residue takes the divisor on the left.'),
    predict('⌊10÷3', '3', ['3.333333333', '4', '1'], '10÷3 is 3.33…, and `⌊` rounds it down.'),
    fill('Square every number: the result should be `1 4 9 16`.', '(⍳4)___2', ['*'], '`x*2` raises x to the power 2.'),
    code({ prompt: 'Print the **absolute value** of each number in `¯3 5 ¯8 0`.', starter: '¯3 5 ¯8 0', expected: '3 5 8 0', solution: '|¯3 5 ¯8 0', hint: 'Monadic `|`.' }),
  ]),

  level('apl-12', 'True and False', 'Comparisons and Boolean logic', [
    learn('Booleans are numbers', 'Comparisons return **1** for true and **0** for false: `= ≠ < ≤ > ≥`. Because they are plain numbers, you can add them up to **count**.', L('      3 < 1 5 3 7', '0 1 0 1', '      +/ 3 < 1 5 3 7', '2')),
    predict('5 = 1 5 3 5', '0 1 0 1', ['1 0 1 0', '2', '1'], 'Each item is compared with 5.'),
    learn('And, or, not', '`∧` is **and**, `∨` is **or**, monadic `~` is **not**. `⍲` (nand) and `⍱` (nor) are their opposites.', L('      1 1 0 0 ∧ 1 0 1 0', '1 0 0 0', '      1 1 0 0 ∨ 1 0 1 0', '1 1 1 0', '      ~1 0 1', '0 1 0')),
    predict('~0 0 1', '1 1 0', ['0 0 1', '0 1 1', '1'], '`~` flips each bit.'),
    quiz('How do you count the items of `v` that are greater than 10?', '`+/v>10`', ['`≢v>10`', '`v>10`', '`⌈/v>10`'], '`v>10` gives 1s and 0s; summing them counts the 1s. `≢` would count every item.'),
    predict('(2|⍳6)∧(⍳6)>2', '0 0 1 0 1 0', ['1 0 1 0 1 0', '0 0 1 1 1 1', '0 1 0 1 0 1'], 'Odd numbers that are greater than 2: only 3 and 5.'),
    parsons('Count how many numbers in `v` lie between 10 and 20 (inclusive). It should print `3`.', ['v←4 12 20 25 10 9', 'inRange←(v≥10)∧v≤20', '+/inRange'], ['inRange←(v≥10)∨v≤20']),
    code({ prompt: 'How many numbers in `3 8 1 9 4 7` are **even**? Print the count (`2`).', expected: '2', solution: '+/0=2|3 8 1 9 4 7', hint: '`2|v` is 0 for even numbers. Compare with 0, then sum.' }),
  ]),

  level('apl-13', 'Membership & Match', 'Is it in there? Are they the same?', [
    learn('Membership', 'Dyadic `∊` asks, for each item on the left, **is it somewhere in the right argument?**', L("      3 7 9 ∊ 1 2 3 4 5", '1 0 0', "      'hello' ∊ 'aeiou'", '0 1 0 0 1')),
    predict("'banana'∊'an'", '0 1 1 1 1 1', ['1 0 0 0 0 0', '0 1 0 1 0 1', '1'], 'Every letter except the `b` is an `a` or an `n`.'),
    learn('Match and tally', '`≡` (**match**) compares two whole arrays and gives a single 1 or 0. `≢` dyadic is **not match**; monadic `≢` is the **tally**, the number of items.', L('      1 2 3 ≡ 1 2 3', '1', '      1 2 3 ≡ 1 2', '0', "      ≢'hello'", '5')),
    predict('1 2 3 = 1 2 3', '1 1 1', ['1', '3', '0'], '`=` compares item by item; `≡` would give a single 1.'),
    quiz('Which expression keeps only the vowels of `s`?', "`(s∊'aeiou')/s`", ["`s∊'aeiou'`", "`'aeiou'/s`", "`s/'aeiou'`"], 'The Boolean mask selects with `/`.'),
    predict("+/'mississippi'∊'s'", '4', ['1', '11', '2'], 'Four of the letters are `s`.'),
    fill('Is the word a palindrome? Complete the test.', "w←'level' ⋄ w___⌽w", ['≡'], 'A palindrome matches its own reverse.'),
    code({ prompt: "Remove every space from `'a b c d'` so it prints `abcd`.", starter: "s←'a b c d'", expected: 'abcd', solution: "s←'a b c d'\n(~s∊' ')/s", hint: "Build a mask of the characters that are **not** spaces with `~` and `∊`, then use `/`." }),
  ]),

  level('apl-14', 'Joining Arrays', 'Catenate, table and first-axis join', [
    learn('Catenate', '`,` joins two arrays end to end. A single item is extended as needed. Monadic `,` **ravels** an array into a vector.', L("      1 2,3 4 5", '1 2 3 4 5', "      'abc','!'", 'abc!', '      ,2 2⍴⍳4', '1 2 3 4')),
    predict('0,⍳3', '0 1 2 3', ['1 2 3 0', '0 1 2', '1 2 3'], '0 goes in front.'),
    learn('Catenate first', '`⍪` joins along the **first axis**: matrices get stacked on top of each other. Monadic `⍪` turns a vector into a one-column matrix.\n\nCareful: a vector has only one axis, so two vectors joined with `⍪` just make a longer vector.', L('      (2 2⍴1) ⍪ 9 9', '1 1', '1 1', '9 9', '      ⍪1 2 3', '1', '2', '3')),
    predict('⍴(2 3⍴0)⍪1 2 3', '3 3', ['2 6', '2 3', '6 3'], 'A row is added at the bottom.'),
    predict('⍴(2 3⍴0),1 2', '2 4', ['3 3', '2 5', '2 3'], 'Catenate on the last axis adds a column: `1 2` gives one item per row.'),
    quiz('What does `,` do with one argument, as in `,m`?', 'Ravels: lists every item as one vector', ['Joins m with itself', 'Counts the items', 'Turns m into a column'], 'Monadic `,` is ravel.'),
    fill("Wrap the word in brackets: the result should be `[apl]`.", "'['___'apl'___']'", [',', ','], 'Catenate three character vectors.'),
    code({ prompt: 'Put `1 2 3` on top of `10 20 30` as a **2-row matrix**.', expected: '1  2  3\n10 20 30', solution: '(1 3⍴1 2 3)⍪10 20 30', hint: 'Two vectors joined with `⍪` only make a longer vector. Make the first one a 1-row matrix with `1 3⍴`, then stack. (`2 3⍴` around the joined vector works too.)' }),
  ]),

  level('apl-15', 'Take and Drop', 'Slices from the front or the back', [
    learn('Take', '`n↑v` takes the first n items; a **negative** n takes from the end. Taking more than there are pads with zeros (or spaces for text).', L('      3↑10 20 30 40', '10 20 30', '      ¯2↑10 20 30 40', '30 40', "      5↑'ab'", 'ab   ')),
    predict('¯3↑⍳10', '8 9 10', ['1 2 3', '7 8 9 10', '10 9 8'], 'The last three items.'),
    learn('Drop', '`n↓v` removes the first n items; a negative n removes from the end.', L('      2↓10 20 30 40', '30 40', '      ¯1↓10 20 30 40', '10 20 30')),
    predict("1↓¯1↓'(hello)'", 'hello', ['(hello', 'hello)', 'ello'], 'Remove the last character, then the first.'),
    predict('6↑1 2 3', '1 2 3 0 0 0', ['1 2 3', '1 2 3 1 2 3', '6'], 'Overtaking pads with zeros.'),
    quiz('Which expression drops the **last** item of `v`?', '`¯1↓v`', ['`1↓v`', '`¯1↑v`', '`(≢v)↓v`'], 'A negative count works from the end.'),
    fill('Keep everything except the first 2 and the last 2 items of `⍳8`. The result is `3 4 5 6`.', '___↓___↓⍳8', [['2', '¯2'], ['¯2', '2']], 'Both drops are needed; the order does not matter.'),
    code({ prompt: "Print the first 3 characters of `'programming'` followed by its last 3 characters: `proing`.", starter: "w←'programming'", expected: 'proing', solution: "w←'programming'\n(3↑w),¯3↑w", hint: 'Catenate `3↑w` with `¯3↑w`. Parenthesise the left one.' }),
  ]),

  level('apl-16', 'Turn It Around', 'Reverse, rotate and transpose', [
    learn('Reverse and rotate', 'Monadic `⌽` reverses. Dyadic `⌽` **rotates**: `2⌽v` moves the first 2 items to the end. A negative count rotates the other way.', L('      ⌽1 2 3 4', '4 3 2 1', '      1⌽1 2 3 4', '2 3 4 1', '      ¯1⌽1 2 3 4', '4 1 2 3')),
    predict('2⌽⍳5', '3 4 5 1 2', ['4 5 1 2 3', '5 4 3 2 1', '1 2'], 'The first two items move to the end.'),
    learn('First axis and transpose', '`⊖` reverses or rotates along the **first** axis (the rows of a matrix), while `⌽` works along the last. `⍉` **transposes**: rows become columns.', L('      ⊖2 3⍴⍳6', '4 5 6', '1 2 3', '      ⍉2 3⍴⍳6', '1 4', '2 5', '3 6')),
    predict('⍴⍉3 5⍴0', '5 3', ['3 5', '15', '5 5'], 'Transposing swaps the shape.'),
    predict('⌽2 3⍴⍳6', '3 2 1\n6 5 4', ['4 5 6\n1 2 3', '6 5 4\n3 2 1', '1 4\n2 5\n3 6'], 'Each row is reversed.'),
    quiz('`v←1 2 3 4 5`. Which expression gives `5 1 2 3 4`?', '`¯1⌽v`', ['`1⌽v`', '`⌽v`', '`⊖v`'], 'Rotating by ¯1 brings the last item to the front.'),
    parsons('Print the matrix with its rows in reverse order and then transposed. It prints `4 1`, `5 2`, `6 3`.', ['m←2 3⍴⍳6', 'r←⊖m', '⍉r'], ['r←⌽m']),
    code({ prompt: "Caesar warm-up: rotate `'abcdef'` so it starts at `d`: `defabc`.", expected: 'defabc', solution: "3⌽'abcdef'", hint: 'Rotate left by 3.' }),
  ]),

  level('apl-17', 'Where Is It?', 'Index-of and where', [
    learn('Index of', '`v⍳x` finds the **position** of each item of x in v. Items that are missing get `1+≢v`, one past the end.', L("      'abcde'⍳'dab'", '4 1 2', '      10 20 30⍳20 99', '2 4')),
    predict("'hello'⍳'l'", '3', ['4', '3 4', '0'], 'Index-of returns the **first** match.'),
    learn('Where', 'Monadic `⍸` lists the positions of the 1s in a Boolean vector, so `⍸v>5` answers "at which positions is v greater than 5?"', L('      ⍸0 1 0 1 1', '2 4 5', '      v←3 8 1 9', '      ⍸v>5', '2 4')),
    predict("⍸'banana'='a'", '2 4 6', ['1 3 5', '3', '0 1 0 1 0 1'], 'The `a`s are at positions 2, 4 and 6.'),
    predict('1 2 3⍳5', '4', ['0', '3', '5'], '5 is not found, so the answer is 1 + the length.'),
    quiz('What is the difference between `v⍳x` and `⍸`?', '`⍳` finds where values are; `⍸` lists where a mask has 1s', ['They are the same', '`⍸` sorts the vector', '`⍳` only works on text'], 'Use `⍳` to look items up and `⍸` to turn a mask into positions.'),
    fill('Find the position of the largest number in `v`.', 'v←4 9 2 7 ⋄ v⍳___/v', ['⌈'], '`⌈/v` is the largest value; `⍳` finds where it is.'),
    code({ prompt: 'At which positions does `3 7 2 8 5 9` hold numbers **greater than 6**? Print `2 4 6`.', starter: 'v←3 7 2 8 5 9', expected: '2 4 6', solution: 'v←3 7 2 8 5 9\n⍸v>6', hint: 'Make a mask with `v>6`, then use `⍸`.' }),
  ]),

  level('apl-18', 'Set Functions', 'Unique, union, intersection and without', [
    learn('Unique', 'Monadic `∪` removes duplicates and keeps the first occurrence of each item, in order.', L('      ∪3 1 3 2 1', '3 1 2', "      ∪'mississippi'", 'misp')),
    predict("∪'hello world'", 'helo wrd', ['helowrd', 'hello world', 'dehlorw'], 'Each character appears once, in the order first seen. The space counts too.'),
    learn('Union, intersection, without', '`a∪b` adds the items of b that are not already in a. `a∩b` keeps the items of a that are also in b. Dyadic `~` is **without**: the items of a that are **not** in b.', L('      1 2 3∪3 4', '1 2 3 4', '      1 2 3 4∩2 4 6', '2 4', '      1 2 3 4~2 4', '1 3')),
    predict("'apple'~'p'", 'ale', ['app', 'apple', 'pp'], 'Every `p` is removed.'),
    predict('5 1 4∩4 5 9', '5 4', ['4 5', '5 1 4 9', '1'], 'The order follows the left argument.'),
    quiz('How many **different** values are there in `v`?', '`≢∪v`', ['`∪≢v`', '`+/∪v`', '`≢v`'], 'Remove duplicates, then count.'),
    fill('Letters of the alphabet that never appear in the sentence:', "s←'the quick brown fox' ⋄ (⎕C ⎕A)___s", ['~'], "`⎕C ⎕A` is the lowercase alphabet, and `~` removes every letter that occurs in s."),
    code({ prompt: "Print the letters that `'listen'` and `'silent'` share, in the order of `'listen'`, without duplicates: `listen`.", expected: 'listen', solution: "∪'listen'∩'silent'", hint: '`∩` keeps the shared letters; `∪` removes repeats.' }),
  ]),

  level('apl-19', 'Sorting', 'Grade up, grade down and sorting', [
    learn('Grade', '`⍋v` does not sort: it returns the **order** of the positions that would sort v. Index v with that order to sort it. `⍒` grades downward.', L('      ⍋30 10 20', '2 3 1', '      v←30 10 20', '      v[⍋v]', '10 20 30', '      v[⍒v]', '30 20 10')),
    predict('⍋5 2 9 1', '4 2 1 3', ['1 2 5 9', '3 1 4 2', '9 5 2 1'], 'The smallest item, 1, is at position 4; then 2 at position 2, and so on.'),
    predict("w←'grade' ⋄ w[⍋w]", 'adegr', ['rgeda', 'grade', '5 3 4 2 1'], 'Text sorts alphabetically.'),
    learn('Sort with a train', '`{⍵[⍋⍵]}` is the usual sorting function. Grading one vector and indexing **another** is handy: sort names by their scores.', L("      names←'ann' 'bob' 'cy'", '      scores←7 9 3', '      names[⍒scores]', ' bob  ann  cy')),
    quiz('Why does `⍋` return positions instead of sorted values?', 'So you can use the order on other arrays too', ['It is faster to print', 'APL cannot sort text', 'Positions are always shorter'], 'The grade of one array can reorder a parallel array.'),
    predict('v←4 8 1 9 2 ⋄ 3↑⍒v', '4 2 1', ['9 8 4', '1 2 3', '4 2 5'], 'The positions of the three largest values: 9 is at 4, 8 at 2, 4 at 1.'),
    fill('Sort `v` from largest to smallest.', 'v←3 1 2 ⋄ v[___v]', ['⍒'], 'Grade down gives the descending order.'),
    code({ prompt: 'Print the three **smallest** numbers of `8 3 9 1 7 2`, smallest first: `1 2 3`.', starter: 'v←8 3 9 1 7 2', expected: '1 2 3', solution: 'v←8 3 9 1 7 2\n3↑v[⍋v]', hint: 'Sort with `v[⍋v]`, then take 3.' }),
  ]),

  level('apl-20', 'Boss: The Toolkit Golem', 'Every primitive from this chapter', [
    predict('3|7 8 9 10', '1 2 0 1', ['2 1 0 2', '0 1 2 0', '7 8 9 10']),
    predict("+/'a'='banana'", '3', ['6', '1', '2']),
    predict('¯2↑⌽⍳5', '2 1', ['4 5', '5 4', '1 2']),
    quiz('Which expression removes the duplicates from `v` and sorts the rest?', '`{⍵[⍋⍵]}∪v`', ['`∪⍋v`', '`⍋∪v`', '`v[⍋v]`'], 'Unique first, then sort with the grade.'),
    code({ prompt: 'Print the **positions** of the vowels in `\'programming\'`: `3 6 9`.', expected: '3 6 9', solution: "⍸'programming'∊'aeiou'", hint: 'A membership mask, then `⍸`.' }),
    code({ prompt: 'Scores `7 3 9 5 9`: print how many scores are **above the average** (`3`).', starter: 's←7 3 9 5 9', expected: '3', solution: 's←7 3 9 5 9\n+/s>(+/s)÷≢s', hint: 'The average is `(+/s)÷≢s`. Compare, then sum the Booleans.' }),
    code({ prompt: "Print the **distinct** letters of `'abracadabra'` in alphabetical order: `abcdr`.", expected: 'abcdr', solution: "u←∪'abracadabra'\nu[⍋u]", hint: 'Unique first, then sort with `⍋`.' }),
  ], true),
];
