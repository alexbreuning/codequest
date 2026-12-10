// APL chapter 9: classic idioms.
import { L, code, fill, learn, level, predict, quiz } from '../helpers';

export default [
  level('apl-81', 'Pairwise', 'N-wise reduction: neighbours and windows', [
    learn('N-wise reduce', '`n f/v` reduces every **window** of n neighbouring items. `2-/` subtracts neighbours, `3+/` gives moving sums of three.', L('      2+/1 2 3 4', '3 5 7', '      3+/1 2 3 4 5', '6 9 12', '      2-/1 4 9 16', '¯3 ¯5 ¯7')),
    predict('2×/1 2 3 4', '2 6 12', ['24', '1 2 6 24', '2 3 4']),
    predict('2-⍨/1 4 9 16', '3 5 7', ['¯3 ¯5 ¯7', '15', '1 4 9']),
    learn('Ups and downs', 'Comparing neighbours tells you where a sequence rises or falls.', L('      2</3 5 4 8', '1 0 1', '      +/2</3 5 4 8', '2')),
    quiz('How many items does `3+/v` have when v has 10 items?', '8', ['10', '7', '3'], 'There are n−k+1 windows of size k.'),
    predict('(3+/v)÷3⊣v←3 6 9 12', '6 9', ['18 27', '7.5', '3 6 9 12'], 'Moving averages of three.'),
    fill('Is the vector sorted ascending? Check every neighbour pair.', '∧/2___/1 3 3 7', ['≤'], 'Every pair must be in order: 1.'),
    code({ prompt: 'Daily readings `10 12 11 15 20 18`: print the **change from the previous day** (`2 ¯1 4 5 ¯2`).', expected: '2 ¯1 4 5 ¯2', solution: '2-⍨/10 12 11 15 20 18', hint: '`2-/` gives previous minus next; swap with `⍨`.' }),
  ]),

  level('apl-82', 'Histograms', 'Counting into bins and drawing bars', [
    learn('Counting values', 'An outer product with `=` against the possible values, summed, counts how often each value occurs, including values that never occur.', L('      v←1 3 3 2 3 1', '      +/(⍳4)∘.=v', '2 1 3 0')),
    predict('+/(⍳3)∘.=2 2 3', '0 2 1', ['2 1', '1 2 3', '3']),
    learn('Text bars', 'Reshape a star by each count to draw bars, then mix them into a matrix.', L("      ↑3 1 2⍴¨'*'", '***', '*', '**')),
    predict("≢¨3 0 2⍴¨'#'", '3 0 2', ['5', '3 2', '1 1 1']),
    quiz('Why use `(⍳4)∘.=v` instead of `{≢⍵}⌸v`?', 'It also gives 0 for values that never occur, in a fixed order', ['It is the only way', '⌸ cannot count numbers', 'It sorts v'], 'Key only knows the values that appear, in order of appearance.'),
    predict('⌈/+/(⍳6)∘.=4 6 4 1 4', '3', ['4', '6', '5'], 'The most frequent value occurs 3 times.'),
    fill('Count the dice rolls for each face 1–6.', 'rolls←3 6 3 1 ⋄ +/(⍳6)∘.___rolls', ['='], 'It gives `1 0 2 0 0 1`.'),
    code({ prompt: "Draw a bar chart of the counts `2 4 1` with `'*'`, one bar per row.", expected: '**\n****\n*', solution: "↑2 4 1⍴¨'*'", hint: "Reshape `'*'` by each count with `⍴¨`, then mix with `↑`." }),
  ]),

  level('apl-83', 'Primes', 'Several ways to find primes', [
    learn('Without products', 'Every number from 2 to n that is **not** a product of two such numbers is prime.', L('      n←1↓⍳20', '      n~,n∘.×n', '2 3 5 7 11 13 17 19')),
    predict('n←1↓⍳10 ⋄ n~,n∘.×n', '2 3 5 7', ['4 6 8 9 10', '2 3 5 7 9', '1 2 3 5 7']),
    learn('A prime test', 'A number is prime when it has exactly two divisors.', L('      prime←{2=+/0=⍵|⍨⍳⍵}', '      prime¨7 9 11', '1 0 1')),
    predict('{2=+/0=⍵|⍨⍳⍵}¨1 2 4', '0 1 0', ['1 1 0', '0 0 0', '1 1 1'], '1 has only one divisor; 2 is prime; 4 has three.'),
    quiz('What does `0=⍵|⍨⍳⍵` give?', 'A mask of the divisors of ⍵', ['The primes up to ⍵', 'The remainders', 'The multiples of ⍵'], '`(⍳⍵)|⍵` is the remainder of ⍵ divided by 1, 2, …, ⍵.'),
    predict('+/{2=+/0=⍵|⍨⍳⍵}¨⍳30', '10', ['30', '15', '9'], 'There are 10 primes up to 30.'),
    fill('The prime factors of 60 are the primes that divide it.', 'p←2 3 5 7 11 ⋄ (0=p|60)___p', ['/'], 'It gives `2 3 5`.'),
    code({ prompt: 'Print the **sum of all primes below 50** (`328`).', expected: '328', solution: 'n←1↓⍳49\n+/n~,n∘.×n', hint: 'Use the "not a product" trick with `n←1↓⍳49`, then sum.' }),
  ]),

  level('apl-84', 'Encode and Decode', 'Number bases with ⊥ and ⊤', [
    learn('Decode ⊥', '`base⊥digits` evaluates digits in a base. With a vector of bases it handles mixed units, like hours, minutes and seconds.', L('      2⊥1 0 1 1', '11', '      10⊥4 0 9 6', '4096', '      24 60 60⊥1 2 3', '3723')),
    predict('2⊥1 1 1 1', '15', ['4', '1111', '16']),
    learn('Encode ⊤', '`bases⊤n` is the inverse: it splits n into digits for the given bases. Use as many 2s as bits you want.', L('      2 2 2 2⊤5', '0 1 0 1', '      (8⍴2)⊤200', '1 1 0 0 1 0 0 0', '      24 60 60⊤3723', '1 2 3')),
    predict('0 60⊤135', '2 15', ['135 0', '2 25', '15 2'], '135 minutes are 2 hours and 15 minutes. The leading 0 takes everything left over.'),
    quiz('What is `16⊥15 15`?', '255', ['30', '1515', 'FF'], '15×16+15.'),
    predict('+/(10⍴2)⊤1023', '10', ['1023', '9', '1'], '1023 is ten 1-bits in binary.'),
    fill('Convert seconds into minutes and seconds.', '0 60___200', ['⊤'], 'It gives `3 20`.'),
    code({ prompt: 'How many **1-bits** does 2024 have in binary? Print the count (`7`).', expected: '7', solution: '+/(16⍴2)⊤2024', hint: 'Encode with enough 2s, then sum the bits.' }),
  ]),

  level('apl-85', 'Digits', 'Taking numbers apart', [
    learn('Two ways to get digits', '`⍎¨⍕n` formats the number and executes each character. `(k⍴10)⊤n` uses encode and pads with zeros to k digits.', L('      ⍎¨⍕2048', '2 0 4 8', '      (6⍴10)⊤2048', '0 0 2 0 4 8')),
    predict('⍎¨⍕305', '3 0 5', ['305', '8', '5 0 3']),
    predict('+/⍎¨⍕2*10', '7', ['1024', '10', '4'], '1+0+2+4.'),
    learn('Back to a number', 'Decode with base 10 turns digits back into a number.', L('      10⊥⌽1 2 3', '321')),
    quiz('Which expression reverses the digits of 1234 as a number?', '`10⊥⌽⍎¨⍕1234`', ['`⌽1234`', '`10⊤⌽1234`', '`⍕⌽1234`'], 'Digits, reverse, decode.'),
    predict('{⍵≡⌽⍵}⍎¨⍕12321', '1', ['0', '12321', '5']),
    fill('The product of the digits of 234.', '×/⍎¨___234', ['⍕'], 'It gives 24.'),
    code({ prompt: "An **Armstrong number** equals the sum of its digits, each raised to the number of digits. Check 153 (3 digits: 1+125+27) and print `1`.", expected: '1', solution: 'n←153\nd←⍎¨⍕n\nn=+/d*≢d', hint: 'Digits with `⍎¨⍕`, raise to `≢d`, sum and compare.' }),
  ]),

  level('apl-86', 'Interval Index', 'Bins and grades with dyadic ⍸', [
    learn('Which interval?', '`cutoffs⍸values` tells, for each value, **how many cutoffs** are at or below it. With sorted cutoffs that is the number of the interval it falls in.', L('      0 50 70 90⍸45 75 95', '1 3 4', '      10 20 30⍸5', '0')),
    predict('1 10 100⍸50 7 100', '2 1 3', ['3 2 1', '1 2 3', '2 2 3']),
    learn('Letter grades', 'Use the interval number to index a string of labels.', L("      'FDCBA'[0 60 70 80 90⍸55 72 91]", 'FCA')),
    predict("'LMH'[0 10 20⍸4 15 25]", 'LMH', ['HML', 'LLM', 'MHH']),
    quiz('What does `0 18 65⍸age` give for age 30?', '2', ['1', '3', '30'], '0 and 18 are at or below 30, so it lies in interval 2.'),
    predict('+/1=0 18 65⍸3 12 40 70', '2', ['1', '3', '4'], 'Two children (interval 1).'),
    fill('Label each temperature as cold, mild or hot.', "('cold' 'mild' 'hot')[0 10 25___8 18 30]", ['⍸'], 'Interval index gives `1 2 3`.'),
    code({ prompt: "Scores `45 92 67 88`: print their grade letters using the cutoffs `0 50 75 90` and the labels `'FCBA'` (`FACB`).", expected: 'FACB', solution: "'FCBA'[0 50 75 90⍸45 92 67 88]", hint: 'Index the labels with the interval numbers.' }),
  ]),

  level('apl-87', 'Run-Length Encoding', 'Runs, boundaries and lengths', [
    learn('Finding runs', 'A run starts wherever an item differs from the one before. `1,2≠/v` marks those starts; partitioned enclose cuts the runs.', L("      v←'aaabccdd'", '      1,2≠/v', '1 0 0 1 1 0 1 0', '      ≢¨(1,2≠/v)⊂v', '3 1 2 2')),
    predict('1,2≠/1 1 2 2 2 3', '1 0 1 0 0 1', ['0 1 0 0 1', '1 1 1', '1 0 1 1 0 1']),
    predict("⊃¨(1,2≠/v)⊂v←'aaabcc'", 'abc', ['aaabcc', 'a b c', '3 1 2']),
    learn('Encode', 'Pair each run’s character with its length.', L("      v←'aaabcc'", "      r←(1,2≠/v)⊂v", "      ∊(⍕¨≢¨r),¨⊃¨r", '3a1b2c')),
    quiz('Why is `1,` needed in `1,2≠/v`?', 'The first item always starts a run', ['To make the lengths add up', 'It removes the first item', 'It is not needed'], '`2≠/v` has one item fewer; the first position starts the first run.'),
    predict('⌈/≢¨(1,2≠/v)⊂v←1 1 0 0 0 1', '3', ['2', '6', '1'], 'The longest run.'),
    fill('Decode a run-length pair list: repeat each character.', "∊3 1 2___¨'abc'", ['⍴'], '`3 1 2⍴¨\'abc\'` gives `aaabcc`.'),
    code({ prompt: "Compress `'wwwwbbbw'` into `4w3b1w`.", expected: '4w3b1w', solution: "v←'wwwwbbbw'\nr←(1,2≠/v)⊂v\n∊(⍕¨≢¨r),¨⊃¨r", hint: 'Cut the runs, then join each length (as text) with its character.' }),
  ]),

  level('apl-88', 'Uniqueness', 'Nub sieve, duplicates and mode', [
    learn('Nub sieve', 'Monadic `≠` marks the **first occurrence** of each item. `(≠v)/v` is the same as `∪v`, and `~≠v` marks repeats.', L('      ≠3 1 3 2 1', '1 1 0 1 0', '      (~≠v)/v←3 1 3 2 1', '3 1')),
    predict("≠'hello'", '1 1 1 0 1', ['1 1 0 0 1', '0 0 0 1 0', '1 1 1 1 1']),
    predict('+/~≠1 2 2 3 3 3', '3', ['2', '6', '1'], 'Three items repeat an earlier one.'),
    learn('Mode', 'The most frequent item: count each distinct item with key, then pick the one with the largest count.', L('      v←4 1 4 2 4 1', '      (∪v)[⊃⍒{≢⍵}⌸v]', '4')),
    quiz('How do you test whether a vector has **any** duplicates?', '`(≢v)≠≢∪v`', ['`∨/≠v`', '`≢∪v`', '`v≡∪v`'], 'If removing duplicates makes it shorter, there were some. (`v≢∪v` works too; `v≡∪v` is the opposite test.)'),
    predict("s←'abracadabra' ⋄ (∪s)[⊃⍒{≢⍵}⌸s]", 'a', ['b', 'r', 'c']),
    fill('Items that occur more than once, each listed once.', 'v←1 2 2 3 3 3 ⋄ ∪(~___v)/v', ['≠'], 'It gives `2 3`.'),
    code({ prompt: "Print the letters of `'programming'` that occur **more than once**, each listed once, in the order they repeat: `rmg`.", expected: 'rmg', solution: "s←'programming'\n∪(~≠s)/s", hint: '`~≠s` marks the repeats; take those letters and remove duplicates.' }),
  ]),

  level('apl-89', 'Search Tricks', 'Found, first, last and all', [
    learn('Found or not', '`⍳` returns one past the end for missing items, so `(≢v)≥v⍳x` tells whether x was found. `∊` says the same more directly.', L('      v←10 20 30', '      v⍳20 99', '2 4', '      20 99∊v', '1 0')),
    predict("'abc'⍳'cz'", '3 4', ['3 0', '3', '2 3']),
    learn('First and last', '`⊃⍸mask` is the first position where a mask is 1, and `⊃⌽⍸mask` the last.', L('      v←5 8 2 9 3', '      ⊃⍸v>6', '2', '      ⊃⌽⍸v>6', '4')),
    predict('⊃⍸0 0 1 1 0', '3', ['4', '1', '2']),
    quiz("What does `v⍳v` tell you about each item?", 'The position of its first occurrence', ['Its rank', 'How often it occurs', 'Its last occurrence'], 'Comparing `v⍳v` with `⍳≢v` gives the nub sieve.'),
    predict('(⍳≢v)=v⍳v←7 8 7 9', '1 1 0 1', ['1 0 1 0', '0 0 1 0', '1 2 1 4']),
    fill('Position of the last space in the text.', "s←'a b c' ⋄ ⊃⌽___s=' '", ['⍸'], 'It gives 4.'),
    code({ prompt: "Print the text **after the last** `/` in `'docs/apl/idioms.txt'`: `idioms.txt`.", expected: 'idioms.txt', solution: "s←'docs/apl/idioms.txt'\n(⊃⌽⍸s='/')↓s", hint: 'Find the last slash position and drop that many characters.' }),
  ]),

  level('apl-90', 'Boss: The Idiom Sphinx', 'Riddles in a single line', [
    predict('2+/1 1 1 1', '2 2 2', ['4', '1 2 3 4', '2 2']),
    predict('2⊥1 0 0', '4', ['100', '1', '8']),
    predict('0 10 20⍸15', '2', ['1', '3', '15']),
    quiz('Which idiom gives the run starts of v?', '`1,2≠/v`', ['`2=/v`', '`≠v`', '`1↓v`'], 'A run starts where an item differs from its predecessor.'),
    code({ prompt: 'Print the number of **inversions** of `3 1 2`: pairs i<j with v[i]>v[j] (`2`).', starter: 'v←3 1 2', expected: '2', solution: 'v←3 1 2\n+/,(∘.<⍨⍳≢v)∧v∘.>v', hint: 'Outer products: `(⍳n)∘.<⍳n` marks i<j; `v∘.>v` marks v[i]>v[j].' }),
    code({ prompt: 'The longest run of equal items in `1 1 0 1 1 1 0 0`: print its length (`3`).', expected: '3', solution: 'v←1 1 0 1 1 1 0 0\n⌈/≢¨(1,2≠/v)⊂v', hint: 'Cut the runs, measure, take the maximum.' }),
    code({ prompt: 'Convert the time `7384` seconds into hours, minutes and seconds: `2 3 4`.', expected: '2 3 4', solution: '24 60 60⊤7384', hint: 'Encode with `24 60 60`.' }),
  ], true),
];
