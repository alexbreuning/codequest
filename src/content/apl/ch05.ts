// APL chapter 5: dfns in depth.
import { L, code, fill, learn, level, parsons, predict, quiz } from '../helpers';

export default [
  level('apl-41', 'Dfn Recap', 'Braces, ⍺, ⍵ and several statements', [
    learn('Dfns', 'A **dfn** is a function in braces. `⍵` is the right argument and `⍺` the left one. Statements are separated by `⋄` or new lines; the first statement that is **not an assignment** gives the result.', L('      sq←{⍵×⍵}', '      sq 1 2 3', '1 4 9', '      hyp←{a←⍺×⍺ ⋄ b←⍵×⍵ ⋄ (a+b)*0.5}', '      3 hyp 4', '5')),
    predict('{⍵+1}¨1 2 3', '2 3 4', ['1 2 3', '7', '2'], 'Each item gets 1 added.'),
    predict('5{⍺-⍵}2', '3', ['¯3', '7', '5 2']),
    predict('{a←⍵×2 ⋄ a+1}10', '21', ['20', '11', '22'], '`a` is 20, and `a+1` is the result.'),
    quiz('In `{⍺×⍵}`, which argument is `⍺`?', 'The left one', ['The right one', 'The result', 'The function itself'], '⍺ is the first letter of the alphabet and sits on the left; ⍵ is the last and sits on the right.'),
    predict("{(⌽⍵)≡⍵}'noon'", '1', ['0', 'noon', '4']),
    fill('A function that cubes its argument:', 'cube←{⍵___3} ⋄ cube 2', ['*'], '`⍵*3` gives 8.'),
    code({ prompt: 'Define `avg←{…}` that returns the average of a vector, then print `avg 2 4 9` (`5`).', starter: 'avg←{\n  ⍵\n}\navg 2 4 9', expected: '5', solution: 'avg←{\n  (+/⍵)÷≢⍵\n}\navg 2 4 9', hint: 'Sum divided by count.' }),
  ]),

  level('apl-42', 'Default Arguments', 'Optional left arguments with ⍺←', [
    learn('⍺← sets a default', 'A dfn can be called with or without a left argument. `⍺←value` gives ⍺ a value **only when** the caller did not pass one.', L('      inc←{⍺←1 ⋄ ⍺+⍵}', '      inc 10', '11', '      5 inc 10', '15')),
    predict('pow←{⍺←2 ⋄ ⍵*⍺} ⋄ pow 5', '25', ['5', '10', '125'], 'No left argument, so ⍺ is 2: 5*2.'),
    predict('pow←{⍺←2 ⋄ ⍵*⍺} ⋄ 3 pow 5', '125', ['25', '15', '243'], 'Now ⍺ is 3: 5*3.'),
    quiz('What does `⍺←0` do when the function **is** called with a left argument?', 'Nothing: ⍺ keeps the value that was passed', ['It sets ⍺ to 0 anyway', 'It gives an error', 'It adds 0 to ⍺'], 'The default only applies to monadic calls.'),
    learn('Monadic or dyadic?', 'A common trick: give ⍺ a default that depends on ⍵, for example rounding to 0 decimals by default.', L('      round←{⍺←0 ⋄ (10*-⍺)×⌊0.5+⍵×10*⍺}', '      round 3.14159', '3', '      2 round 3.14159', '3.14')),
    predict("pad←{⍺←'*' ⋄ ⍺,⍵,⍺} ⋄ pad 'hi'", '*hi*', ['hi', '**hi', '*hi'], 'The default `*` is put on both sides.'),
    fill('Repeat a word, three times by default.', "rep←{⍺←3 ⋄ ∊⍺⍴⊂⍵} ⋄ ___ rep 'ab'", ['2'], "`2 rep 'ab'` gives `abab`."),
    code({ prompt: "Write `greet←{…}`: the left argument is the greeting, `'Hello'` by default, and the result looks like `Hello, Ann!`. Print `greet 'Ann'`.", starter: 'greet←{\n  ⍵\n}\ngreet \'Ann\'', expected: 'Hello, Ann!', solution: "greet←{\n  ⍺←'Hello'\n  ⍺,', ',⍵,'!'\n}\ngreet 'Ann'", hint: "`⍺←'Hello'`, then catenate the pieces." }),
  ]),

  level('apl-43', 'Guards', 'Conditions inside a dfn', [
    learn('cond: result', 'A **guard** `condition: result` returns the result straight away when the condition is 1. Otherwise the dfn goes on to the next statement.', L("      sign←{⍵>0:'positive' ⋄ ⍵<0:'negative' ⋄ 'zero'}", '      sign ¯5', 'negative', '      sign 0', 'zero')),
    predict("{⍵>10:'big' ⋄ 'small'}12", 'big', ['small', '1', 'big small']),
    predict('{0=2|⍵:⍵÷2 ⋄ 1+3×⍵}7', '22', ['3.5', '7', '21'], '7 is odd, so 1+3×7.'),
    quiz('In `{⍵>0:1 ⋄ ¯1}`, when is `¯1` returned?', 'Whenever the guard `⍵>0` is 0', ['Always', 'Never', 'Only for 0'], 'The statement after the guards is the default result.'),
    predict('grade←{⍵≥90:4 ⋄ ⍵≥75:3 ⋄ ⍵≥50:2 ⋄ 1} ⋄ grade¨95 80 40', '4 3 1', ['4 4 4', '1 3 4', '4 3 2'], 'The guards are tried in order; the first true one wins.'),
    learn('Guards need a scalar', 'A guard condition must be a **single** 1 or 0. To check a whole vector, reduce it: `∧/` for "all" or `∨/` for "any".', L("      {∧/⍵>0:'all positive' ⋄ 'not all'}3 1 2", 'all positive')),
    fill('Return `0` for an empty argument, otherwise the first item.', '{0=___⍵:0 ⋄ ⊃⍵}⍬', ['≢'], 'An empty vector has length 0.'),
    code({ prompt: 'Write `fizz←{…}` that returns `\'Fizz\'` for multiples of 3 and the number itself otherwise. Print `fizz 9` (`Fizz`).', starter: 'fizz←{\n  ⍵\n}\nfizz 9', expected: 'Fizz', solution: "fizz←{\n  0=3|⍵:'Fizz'\n  ⍵\n}\nfizz 9", hint: "`0=3|⍵:'Fizz'` as a guard, then `⍵` as the default." }),
  ]),

  level('apl-44', 'Recursion', 'Functions that call themselves with ∇', [
    learn('∇ means "me"', 'Inside a dfn, `∇` refers to the dfn itself. A recursive dfn needs a **base case**, usually a guard, so the recursion stops.', L('      fact←{⍵≤1:1 ⋄ ⍵×∇ ⍵-1}', '      fact 5', '120')),
    predict('{⍵=0:0 ⋄ ⍵+∇ ⍵-1}4', '10', ['4', '24', '0'], '4+3+2+1+0.'),
    predict('{⍵<10:⍵ ⋄ ∇+/⍎¨⍕⍵}9875', '2', ['29', '11', '9875'], '9+8+7+5 is 29, then 2+9 is 11, then 1+1 is 2: the digital root.'),
    learn('Dyadic recursion', 'Use `⍺ ∇ ⍵` to recurse with a left argument. Euclid’s algorithm for the greatest common divisor:', L('      gcd←{⍵=0:⍺ ⋄ ⍵ ∇ ⍵|⍺}', '      12 gcd 18', '6')),
    quiz('What happens without a base case, as in `{∇ ⍵}1`?', 'The recursion never ends, and APL stops it with an error', ['It returns 1', 'It returns 0', 'It loops once'], 'Every recursive dfn needs a guard that stops it.'),
    predict('bin←{⍵<2:,⍵ ⋄ (∇⌊⍵÷2),2|⍵} ⋄ bin 6', '1 1 0', ['0 1 1', '6', '1 0 1'], 'The binary digits of 6.'),
    fill('Count the steps of the Collatz sequence until it reaches 1.', 'c←{⍵=1:0 ⋄ 0=2|⍵:1+___ ⍵÷2 ⋄ 1+∇ 1+3×⍵} ⋄ c 6', ['∇'], '6 needs 8 steps.'),
    code({ prompt: 'Write a recursive `fib←{…}` with fib 1 and fib 2 equal to 1, and print `fib 10` (`55`).', starter: 'fib←{\n  ⍵\n}\nfib 10', expected: '55', solution: 'fib←{\n  ⍵≤2:1\n  (∇ ⍵-1)+∇ ⍵-2\n}\nfib 10', hint: 'Base case `⍵≤2:1`, then the sum of the two previous numbers.' }),
  ]),

  level('apl-45', 'Accumulators', 'Carry a running result in ⍺', [
    learn('Accumulating', 'Instead of building the answer on the way back out of the recursion, you can **carry** it along in ⍺. Start it with a default.', L('      sum←{⍺←0 ⋄ ⍵=0:⍺ ⋄ (⍺+⍵)∇ ⍵-1}', '      sum 100', '5050')),
    predict('f←{⍺←1 ⋄ ⍵=0:⍺ ⋄ (⍺×⍵)∇ ⍵-1} ⋄ f 4', '24', ['10', '4', '1'], 'The product 4×3×2×1 is carried in ⍺.'),
    predict("rev←{⍺←'' ⋄ 0=≢⍵:⍺ ⋄ (⍺,⍨⊃⍵)∇ 1↓⍵} ⋄ rev 'abc'", 'cba', ['abc', 'a', 'bca'], 'Each first character is put in front of the accumulator.'),
    quiz('Why use an accumulator?', 'The recursive call is the last thing that happens, which keeps the logic simple', ['It makes the code shorter in every case', 'Dfns cannot return values otherwise', 'It is required for guards'], 'The answer is complete when the base case is reached.'),
    learn('Two accumulators', 'The accumulator can be a vector. Here ⍺ holds the two latest Fibonacci numbers.', L('      fib←{⍺←0 1 ⋄ ⍵=0:⊃⍺ ⋄ (1↓⍺,+/⍺)∇ ⍵-1}', '      fib 10', '55')),
    predict('{⍺←0 ⋄ ⍵<10:⍺+⍵ ⋄ (⍺+10|⍵)∇⌊⍵÷10}1234', '10', ['1234', '4', '4321'], 'The digits are added one at a time: 4, 3, 2, then 1.'),
    fill('Count the items with an accumulator.', 'len←{⍺←0 ⋄ 0=≢⍵:⍺ ⋄ (⍺+1)___ 1↓⍵} ⋄ len 7 8 9', ['∇'], 'It gives 3.'),
    code({ prompt: 'Write `pw←{…}` that computes `2*⍵` by **doubling an accumulator** ⍵ times (no `*`). Print `pw 10` (`1024`).', starter: 'pw←{\n  ⍵\n}\npw 10', expected: '1024', solution: 'pw←{\n  ⍺←1\n  ⍵=0:⍺\n  (2×⍺)∇ ⍵-1\n}\npw 10', hint: 'Start with `⍺←1`. Each step doubles ⍺ and counts ⍵ down.' }),
  ]),

  level('apl-46', 'Your Own Operators', '⍺⍺ and ⍵⍵ take functions', [
    learn('Operators', 'If a dfn mentions `⍺⍺`, it becomes a **monadic operator**: `⍺⍺` is the function on its left. With `⍵⍵` too, it is a dyadic operator.', L('      twice←{⍺⍺ ⍺⍺ ⍵}', '      (×∘2)twice 5', '20', '      {⍵+1}twice 0', '2')),
    predict('twice←{⍺⍺ ⍺⍺ ⍵} ⋄ ⌽twice 1 2 3', '1 2 3', ['3 2 1', '1 2 3 3 2 1', '6'], 'Reversing twice changes nothing.'),
    predict('both←{(⍺⍺ ⍵),⍵⍵ ⍵} ⋄ (+/)both(×/)1 2 3 4', '10 24', ['10', '24', '1 2 3 4'], 'The sum and the product, side by side.'),
    learn('Operators with ⍣', 'Many patterns are already built in. `f⍣n` applies f n times, so `twice` is the same as `⍣2`.', L('      {⍵×2}⍣3⊢1', '8')),
    quiz('What makes a dfn an operator?', 'It uses `⍺⍺` (and possibly `⍵⍵`)', ['It has a guard', 'It uses ∇', 'Its name starts with a capital'], 'The operand names turn it into an operator.'),
    predict('swap←{⍵ ⍺⍺ ⍺} ⋄ 10 -swap 3', '¯7', ['7', '13', '3 10'], 'swap calls `3-10`. (The built-in `⍨` does exactly this.)'),
    fill('Apply a function to every item but the first.', 'rest←{(1↑⍵),___¨1↓⍵} ⋄ {⍵×10}rest 1 2 3', ['⍺⍺'], 'It gives `1 20 30`.'),
    code({ prompt: 'Write an operator `ends←{…}` that applies its function to the **first and the last** item only. Print `{⍵×100}ends 1 2 3 4` (`100 2 3 400`).', starter: 'ends←{\n  ⍵\n}\n{⍵×100}ends 1 2 3 4', expected: '100 2 3 400', solution: 'ends←{\n  ⍺⍺@(1,≢⍵)⊢⍵\n}\n{⍵×100}ends 1 2 3 4', hint: "`⍺⍺@positions⊢⍵`, with the positions `(1,≢⍵)`." }),
  ]),

  level('apl-47', 'Scope', 'Local and global names', [
    learn('Local names', 'Names assigned **inside** a dfn are local: they vanish after the call and do not change names outside. A dfn can still **read** names defined around it.', L('      x←10', '      f←{x←⍵ ⋄ x×2}', '      f 3', '6', '      x', '10')),
    predict('rate←3 ⋄ cost←{⍵×rate} ⋄ cost 5', '15', ['5', '3', 'VALUE ERROR']),
    predict('n←1 ⋄ g←{n←99 ⋄ n} ⋄ g 0 ⋄ n', '99\n1', ['99\n99', '1\n1', '1\n99'], 'Inside g, n is a new local name. Outside it is still 1.'),
    quiz('A dfn assigns `total←0`. Does that change a global `total`?', 'No, the assignment makes a local name', ['Yes, always', 'Only if total is a number', 'Only in recursion'], 'Assignment inside a dfn creates a local.'),
    learn('Nested dfns', 'A dfn can define helper dfns inside itself. They see the outer dfn’s names, including its ⍵ when they are not shadowed by their own ⍵.', L('      norm←{s←+/⍵ ⋄ {⍵÷s}¨⍵}', '      norm 1 1 2', '0.25 0.25 0.5')),
    predict('outer←{k←⍵ ⋄ {⍵+k}¨1 2 3} ⋄ outer 10', '11 12 13', ['1 2 3', '10', '16'], 'The inner dfn reads k from the outer one.'),
    fill('Make a function that adds a fixed tax rate.', 'tax←0.2 ⋄ gross←{⍵×1+___} ⋄ gross 100', ['tax'], 'It reads the global name: 120.'),
    code({ prompt: 'Write `scale←{…}` that divides each item by the **largest** item, using a local name for the maximum. Print `scale 2 4 8` (`0.25 0.5 1`).', starter: 'scale←{\n  ⍵\n}\nscale 2 4 8', expected: '0.25 0.5 1', solution: 'scale←{\n  m←⌈/⍵\n  ⍵÷m\n}\nscale 2 4 8', hint: '`m←⌈/⍵`, then `⍵÷m`.' }),
  ]),

  level('apl-48', 'Divide and Conquer', 'Recursion on halves and pieces', [
    learn('Split the problem', 'Many algorithms split their input, solve each part recursively and combine the answers. Summing by halves:', L('      hs←{1≥≢⍵:+/⍵ ⋄ h←⌊2÷⍨≢⍵ ⋄ (∇ h↑⍵)+∇ h↓⍵}', '      hs ⍳10', '55')),
    predict('mx←{1=≢⍵:⊃⍵ ⋄ h←⌊2÷⍨≢⍵ ⋄ (∇ h↑⍵)⌈∇ h↓⍵} ⋄ mx 3 9 2 7', '9', ['3', '7', '3 9 2 7'], 'The maximum of the maxima of both halves.'),
    learn('Merging', 'Merge sort splits the vector, sorts both halves and **merges** them. The merge itself is short in APL, because we can just catenate and grade.', L('      merge←{v←⍺,⍵ ⋄ v[⍋v]}', '      1 4 9 merge 2 3 10', '1 2 3 4 9 10')),
    quiz('Why does divide-and-conquer recursion stop?', 'The pieces get smaller until they hit the base case', ['APL limits recursion to 10 calls', 'The guard is always true', 'Because ⍵ is empty at the start'], 'Each call works on a smaller part.'),
    predict('pw←{⍵=0:1 ⋄ h←∇⌊⍵÷2 ⋄ 0=2|⍵:h×h ⋄ 2×h×h} ⋄ pw 10', '1024', ['100', '20', '512'], 'Fast power: 2*10 from 2*5, from 2*2, from 2*1.'),
    predict('cnt←{0=≢⍵:0 ⋄ (⍺=⊃⍵)+⍺ ∇ 1↓⍵} ⋄ 3 cnt 3 1 3 3', '3', ['1', '4', '0'], 'Each step checks the first item and recurses on the rest.'),
    parsons('Recursive binary search: does sorted `v` contain 7? It prints `1`.', ['bs←{0=≢⍵:0 ⋄ m←⌈2÷⍨≢⍵ ⋄ ⍺=⍵[m]:1 ⋄ ⍺<⍵[m]:⍺ ∇(m-1)↑⍵ ⋄ ⍺ ∇ m↓⍵}', 'v←1 3 5 7 9 11', '7 bs v'], ['7 bs ⌽v']),
    code({ prompt: 'Write `msort←{…}`, a merge sort: split in half, sort each half recursively, merge with `{v←⍺,⍵ ⋄ v[⍋v]}`. Print `msort 5 2 8 1 9 3`.', starter: 'msort←{\n  ⍵\n}\nmsort 5 2 8 1 9 3', expected: '1 2 3 5 8 9', solution: 'msort←{\n  1≥≢⍵:⍵\n  h←⌊2÷⍨≢⍵\n  a←∇ h↑⍵\n  b←∇ h↓⍵\n  v←a,b\n  v[⍋v]\n}\nmsort 5 2 8 1 9 3', hint: 'Base case `1≥≢⍵:⍵`. Recurse on `h↑⍵` and `h↓⍵`, then merge.' }),
  ]),

  level('apl-49', 'Quicksort', 'A classic, in one line', [
    learn('The idea', 'Quicksort picks a **pivot**, splits the rest into smaller, equal and larger items, and sorts the smaller and larger parts recursively.', L('      v←5 2 8 2 9', '      p←⊃v', '      (v<p)/v', '2 2', '      (v>p)/v', '8 9')),
    predict('v←3 1 4 1 5 ⋄ (v<3)/v', '1 1', ['3 4 5', '1 4 1', '2']),
    learn('All together', 'Put the pieces in order: sorted smaller items, the pivots, sorted larger items.', L('      qs←{1≥≢⍵:⍵ ⋄ p←⊃⍵ ⋄ (∇(⍵<p)/⍵),((⍵=p)/⍵),∇(⍵>p)/⍵}', '      qs 3 1 4 1 5 9 2 6', '1 1 2 3 4 5 6 9')),
    quiz('Why keep `(⍵=p)/⍵` separately?', 'Duplicates of the pivot go in the middle and never need sorting', ['To remove duplicates', 'Because `<` cannot see equal items', 'It is just for speed'], 'If equal items went into a recursive part, a vector of equal items would never get smaller.'),
    predict('qs←{1≥≢⍵:⍵ ⋄ p←⊃⍵ ⋄ (∇(⍵<p)/⍵),((⍵=p)/⍵),∇(⍵>p)/⍵} ⋄ qs 4 4 1 4', '1 4 4 4', ['1 4', '4 4 1 4', '4 4 4 1'], 'All three 4s are pivots and land in the middle.'),
    predict('rqs←{1≥≢⍵:⍵ ⋄ p←⊃⍵ ⋄ (∇(⍵>p)/⍵),((⍵=p)/⍵),∇(⍵<p)/⍵} ⋄ rqs 2 7 1', '7 2 1', ['1 2 7', '2 7 1', '7 1 2'], 'Swapping the two comparisons sorts downward.'),
    fill('Complete the quicksort.', 'qs←{1≥≢⍵:⍵ ⋄ p←⊃⍵ ⋄ (∇(⍵<p)/⍵),((⍵=p)/⍵),___(⍵>p)/⍵} ⋄ qs 3 2 1', ['∇'], 'The larger part is sorted recursively too.'),
    code({ prompt: 'Write `qs←{…}` yourself and print `qs 9 4 7 1 4 3`.', starter: 'qs←{\n  ⍵\n}\nqs 9 4 7 1 4 3', expected: '1 3 4 4 7 9', solution: 'qs←{\n  1≥≢⍵:⍵\n  p←⊃⍵\n  (∇(⍵<p)/⍵),((⍵=p)/⍵),∇(⍵>p)/⍵\n}\nqs 9 4 7 1 4 3', hint: 'Base case, pivot, then the three parts.' }),
  ]),

  level('apl-50', 'Boss: The Recursive Lich', 'Dfns, guards and recursion', [
    predict('{⍺←10 ⋄ ⍺-⍵}3', '7', ['¯7', '3', '13']),
    predict("{⍵<0:'neg' ⋄ ⍵=0:'zero' ⋄ 'pos'}0", 'zero', ['neg', 'pos', '0']),
    predict('{⍵≤1:⍵ ⋄ ∇ ⍵-2}9', '1', ['0', '9', '2'], 'Subtract 2 until at most 1: the parity.'),
    quiz('Inside a dfn, what does `∇` stand for?', 'The dfn itself', ['The left argument', 'The result', 'A loop'], '`∇` lets a dfn call itself.'),
    code({ prompt: 'Write a recursive `pal←{…}` that checks whether a string is a palindrome **without using ⌽**: compare the first and last character and recurse on the middle. Print `pal \'racecar\'` (`1`).', starter: "pal←{\n  ⍵\n}\npal 'racecar'", expected: '1', solution: "pal←{\n  1≥≢⍵:1\n  (⊃⍵)≠⊃¯1↑⍵:0\n  ∇ 1↓¯1↓⍵\n}\npal 'racecar'", hint: 'Base case: length ≤ 1 is a palindrome. The last character is `⊃¯1↑⍵`, and the middle is `1↓¯1↓⍵`.' }),
    code({ prompt: 'Write `digits←{…}` that returns the decimal digits of a number **recursively** (no ⍕). Print `digits 4096` (`4 0 9 6`).', starter: 'digits←{\n  ⍵\n}\ndigits 4096', expected: '4 0 9 6', solution: 'digits←{\n  ⍵<10:,⍵\n  (∇⌊⍵÷10),10|⍵\n}\ndigits 4096', hint: 'The last digit is `10|⍵`; the rest are the digits of `⌊⍵÷10`.' }),
    code({ prompt: 'Write the operator `upto←{…}` so that `f upto n` applies f to the numbers 1 to n and sums the results. Print `{⍵*2}upto 4` (`30`).', starter: 'upto←{\n  ⍵\n}\n{⍵*2}upto 4', expected: '30', solution: 'upto←{\n  +/⍺⍺¨⍳⍵\n}\n{⍵*2}upto 4', hint: '`⍺⍺¨⍳⍵` applies the function to each number; sum them.' }),
  ], true),
];
