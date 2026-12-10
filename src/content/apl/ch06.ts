// APL chapter 6: the built-in operators.
import { L, code, fill, learn, level, predict, quiz } from '../helpers';

export default [
  level('apl-51', 'Each', 'Apply a function to every item', [
    learn('Each ¨', '`f¨` applies f to **each item** separately. It matters when the items are themselves arrays, because most functions would otherwise work on the whole thing.', L("      ≢'abc' 'de'", '2', "      ≢¨'abc' 'de'", '3 2', '      +/¨(1 2)(3 4 5)', '3 12')),
    predict("⌽¨'abc' 'xy'", ' cba  yx', [' xy  abc', 'yxcba', ' abc  xy'], 'Each word is reversed; the order of the words stays.'),
    predict('≢¨⍳¨3 2', '3 2', ['2', '5', '1 1'], 'Each number becomes its own ⍳ vector: `(1 2 3)(1 2)`. Their lengths are 3 and 2.'),
    learn('Dyadic each', 'With two arguments, `¨` pairs up the items. A single item is paired with every item on the other side.', L('      1 2 3↑¨⊂10 20 30', ' 10  10 20  10 20 30', "      'ab' 'cd',¨'!'", ' ab!  cd!')),
    quiz("Why is `≢'abc' 'de'` equal to 2?", 'There are two items (two words)', ['It counts the words with ≢¨', 'It counts characters but stops early', 'It is a mistake'], 'Without each, `≢` counts the items of the outer vector.'),
    predict('2↑¨(1 2 3)(4 5 6)', ' 1 2  4 5', ['1 2 3 4', '1 2', ' 1 2 3  4 5 6']),
    fill('The total of each group:', 'groups←(1 2)(3 4 5)(6) ⋄ +/___groups', ['¨'], 'It gives `3 12 6`.'),
    code({ prompt: "Print the **length of each word** in `'the cat sat on the mat'` (`3 3 3 2 3 3`).", expected: '3 3 3 2 3 3', solution: "≢¨' '(≠⊆⊢)'the cat sat on the mat'", hint: 'Split into words, then `≢¨`.' }),
  ]),

  level('apl-52', 'Commute', 'Swap or duplicate arguments with ⍨', [
    learn('Swap and selfie', '`a f⍨ b` means `b f a`: the arguments swap places. `f⍨ b` means `b f b`, which is called a **selfie**.', L('      3-⍨10', '7', '      ×⍨5', '25', '      ,⍨1 2', '1 2 1 2')),
    predict('2÷⍨10', '5', ['0.2', '20', '12']),
    predict('+⍨3 4', '6 8', ['7', '3 4 3 4', '9 16']),
    learn('Why swap?', 'Swapping lets the "main" data stay on the right, which reads well and avoids parentheses.', L('      (+/v)÷≢v←2 4 6', '4', '      2÷⍨+/2 4 6', '6')),
    quiz('What is `÷⍨2`?', '1 (2÷2)', ['0.5', '2', '4'], 'A selfie: the argument is used on both sides.'),
    predict("'abc'⍳⍨'cab'", '2 3 1', ['3 1 2', '1 2 3', '0'], "`'abc'⍳⍨'cab'` is `'cab'⍳'abc'`."),
    fill('Half of each number, with the data on the right:', '2___⍨4 6 8', ['÷'], '`2÷⍨v` is `v÷2`: `2 3 4`.'),
    code({ prompt: 'Square every number of `1 2 3 4` **using a selfie**.', expected: '1 4 9 16', solution: '×⍨1 2 3 4', hint: '`×⍨v` is `v×v`.' }),
  ]),

  level('apl-53', 'Bind and Compose', 'The jot ∘', [
    learn('Binding a value', '`value∘f` fixes the left argument of f, giving a new one-argument function. `f∘value` fixes the right argument.', L('      add1←1∘+', '      add1 5', '6', '      half←÷∘2', '      half 10', '5')),
    predict('(2∘*)3', '8', ['9', '6', '5'], '2*3.'),
    predict('(*∘2)3', '9', ['8', '6', '5'], '3*2.'),
    learn('Composing functions', '`f∘g` with two functions first applies g, then f: `(f∘g)⍵` is `f g ⍵`. Dyadically, `⍺ f∘g ⍵` is `⍺ f g ⍵`.', L('      (⌽∘⍳)5', '5 4 3 2 1', "      'abc'(,∘⌽)'xyz'", 'abczyx')),
    quiz('What is `(10∘-)3`?', '7', ['¯7', '13', '30'], '`10∘-` is "10 minus".'),
    predict('(-∘1)¨5 6', '4 5', ['¯4 ¯5', '6 7', '5 6'], '`-∘1` subtracts one.'),
    fill('A function that doubles: bind 2 to ×.', 'double←2___× ⋄ double 7', ['∘'], 'It gives 14.'),
    code({ prompt: 'Using `∘`, define `addTax←…` that multiplies by 1.2, then print `addTax 10 20` (`12 24`).', starter: 'addTax←×\naddTax 10 20', expected: '12 24', solution: 'addTax←×∘1.2\naddTax 10 20', hint: 'Bind the right argument: `×∘1.2`.' }),
  ]),

  level('apl-54', 'Atop and Over', 'Combine functions with ⍤ and ⍥', [
    learn('Atop ⍤', '`f⍤g` applies g, then f to the result. Dyadically: `⍺ f⍤g ⍵` is `f (⍺ g ⍵)`.', L('      3 (-⍤+) 4', '¯7', "      (≢⍤∪)'banana'", '3')),
    predict("(⌽⍤⍳)4", '4 3 2 1', ['1 2 3 4', '4', '⍳4']),
    predict('2 (×⍤+) ¯5', '¯1', ['¯3', '¯10', '3'], '`2+¯5` is ¯3, and its sign `×¯3` is ¯1.'),
    learn('Over ⍥', '`⍺ f⍥g ⍵` applies g to **both** arguments first, then combines them with f: `(g ⍺) f (g ⍵)`.', L("      'Hello' ≡⍥⎕C 'HELLO'", '1', '      ¯3 +⍥| 4', '7')),
    quiz("What does `a ≡⍥⎕C b` compare?", 'a and b after lowercasing both', ['Only a lowercased', 'a with the lowercase alphabet', 'The lengths'], 'Over applies ⎕C to both sides first.'),
    predict("'abc' =⍥≢ 'xyz'", '1', ['0', '0 0 0', '3'], 'Both lengths are 3.'),
    fill('Do two words have the same letters, regardless of order? Sort both, then match.', "'listen' ≡___{⍵[⍋⍵]} 'silent'", ['⍥'], 'Over sorts both words first; the result is 1.'),
    code({ prompt: "Compare `'Apl'` and `'APL'` ignoring case, using `⍥`. Print `1`.", expected: '1', solution: "'Apl' ≡⍥⎕C 'APL'", hint: '`≡⍥⎕C`' }),
  ]),

  level('apl-55', 'Rank', 'Apply a function to cells with ⍤k', [
    learn('Cells', '`f⍤1` applies f to each **row** (each rank-1 cell); `f⍤0` to each single item. It is like each, but for the rows of a matrix.', L('      m←2 3⍴⍳6', '      ⌽⍤1⊢m', '3 2 1', '6 5 4', '      +/⍤1⊢m', '6 15')),
    predict('{⍵[⍋⍵]}⍤1⊢2 3⍴3 1 2 9 7 8', '1 2 3\n7 8 9', ['1 2 3 7 8 9', '3 1 2\n9 7 8', '1 7\n2 8\n3 9'], 'Each row is sorted on its own.'),
    predict('≢⍤1⊢3 5⍴0', '5 5 5', ['3', '5', '15'], 'Each row has 5 items.'),
    learn('Why ⊢?', '`⍤1⊢m`: without `⊢`, the `1` and `m` would be read together as the operand. `⊢` separates the operand `1` from the argument.'),
    quiz('What does `f⍤1⊢m` do for a matrix m?', 'Applies f to each row', ['Applies f to each column', 'Applies f once to the whole matrix', 'Applies f to each item'], 'Rank 1 cells of a matrix are its rows.'),
    predict('(⌈/⍤1)2 2⍴4 1 2 9', '4 9', ['9', '4 2', '2 9'], 'The largest value in each row.'),
    fill('Reverse each row of a matrix.', 'm←2 3⍴⍳6 ⋄ ⌽⍤___⊢m', ['1'], 'Rank 1 means row by row.'),
    code({ prompt: 'For `m←3 3⍴5 1 4 2 8 3 9 6 7`, print the **range** (max minus min) of each row: `4 6 3`.', starter: 'm←3 3⍴5 1 4 2 8 3 9 6 7', expected: '4 6 3', solution: 'm←3 3⍴5 1 4 2 8 3 9 6 7\n{(⌈/⍵)-⌊/⍵}⍤1⊢m', hint: 'A dfn with `⍤1` sees one row at a time.' }),
  ]),

  level('apl-56', 'Power', 'Repeat a function with ⍣', [
    learn('f⍣n', '`f⍣n` applies f **n times**. `f⍣=` keeps applying f until the result stops changing (a **fixed point**).', L('      {⍵×2}⍣10⊢1', '1024', '      {⍵,+/¯2↑⍵}⍣5⊢1 1', '1 1 2 3 5 8 13')),
    predict('{⍵+⍵}⍣3⊢1', '8', ['3', '6', '2']),
    predict('(1∘⌽)⍣2⊢1 2 3 4', '3 4 1 2', ['2 3 4 1', '4 1 2 3', '1 2 3 4'], 'Rotating by 1 twice.'),
    learn('Until a condition', '`f⍣g` can also stop when g returns 1. `g` gets the new value as ⍺ and the old one as ⍵.', L('      {⍵×2}⍣{⍺>100}⊢1', '128', '      {1+÷⍵}⍣=1', '1.618033989')),
    quiz('What does `f⍣=` mean?', 'Repeat f until the result no longer changes', ['Apply f once and compare', 'Apply f twice', 'Apply f to equal items only'], 'It finds a fixed point.'),
    predict('{⌊⍵÷2}⍣{⍺<1}⊢50', '0', ['1', '25', '50'], 'Halve until the result drops below 1.'),
    fill('Apply the function 4 times.', '{⍵×3}___4⊢1', ['⍣'], 'It gives 81.'),
    code({ prompt: 'Use `⍣` to generate the first 10 **triangular numbers**: start from `,1` and keep appending `(≢⍵)+1+⊃⌽⍵`. Print `1 3 6 10 15 21 28 36 45 55`.', expected: '1 3 6 10 15 21 28 36 45 55', solution: '{⍵,(≢⍵)+1+⊃⌽⍵}⍣9⊢,1', hint: 'Start with `,1` and apply the step 9 times.' }),
  ]),

  level('apl-57', 'Key Revisited', 'Grouping one array by another', [
    learn('Dyadic key', '`keys f⌸ values` groups the values by their keys. For each distinct key, f gets the key as ⍺ and the **values** of that group as ⍵.', L("      'abab' {⍺,+/⍵}⌸ 1 2 3 4", 'a 4', 'b 6')),
    predict("'xyxx'{+/⍵}⌸10 20 30 40", '80 20', ['100', '10 20 30 40', '30 70'], 'x: 10+30+40, y: 20.'),
    predict('1 2 1 2{≢⍵}⌸5 6 7 8', '2 2', ['4', '1 2', '5 6']),
    learn('Monadic key, again', 'Monadic `f⌸v` groups v by itself and gives f the **positions**. That is how you count with `{≢⍵}⌸`.', L("      {⍺,≢⍵}⌸'hello'", 'h 1', 'e 1', 'l 2', 'o 1')),
    quiz('In `keys {…}⌸ values`, what is ⍵ inside the function?', 'The values whose key is ⍺', ['All values', 'The positions of the key', 'The number of keys'], 'With a left argument, ⍵ holds the values of the group.'),
    predict("'aab'{⌈/⍵}⌸3 9 4", '9 4', ['9', '3 9 4', '4 9']),
    fill('Average value per group.', "g←'xyx' ⋄ v←4 6 8 ⋄ g {(+/⍵)÷≢⍵}___ v", ['⌸'], 'x: 6, y: 6.'),
    code({ prompt: "Shops `'ABAC'` sold the amounts `5 3 7 2`. Print the **total per shop**, in order of first appearance: `12 3 2`.", expected: '12 3 2', solution: "'ABAC'{+/⍵}⌸5 3 7 2", hint: 'Dyadic key with `{+/⍵}`.' }),
  ]),

  level('apl-58', 'At', 'Change selected items with @', [
    learn('@ recap', '`new@where⊢data` replaces items. "where" can be positions or a function giving a mask; "new" can be values or a function applied to the selected items.', L('      0@2 4⊢1 2 3 4 5', '1 0 3 0 5', '      -@(>∘2)⊢1 2 3 4', '1 2 ¯3 ¯4')),
    predict('(10×⊢)@(0=2|⊢)⊢1 2 3 4', '1 20 3 40', ['10 20 30 40', '1 2 3 4', '20 40'], 'Only the even numbers are multiplied.'),
    predict("'#'@1⊢'abc'", '#bc', ['abc', '#', 'ab#']),
    learn('Matrices', 'With a matrix, positions given as numbers select whole **rows**. A mask function works on single items.', L('      0@2⊢3 2⍴⍳6', '1 2', '0 0', '5 6', '      0@(>∘3)⊢2 3⍴⍳6', '1 2 3', '0 0 0')),
    quiz('What is the difference between `0@2` and `0@(=∘2)`?', 'The first replaces position 2; the second replaces items equal to 2', ['None', 'The first replaces items equal to 2', 'The second gives an error'], 'Numbers mean positions; a function means a mask.'),
    predict('0@(=∘2)⊢2 3 2 1', '0 3 0 1', ['2 0 2 1', '2 3 2 1', '0 0 0 0']),
    fill('Clamp: replace every negative number by 0.', '0@(<∘___)⊢3 ¯1 4 ¯5', ['0'], 'It gives `3 0 4 0`.'),
    code({ prompt: "Replace every vowel in `'functional'` by `'*'` using `@`.", expected: 'f*nct**n*l', solution: "'*'@{⍵∊'aeiou'}'functional'", hint: "The mask function is `{⍵∊'aeiou'}`." }),
  ]),

  level('apl-59', 'Scan Tricks', 'Running results with \\', [
    learn('Running totals and more', 'Scan `f\\` keeps every intermediate result of a reduction. Besides `+\\`, try `⌈\\` (running maximum) and `×\\`.', L('      +\\1 2 3 4', '1 3 6 10', '      ⌈\\3 1 4 1 5', '3 3 4 4 5', '      ×\\1 2 3 4', '1 2 6 24')),
    predict('⌊\\5 3 4 1 2', '5 3 3 1 1', ['1 1 1 1 1', '5 3 4 1 2', '1 2 3 4 5']),
    learn('Boolean scans', '`∨\\` turns everything on after the first 1. `∧\\` keeps only the leading run of 1s. `≠\\` flips between on and off at every 1, which is handy for text between quotes.', L('      ∨\\0 0 1 0 1', '0 0 1 1 1', '      ∧\\1 1 0 1 1', '1 1 0 0 0', '      ≠\\0 1 0 0 1 0', '0 1 1 1 0 0')),
    predict("+/∧\\' '=s←'   indented'", '3', ['11', '8', '1'], 'Counts the leading spaces.'),
    quiz('Which expression removes the **leading spaces** from s?', "`(∨\\' '≠s)/s`", ["`(' '≠s)/s`", "`(∧\\' '=s)/s`", "`1↓s`"], 'From the first non-space character onward, everything is kept.'),
    predict("(∨\\' '≠s)/s←'  hi there'", 'hi there', ['hithere', 'hi', 'there'], 'Only the leading spaces go; inner spaces stay.'),
    fill('Running balance from deposits and withdrawals.', '___\\100 ¯30 50 ¯20', ['+'], 'It gives `100 70 120 100`.'),
    code({ prompt: 'Temperatures `7 9 8 12 10 15`: print the **record high so far** for each day: `7 9 9 12 12 15`.', expected: '7 9 9 12 12 15', solution: '⌈\\7 9 8 12 10 15', hint: 'A running maximum.' }),
  ]),

  level('apl-60', 'Boss: The Operator Kraken', 'Each, commute, compose, rank, power and key', [
    predict('≢¨(1 2)(3 4 5)', '2 3', ['2', '5', '3 2']),
    predict('3-⍨10', '7', ['¯7', '30', '13']),
    predict('+/⍤1⊢2 2⍴1 2 3 4', '3 7', ['4 6', '10', '1 2 3 4']),
    quiz('Which operator repeats a function a fixed number of times?', '`⍣`', ['`¨`', '`⌸`', '`⍨`'], '`f⍣n` applies f n times.'),
    code({ prompt: 'Print the running **product** of `1 2 3 4 5` (factorials): `1 2 6 24 120`.', expected: '1 2 6 24 120', solution: '×\\1 2 3 4 5', hint: 'Scan with `×`.' }),
    code({ prompt: "Teams `'RBRRB'` scored `3 5 2 4 1`. Print each team’s **best score** (`4 5`).", expected: '4 5', solution: "'RBRRB'{⌈/⍵}⌸3 5 2 4 1", hint: 'Dyadic key with `{⌈/⍵}`.' }),
    code({ prompt: 'Starting from 27, apply the Collatz step (`⍵÷2` if even, else `1+3×⍵`) until you reach 1, using `⍣`. Print `1`.', expected: '1', solution: '{0=2|⍵:⍵÷2 ⋄ 1+3×⍵}⍣{⍺=1}⊢27', hint: '`⍣{⍺=1}` stops as soon as the new value is 1.' }),
  ], true),
];
