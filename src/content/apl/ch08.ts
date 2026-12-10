// APL chapter 8: tacit programming with trains.
import { L, code, fill, learn, level, parsons, predict, quiz } from '../helpers';

export default [
  level('apl-71', 'Forks', 'Three functions in a row', [
    learn('The fork', 'Three functions in parentheses form a **fork**: `(f g h)⍵` means `(f ⍵) g (h ⍵)`. No ⍵ appears in the definition, which is why this style is called **tacit**.', L('      (+/÷≢)2 4 9', '5', '      (⌈/-⌊/)3 9 1', '8')),
    predict('(⌈/,⌊/)4 1 7', '7 1', ['1 7', '12', '7']),
    predict('(+/×≢)1 2 3', '18', ['6', '9', '3'], 'Sum 6 times tally 3.'),
    learn('Naming trains', 'A train can be named like any function, and then used anywhere.', L('      avg←+/÷≢', '      avg 10 20', '15', '      avg¨(1 2)(4 6 8)', '1.5 6')),
    quiz('What does `(f g h)⍵` mean?', '`(f ⍵) g (h ⍵)`', ['`f g h ⍵`', '`f (g (h ⍵))`', '`(f g) h ⍵`'], 'f and h are applied to ⍵; g combines the results.'),
    predict("(≢,≢∘∪)'banana'", '6 3', ['3 6', '6', '3'], 'The length, and the number of distinct letters.'),
    fill('A train for the range of a vector.', 'range←⌈/___⌊/ ⋄ range 4 9 2', ['-'], 'It gives 7.'),
    code({ prompt: 'Define the train `mid←…` that gives the **average of the largest and smallest** item: `(⌈/+⌊/)` halved. Print `mid 2 8 5` (`5`).', starter: 'mid←⌈/\nmid 2 8 5', expected: '5', solution: 'mid←2÷⍨⌈/+⌊/\nmid 2 8 5', hint: 'The fork `⌈/+⌊/` gives the sum; `2÷⍨` in front halves it.' }),
  ]),

  level('apl-72', 'Dyadic Forks', 'Forks with a left argument', [
    learn('Both sides', 'Called with two arguments, a fork passes **both** to the outer functions: `⍺(f g h)⍵` is `(⍺ f ⍵) g (⍺ h ⍵)`.', L('      3(+,-)1', '4 2', '      10(+×-)2', '96')),
    predict('5(⌈-⌊)2', '3', ['7', '¯3', '10']),
    predict('6(×,÷)3', '18 2', ['2 18', '18', '9 3']),
    learn('Plus or minus', 'Dyadic forks are handy for "both results at once".', L('      10(-,+)3', '7 13')),
    quiz('What is `⍺(f g h)⍵`?', '`(⍺ f ⍵) g (⍺ h ⍵)`', ['`⍺ f (g (h ⍵))`', '`(f ⍺) g (h ⍵)`', '`f ⍺ g h ⍵`'], 'Both arguments go to f and to h.'),
    predict('7(|,⌊⍤÷⍨)23', '2 3', ['3 2', '23 7', '2'], 'Remainder of 23÷7 is 2; the quotient rounded down is 3.'),
    fill('Is ⍵ between 0 and ⍺? Combine two comparisons with ∧.', '10((0≤⊢)___>)7', ['∧'], '`(0≤7)∧(10>7)` gives 1.'),
    code({ prompt: 'Write a dyadic train `pm←…` so that `100 pm 5` gives `95 105`.', starter: 'pm←+\n100 pm 5', expected: '95 105', solution: 'pm←-,+\n100 pm 5', hint: 'A fork of `-`, `,` and `+`.' }),
  ]),

  level('apl-73', 'Atops', 'Two-function trains', [
    learn('The atop', 'Two functions in parentheses form an **atop**: `(g h)⍵` is `g (h ⍵)`, and `⍺(g h)⍵` is `g (⍺ h ⍵)`.', L("      (≢∪)'mississippi'", '4', '      (⌽⍳)5', '5 4 3 2 1', '      3(-+)4', '¯7')),
    predict('(+/⍳)10', '55', ['10', '1 3 6 10 15 21 28 36 45 55', '45']),
    predict('2(⌊÷)7', '0', ['3', '3.5', '1'], '`2÷7` is 0.28…, rounded down to 0.'),
    learn('Atop with operators', 'The left function of an atop can be a derived function like `+/` or `⌈/`.', L("      (⌈/≢¨)'ab' 'cdef' 'g'", '4')),
    quiz('How does `(≢∪)v` evaluate?', '`≢ (∪ v)`: count the unique items', ['`(≢v)∪v`', '`∪ (≢ v)`', 'It is a fork'], 'Two functions make an atop: the right one runs first.'),
    predict("(≢⍸)0 1 1 0 1", '3', ['5', '2 3 5', '1']),
    fill('A train that counts the distinct items.', "(___∪)'banana'", ['≢'], 'It gives 3.'),
    code({ prompt: 'Define `rev←…` as an atop that gives the numbers from n down to 1. Print `rev 4` (`4 3 2 1`).', starter: 'rev←⍳\nrev 4', expected: '4 3 2 1', solution: 'rev←⌽⍳\nrev 4', hint: 'Reverse atop iota.' }),
  ]),

  level('apl-74', 'Left and Right', '⊢ and ⊣ in trains', [
    learn('Identity functions', '`⊢` returns its right argument and `⊣` its left argument (or its only argument). In trains they stand for ⍵ (or ⍺).', L('      ⊢5', '5', '      3⊣5', '3', "      (⊢,⌽)'ab'", 'abba')),
    predict('(⊢-⌊)3.75', '0.75', ['3', '3.75', '¯0.75'], 'The fractional part: 3.75 minus 3.'),
    predict('⊢/1 2 3', '3', ['1', '6', '1 2 3'], 'Reducing with ⊢ keeps only the last item.'),
    predict('⊣/1 2 3', '1', ['3', '6', '1 2 3'], 'Reducing with ⊣ keeps only the first item.'),
    quiz('In the train `(⊢÷+/)`, what does `⊢` stand for?', 'The argument ⍵', ['The left argument', 'The sum', 'The number 1'], '`(⊢÷+/)v` is `v ÷ +/v`: each item as a share of the total.'),
    predict('(⊢÷+/)1 1 2', '0.25 0.25 0.5', ['4', '1 1 2', '0.5 0.5 1']),
    learn('Filtering in a train', 'There is one catch: a **function** to the left of `/` turns it into reduce. To filter inside a train, write `⊢⍤/`, which makes `/` the replicate function again.', L('      ((3<⊢)⊢⍤/⊢)1 5 2 7', '5 7')),
    fill('Keep the items greater than 3, tacitly.', '((3<⊢)⊢⍤___⊢)1 5 2 7', ['/'], '`(3<⊢)⊢⍤/⊢` gives `5 7`.'),
    code({ prompt: 'Define the train `evens←…` that keeps the even numbers. Print `evens 1 2 3 4 6` (`2 4 6`).', starter: 'evens←⊢\nevens 1 2 3 4 6', expected: '2 4 6', solution: 'evens←(0=2|⊢)⊢⍤/⊢\nevens 1 2 3 4 6', hint: 'A mask fork `(0=2|⊢)`, then `⊢⍤/`, then `⊢`.' }),
  ]),

  level('apl-75', 'Constants', 'Arrays inside trains', [
    learn('An array as the left tine', 'The **left** part of a fork may be an array instead of a function: `(2×⊢)⍵` is `2×⍵`.', L('      (2×⊢)5', '10', '      (1+⍳)3', '2 3 4', '      (10⌊⊢)4 12 9', '4 10 9')),
    predict('(100-⊢)30 70', '70 30', ['¯70 ¯30', '100', '130 170']),
    predict('(0⌈⊢)¯2 3 ¯1', '0 3 0', ['¯2 3 ¯1', '3', '0 0 0'], 'Clamps the negatives to 0.'),
    learn('Clamping', 'A fork of two constant forks clamps numbers into a range.', L('      clamp←0⌈10⌊⊢', '      clamp ¯5 3 15', '0 3 10')),
    quiz('Why is `(2×⊢)` a fork and not an error?', 'A fork’s left tine may be an array', ['2 is turned into a function', 'It is an atop', 'Because of ⊢'], 'Arrays are allowed as the left tine.'),
    predict('(1↓⊢)1 2 3', '2 3', ['1', '1 2', '3']),
    fill('Percentages: multiply by 100.', '(100___⊢)0.5 0.25', ['×'], 'It gives `50 25`.'),
    code({ prompt: 'Define `celsius←…` as a train for `(⍵-32)×5÷9`. Print `celsius 212 32` (`100 0`).', starter: 'celsius←⊢\ncelsius 212 32', expected: '100 0', solution: 'celsius←(5÷9)×¯32+⊢\ncelsius 212 32', hint: 'Build it from the right: `¯32+⊢`, then multiply by the constant `(5÷9)`.' }),
  ]),

  level('apl-76', 'Swapping in Trains', 'Commute keeps trains readable', [
    learn('⍨ in a train', 'Commute often lets the "main" computation sit on the right: `(≢÷⍨+/)` is the sum divided by the count.', L('      (≢÷⍨+/)2 4 6', '4', '      (⊢-⍨⌈/)1 5 3', '4 0 2')),
    predict('(⌊/-⍨⊢)5 9 7', '0 4 2', ['¯4 0 ¯2', '5', '4 0 2'], 'Each item minus the minimum.'),
    predict('(×⍨-⊢)4', '12', ['0', '16', '4'], 'The square of 4 minus 4.'),
    learn('Self-reference', 'A selfie `f⍨` inside a train duplicates the argument: `(×⍨)` squares.', L('      (+/×⍨)1 2 3', '14')),
    quiz('What is `(+/×⍨)v`?', 'The sum of squares', ['The square of the sum', 'The product', 'The number of items'], '`×⍨` squares each item, then `+/` sums.'),
    predict('(*∘0.5)(+/×⍨)3 4', '5', ['25', '7', '12'], 'The square root of 9+16: the length of the vector `3 4`.'),
    fill('Distance of each item from the maximum.', '(⊢-___⌈/)2 8 5', ['⍨'], '`(⊢-⍨⌈/)` gives `6 0 3`.'),
    code({ prompt: 'Define the train `norm←…` that gives the Euclidean length of a vector: the square root of the sum of squares. Print `norm 6 8` (`10`).', starter: 'norm←+/\nnorm 6 8', expected: '10', solution: 'norm←*∘0.5⍤(+/×⍨)\nnorm 6 8', hint: 'The sum of squares is `(+/×⍨)`. Put the square root `*∘0.5` on top of it with `⍤`.' }),
  ]),

  level('apl-77', 'Operators in Trains', 'Derived functions as tines', [
    learn('Derived functions', 'Any function can be a tine: `+/`, `≢¨`, `⌽∘⍳`, `{…}` dfns too.', L("      (⌈/≢¨)'a' 'bcd' 'ef'", '3', "      (+/≢¨)'a' 'bcd' 'ef'", '6')),
    predict("(≢¨⊢)'ab' 'c'", '2 1', ['2', '3', '1 2'], 'Two functions make an atop: `≢¨ (⊢ ⍵)`, the length of each word.'),
    predict("((+/≢¨)÷≢)'ab' 'cdef'", '3', ['6', '2', '1.5'], 'The average word length.'),
    learn('Dfns as tines', 'A dfn is a function like any other, so it can be part of a train.', L('      ({⍵*2}+⊢)3', '12')),
    quiz('In `(+/≢¨)`, which part runs first?', '`≢¨`', ['`+/`', 'Both at once', 'Neither: it is an error'], 'An atop applies its right function first.'),
    predict('(+/{⍵×⍵})1 2 3', '14', ['36', '6', '1 4 9']),
    fill('The longest word length, tacitly.', "(⌈/___¨)'hi' 'hello'", ['≢'], 'It gives 5.'),
    code({ prompt: "Define `wc←…`: a train counting the words of a sentence, built from the split train `' '(≠⊆⊢)` and `≢`. Print `wc 'tacit is neat'` (`3`).", starter: "wc←≢\nwc 'tacit is neat'", expected: '3', solution: "wc←≢' '(≠⊆⊢)⊢\nwc 'tacit is neat'", hint: "`' '(≠⊆⊢)⊢` is a fork that splits; `≢` on top counts." }),
  ]),

  level('apl-78', 'Refactoring', 'From dfns to trains', [
    learn('Spot the pattern', 'A dfn of the form `{(f ⍵) g (h ⍵)}` is the fork `f g h`. `{f (g ⍵)}` is the atop `f g`.', L('      {(+/⍵)÷≢⍵} 2 4', '3', '      (+/÷≢) 2 4', '3')),
    quiz('Which train equals `{(⌽⍵),⍵}`?', '`⌽,⊢`', ['`⌽,`', '`,⌽`', '`⊢,⌽`'], '`(⌽⍵) , (⊢⍵)`.'),
    quiz('Which train equals `{≢∪⍵}`?', '`≢∪` (an atop)', ['`≢,∪`', '`∪≢`', '`≢⊢∪`'], 'g of h of ⍵.'),
    learn('Sort as a train', 'Sorting `{⍵[⍋⍵]}` uses brackets, so it does not fit directly. Squad `⌷` helps: `(⊂⍤⍋⌷⊢)` encloses the grade and indexes ⍵ with it.', L('      (⊂⍤⍋⌷⊢)3 1 2', '1 2 3')),
    predict("(⊂⍤⍒⌷⊢)'abc'", 'cba', ['abc', '3 2 1', 'bca']),
    quiz('When is a dfn clearer than a train?', 'When there are guards, recursion or many steps', ['Never', 'Always', 'Only for text'], 'Trains shine for short, pipeline-like functions.'),
    fill('Rewrite `{(⌈/⍵)-⍵}` as a train.', 'gap←⌈/___⊢ ⋄ gap 2 9 4', ['-'], 'It gives `7 0 5`.'),
    code({ prompt: 'Rewrite `{(+/⍵)×≢⍵}` as a train `st←…` and print `st 1 2 3` (`18`).', starter: 'st←+/\nst 1 2 3', expected: '18', solution: 'st←+/×≢\nst 1 2 3', hint: 'Sum, times, tally.' }),
  ]),

  level('apl-79', 'Long Trains', 'Five and more functions', [
    learn('Reading long trains', 'Longer trains group in **threes from the right**: `(a b c d e)` is `(a b (c d e))`, a fork whose right tine is another fork. With an even number of functions, the leftmost one is an atop.', L('      (⊢-+/÷≢)2 4 9', '¯3 ¯1 4')),
    predict('(⊢-+/÷≢)1 2 3', '¯1 0 1', ['1 0 ¯1', '2', '0 0 0'], 'Each item minus the average.'),
    learn('Variance', 'The average of the squared deviations, as a train of trains.', L('      var←(+/÷≢)(×⍨⊢-+/÷≢)', '      var 2 4 4 4 5 5 7 9', '4')),
    quiz('How is `(f g h i j)` grouped?', '`(f g (h i j))`', ['`((f g h) i j)`', '`(f (g h) (i j))`', 'It is an error'], 'Forks nest from the right.'),
    predict('(⌽,⊢,⌽)1 2', '2 1 1 2 2 1', ['1 2 2 1 1 2', '2 1 1 2', '1 2 1 2 1 2']),
    predict('(+/÷≢)(⊢*2⍨)1 2 3', '4.666666667', ['14', '2', '6'], 'The average of the squares 1 4 9.'),
    parsons('Build a train that centres the data, then apply it.', ['mean←+/÷≢', 'centre←⊢-mean', 'centre 10 20 30'], ['centre←mean-⊢']),
    code({ prompt: 'Define `std←…`, the standard deviation (the square root of the variance from the lesson). Print `std 2 4 4 4 5 5 7 9` (`2`).', starter: 'std←(+/÷≢)\nstd 2 4 4 4 5 5 7 9', expected: '2', solution: 'var←(+/÷≢)(×⍨⊢-+/÷≢)\nstd←*∘0.5⍤var\nstd 2 4 4 4 5 5 7 9', hint: 'Reuse `var`, then take the square root with an atop.' }),
  ]),

  level('apl-80', 'Boss: The Tacit Phantom', 'Forks, atops and constants', [
    predict('(+/÷≢)1 2 3 6', '3', ['12', '4', '2.5']),
    predict('(≢∪)1 1 2 3 3', '3', ['5', '1 2 3', '2']),
    predict('3(⊢,⊣)4', '4 3', ['3 4', '7', '4']),
    quiz('What is `(2×⊢)`?', 'A fork that doubles its argument', ['An atop', 'A syntax error', 'The number 2'], 'An array left tine is allowed in a fork.'),
    code({ prompt: 'Define the train `spread←…` giving `max - min`, and print `spread 7 2 9 4` (`7`).', starter: 'spread←⌈/\nspread 7 2 9 4', expected: '7', solution: 'spread←⌈/-⌊/\nspread 7 2 9 4', hint: 'A fork of two reductions.' }),
    code({ prompt: 'Define `pal←…` as a train that tests whether a vector equals its reverse. Print `pal \'refer\'` (`1`).', starter: "pal←⌽\npal 'refer'", expected: '1', solution: "pal←⌽≡⊢\npal 'refer'", hint: 'A fork with `≡` in the middle.' }),
    code({ prompt: 'Define `share←…` that gives each item as a **percentage** of the total. Print `share 1 1 2` (`25 25 50`).', starter: 'share←⊢\nshare 1 1 2', expected: '25 25 50', solution: 'share←100×⊢÷+/\nshare 1 1 2', hint: '`⊢÷+/` gives the fraction; put `100×` in front.' }),
  ], true),
];
