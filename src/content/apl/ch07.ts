// APL chapter 7: nested arrays.
import { L, code, fill, learn, level, parsons, predict, quiz } from '../helpers';

export default [
  level('apl-61', 'Boxes Inside Boxes', 'Nested vectors, enclose and depth', [
    learn('Nested arrays', 'An item of an array can itself be an array. `(1 2)(3 4 5)` is a vector of **two** items, each a vector. `≡` tells the **depth**: 0 for a single number, 1 for a simple vector, 2 for a vector of vectors.', L('      ≢(1 2)(3 4 5)', '2', '      ≡5', '0', '      ≡1 2 3', '1', '      ≡(1 2)(3 4 5)', '2')),
    predict("≢'ab' 'cde' 'f'", '3', ['6', '2', '1']),
    learn('Enclose', 'Monadic `⊂` wraps an array into a single item (a **scalar**). It lets you treat a whole vector as one thing.', L('      ≢1 2 3', '3', '      ≢⊂1 2 3', '1', '      ≡⊂1 2 3', '2')),
    predict('≢(⊂1 2 3),⊂4 5', '2', ['5', '3', '1'], 'Two enclosed vectors joined: two items.'),
    quiz('What is the depth of `\'abc\'`?', '1', ['0', '3', '2'], 'A simple vector of characters has depth 1.'),
    predict('≡(1 2)(3 (4 5))', '3', ['2', '1', '4'], 'The deepest item, `4 5`, sits three levels down.'),
    fill('Make a 1-item vector that holds the whole word.', "w←___'hello' ⋄ ≢w", [['⊂', ',⊂']], 'Enclosed, the word counts as one item.'),
    code({ prompt: "How many **words** and how many **characters** are in `'red' 'green' 'blue'`? Print both: `3 12`.", starter: "w←'red' 'green' 'blue'", expected: '3 12', solution: "w←'red' 'green' 'blue'\n(≢w),+/≢¨w", hint: '`≢w` counts the words; `+/≢¨w` sums their lengths.' }),
  ]),

  level('apl-62', 'Strands', 'Writing nested arrays directly', [
    learn('Strand notation', 'Writing arrays next to each other, with parentheses where needed, builds a vector of them. A string in quotes is already one item.', L("      ≢'one' 'two'", '2', '      ≢1 (2 3) 4', '3', "      ≢¨1 (2 3) 4", '1 2 1')),
    predict('≢(1 2 3)(4 5)6', '3', ['6', '2', '1']),
    predict("⊃⌽'first' 'last'", 'last', ['tsal', 'first', 'l'], '`⌽` reverses the order of the items; `⊃` takes the first one.'),
    learn('One-item strands', "A single word in quotes is a simple vector, not a nested one. To get a 1-item nested vector, write `,⊂'word'`.", L("      ≢'hello'", '5', "      ≢,⊂'hello'", '1')),
    quiz("What is `'a' 'b'`?", "The same simple vector as `'ab'`", ['A nested vector of two strings', 'A 2×1 matrix', 'A SYNTAX ERROR'], "`'a'` is a single character (a scalar), so the strand is just two characters."),
    predict("'a' 'b'≡'ab'", '1', ['0', 'ab', '2'], "Single characters in quotes are scalars, so `'a' 'b'` is just the vector `'ab'`."),
    fill('Make a 1-item list holding the word, so that `≢` gives 1.', "w←___'hello' ⋄ ≢w", [[',⊂', '1⍴⊂']], 'Enclose it, then ravel the scalar into a 1-item vector.'),
    code({ prompt: "Build the nested vector `'apl' 'is' 'fun'` and print the words joined **without** spaces: `aplisfun`.", expected: 'aplisfun', solution: "∊'apl' 'is' 'fun'", hint: '`∊` flattens.' }),
  ]),

  level('apl-63', 'First and Pick', 'Getting items out with ⊃', [
    learn('First and pick', "Monadic `⊃` gives the **first item**, already opened. Dyadic `i⊃v` picks item i. A vector of indices **reaches** deeper: `2 1⊃v` picks item 1 of item 2.", L("      ⊃'apple' 'kiwi'", 'apple', "      2⊃'apple' 'kiwi'", 'kiwi', "      2 1⊃'apple' 'kiwi'", 'k')),
    predict("3⊃'a' 'bc' 'def'", 'def', ['d', 'c', 'a bc def']),
    predict('⊃⊃(1 2)(3 4)', '1', ['1 2', '3', '1 3']),
    learn('Pick versus index', "Indexing with brackets keeps items **enclosed**: `v[2]` is a 1-item vector holding the item. Pick `2⊃v` gives the item itself.", L("      v←'apple' 'kiwi'", '      ≡v[2]', '2', '      ≡2⊃v', '1')),
    quiz("What does `2 3⊃'apple' 'kiwi'` give?", "`w` (the 3rd letter of the 2nd word)", ['`p`', '`kiwi`', 'an INDEX ERROR'], 'Reach indexing: item 2, then item 3 inside it.'),
    predict("≢⊃⌽'one' 'three'", '5', ['2', '3', '1'], 'The last word is `three`.'),
    fill('Pick the second word.', "w←'alpha' 'beta' 'gamma' ⋄ 2___w", ['⊃'], 'It gives `beta`.'),
    code({ prompt: "From `d←('ann' 31)('bob' 25)`, print **bob’s age** (`25`) with a reach pick.", starter: "d←('ann' 31)('bob' 25)", expected: '25', solution: "d←('ann' 31)('bob' 25)\n2 2⊃d", hint: 'The second record, then its second item.' }),
  ]),

  level('apl-64', 'Looking Up Words', 'Enclose to search and join whole items', [
    learn('Search for a whole item', "`⍳` and `∊` compare **items**. To look up a whole word, enclose it so it counts as one item.", L("      names←'ann' 'bob' 'cy'", "      names⍳⊂'bob'", '2', "      (⊂'cy')∊names", '1')),
    predict("'red' 'green' 'blue'⍳⊂'blue'", '3', ['4', '1', '3 4']),
    predict("(⊂'pink')∊'red' 'green'", '0', ['1', '0 0 0 0', '2']),
    learn('Appending a whole item', "To append a word to a list of words, enclose it, or `,` would join its letters one by one.", L("      w←'a' 'bb'", "      ≢w,⊂'ccc'", '3', "      ≢w,'ccc'", '5')),
    quiz("Why is `≢w,'ccc'` 5 when w has 2 items?", 'Without ⊂, the 3 letters are added as 3 separate items', ['Because ⍴ counts characters', 'It is a bug', 'Because of strand notation'], 'Enclose the word to add it as one item.'),
    predict("('x' 'yy' 'zzz')⍳'yy' 'q'", '2 4', ['2 0', '1 3', '2']),
    fill("Add the word to the list as a single item.", "w←'one' 'two' ⋄ w←w,___'three' ⋄ ≢w", ['⊂'], 'Now w has 3 items.'),
    code({ prompt: "Given `fruit←'apple' 'kiwi' 'plum'` and `price←3 1 2`, print the price of `'plum'` (`2`).", starter: "fruit←'apple' 'kiwi' 'plum'\nprice←3 1 2", expected: '2', solution: "fruit←'apple' 'kiwi' 'plum'\nprice←3 1 2\nprice[fruit⍳⊂'plum']", hint: "`fruit⍳⊂'plum'` gives its position." }),
  ]),

  level('apl-65', 'Cutting Up', 'Partitioned enclose: start new pieces', [
    learn('Dyadic ⊂', '`mask⊂v` starts a **new piece** at every 1 in the mask. Unlike `⊆`, nothing is dropped after the first piece starts.', L('      1 0 1 0 0⊂⍳5', ' 1 2  3 4 5 ', "      ≢¨1 0 0 1 0⊂'abcde'", '3 2')),
    predict('≢1 1 1⊂7 8 9', '3', ['1', '9', '2'], 'Every item starts its own piece.'),
    predict('≢¨1 0 0 0 1 0⊂⍳6', '4 2', ['1 1', '2 4', '6']),
    learn('Cut before a marker', "A typical use: cut a sentence before every capital letter, or a list before every 0.", L("      s←'HelloWorldAgain'", '      ≢¨(s∊⎕A)⊂s', '5 5 5')),
    quiz('What is the difference between `⊆` and dyadic `⊂`?', '`⊂` starts pieces at 1s and keeps everything after; `⊆` keeps only runs of 1s', ['None', '`⊆` starts new pieces at every 1', '`⊂` drops items under 0s'], 'The separators survive with `⊂` but not with `⊆`.'),
    predict("⊃⌽(s∊⎕A)⊂s←'MyVarName'", 'Name', ['My', 'MyVarName', 'N'], 'The last piece.'),
    fill('Cut the list in front of every 0.', 'v←0 3 4 0 5 ⋄ (v___0)⊂v', ['='], 'Pieces `0 3 4` and `0 5`.'),
    code({ prompt: "Split the camel-case name `'parseJsonFile'` in front of each capital and print the number of pieces (`3`).", expected: '3', solution: "s←'parseJsonFile'\n≢(1,1↓s∊⎕A)⊂s", hint: 'The first piece starts at position 1 even though `p` is lowercase: put a 1 in front of the mask.' }),
  ]),

  level('apl-66', 'Pervasion', 'Scalar functions go all the way down', [
    learn('Pervasive functions', 'Scalar functions like `+ × ⌈ =` **pervade**: they reach into nested arrays and work on every simple item, keeping the structure.', L('      ≡10+(1 2)(3 4)', '2', '      ∊10+(1 2)(3 4)', '11 12 13 14', '      ∊(1 2)(3 4)×10 100', '10 20 300 400')),
    predict('∊(1 2)(3 4)+100 200', '101 102 203 204', ['101 202 103 204', '301 302 303 304', '104 106'], 'The first item gets 100, the second 200.'),
    learn('Non-pervasive functions', 'Structural functions such as `⌽ ⍴ ≢ ↑` work on the **outer** array. Use `¨` to apply them inside.', L("      ⊃⌽'ab' 'cd'", 'cd', "      ⊃⌽¨'ab' 'cd'", 'ba')),
    predict('⊃⌽(1 2 3)(4 5 6)', '4 5 6', ['3 2 1', '6 5 4', '1 2 3']),
    quiz('Which of these is pervasive?', '`×`', ['`⌽`', '`⍴`', '`↑`'], 'Arithmetic and comparisons pervade; structural functions do not.'),
    predict("+/∊'ab' 'c'='b'", '1', ['0', '2', '3'], "`=` reaches into the words; only one `b`."),
    fill('Square every number in a nested array.', 'v←(1 2)(3 4 5) ⋄ ∊v___2', ['*'], '`*` pervades: `1 4 9 16 25`.'),
    code({ prompt: 'Add 1 to every number in `(1 2)(3 (4 5))` and print the flat result: `2 3 4 5 6`.', expected: '2 3 4 5 6', solution: '∊1+(1 2)(3 (4 5))', hint: '`+` reaches every number; `∊` flattens.' }),
  ]),

  level('apl-67', 'Flatten', 'Enlist, mix and ravel each', [
    learn('Enlist', 'Monadic `∊` lists every simple item of a nested array, at any depth, as one simple vector.', L('      ∊(1 2)(3 (4 5))', '1 2 3 4 5', "      ∊'ab' ('c' 'de')", 'abcde')),
    predict('≢∊(1 2)(3 4 5)', '5', ['2', '3', '1']),
    learn('Recursive flatten', 'Enlist is so handy that writing it yourself is a good recursion exercise. It needs the depth test `≡`.', L('      flat←{1≥≡⍵:,⍵ ⋄ ⊃,/∇¨⍵}', '      flat (1 2)(3 (4 5))', '1 2 3 4 5')),
    quiz('What is the depth of the result of `∊`?', '1 (a simple vector)', ['0', 'The same as the argument', '2'], 'Everything is flattened.'),
    predict("+/∊(1 2)(3 (4 5))", '15', ['3', '10', '7'], 'The flat sum of all numbers.'),
    predict('≡∊(1 (2 (3 (4))))', '1', ['4', '3', '0']),
    fill('Count every number in the nested array.', 'v←(1 2)(3 (4 5 6)) ⋄ ≢___v', ['∊'], 'Flatten, then count: 6.'),
    code({ prompt: 'Print the **largest number** anywhere in `(3 9)(1 (12 4))(7)`: `12`.', expected: '12', solution: '⌈/∊(3 9)(1 (12 4))(7)', hint: 'Flatten with `∊`, then `⌈/`.' }),
  ]),

  level('apl-68', 'Records', 'Parallel vectors and nested records', [
    learn('Parallel vectors', 'A simple way to store records is one vector per field, with matching positions. Grading one field reorders all of them.', L("      names←'ann' 'bob' 'cy'", '      ages←31 25 40', '      ⊃names[⍒ages]', 'cy', '      ages[⍋ages]', '25 31 40')),
    predict("names←'ann' 'bob' 'cy' ⋄ ages←31 25 40 ⋄ ⊃names[⍋ages]", 'bob', ['ann', 'cy', '25']),
    learn('Selecting records', 'A mask on one field selects from the others.', L("      names←'ann' 'bob' 'cy'", '      ages←31 25 40', "      ≢(ages>30)/names", '2')),
    predict("names←'ann' 'bob' 'cy' ⋄ ages←31 25 40 ⋄ ∊(ages<35)/names", 'annbob', ['cy', 'ann bob', 'bob']),
    quiz('Why is grading better than sorting when you have parallel vectors?', 'The same grade can reorder every field', ['It is faster to type', 'Sorting changes the data', 'APL cannot sort text'], 'Sort each field with the grade of one.'),
    predict("p←'cat' 'dog' 'ant' ⋄ ⊃p[⍋↑p]", 'ant', ['cat', 'dog', 'a'], '`⍋` grades the rows of the mixed matrix alphabetically.'),
    parsons('Print the name of the oldest person.', ["names←'ann' 'bob' 'cy'", 'ages←31 25 40', 'oldest←⊃⍒ages', 'oldest⊃names'], ['oldest←⊃⍋ages']),
    code({ prompt: "With `items←'pen' 'ink' 'pad'` and `stock←0 5 2`, print the items that are **in stock**, joined by spaces: `ink pad`.", starter: "items←'pen' 'ink' 'pad'\nstock←0 5 2", expected: 'ink pad', solution: "items←'pen' 'ink' 'pad'\nstock←0 5 2\n1↓∊' ',¨(stock>0)/items", hint: "Select with `(stock>0)/items`, then join with `1↓∊' ',¨`." }),
  ]),

  level('apl-69', 'Nested Each', 'Working inside nested structures', [
    learn('Each inside each', '`f¨¨` reaches two levels down. Usually a dfn with `¨` inside reads better.', L("      ≢¨¨('ab' 'c')('def' 'gh' 'i')", ' 2 1  3 2 1 ', "      {+/≢¨⍵}¨('ab' 'c')('def' 'gh' 'i')", '3 6')),
    predict("{≢⍵}¨('ab' 'c')('def' 'gh' 'i')", '2 3', ['3 6', '1 2 1', '5']),
    predict("∊{⊃⍵}¨('ab' 'c')('def' 'gh')", 'abdef', ['ad', 'abcdefgh', 'cgh'], 'The first word of each group, flattened.'),
    learn('Each with ⊂', 'To pair one whole array with every item, enclose it: `(⊂x) f¨ items`.', L("      (⊂'abc')⍳¨'b' 'c'", '2 3', '      (⊂10 20 30)⌷¨⍨2 3', '20 30')),
    quiz('What does `(⊂v)⍳¨items` do?', 'Looks up each item in the whole vector v', ['Encloses each item', 'Compares v with itself', 'Gives a LENGTH ERROR'], 'The enclosed v is reused for every item.'),
    predict("≢¨(⊂'banana')∩¨'an' 'xyz'", '5 0', ['2 0', '6 0', '5 5'], "Five letters of banana are in `'an'`; none in `'xyz'`."),
    fill('Count the words in each sentence.', "s←'a b c' 'd e' ⋄ ≢¨' '(≠⊆⊢)___s", ['¨'], 'Split each sentence, then count: `3 2`.'),
    code({ prompt: "Print the **total length** of the words in each group of `('ab' 'c')('def' 'gh')`: `3 5`.", expected: '3 5', solution: "{+/≢¨⍵}¨('ab' 'c')('def' 'gh')", hint: 'A dfn applied to each group: `{+/≢¨⍵}¨`.' }),
  ]),

  level('apl-70', 'Boss: The Nested Nightmare', 'Depth, pick, partitions and pervasion', [
    predict('≡(1 2)(3 4)', '2', ['1', '0', '4']),
    predict("2 2⊃'one' 'two'", 'w', ['t', 'two', 'o']),
    predict('≢¨1 0 1 0 0⊂⍳5', '2 3', ['1 4', '5', '2 2 1']),
    quiz('Which expression finds the position of the word `cat` in a list of words?', "`words⍳⊂'cat'`", ["`words⍳'cat'`", "`'cat'⍳words`", "`words∊'cat'`"], 'Enclose the word so it is looked up as one item.'),
    code({ prompt: "Print the **shortest word** of `'banana' 'fig' 'cherry'`: `fig`.", expected: 'fig', solution: "w←'banana' 'fig' 'cherry'\n⊃w[⍋≢¨w]", hint: 'Grade the lengths and take the first word.' }),
    code({ prompt: 'Print the sum of each inner vector of `(1 2 3)(4 5)(6)`: `6 9 6`.', expected: '6 9 6', solution: '+/¨(1 2 3)(4 5)(6)', hint: '`+/¨`' }),
    code({ prompt: "Split `'one,two,,three'` on commas with dyadic `⊂` — note the empty field! Print the **number of fields** (`4`).", expected: '4', solution: "s←',',  'one,two,,three'\n≢(s=',')⊂s", hint: "Put a comma in front so every field starts with a comma; cut in front of every comma." }),
  ], true),
];
