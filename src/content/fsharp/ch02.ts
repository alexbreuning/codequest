// F# chapter 2: types, formatting, strings, arrays and sequences.
import { L, code, fill, learn, level, predict, quiz } from '../helpers';

const JOIN = '|> Array.map string |> String.concat " " |> printfn "%s"';

export default [
  level('fs-11', 'Types and Conversions', 'int, float, string, char', [
    learn('No silent conversions', 'F# never converts between number types on its own. Use the conversion functions `int`, `float`, `string` and `char`.', L('let n = 7', 'let half = float n / 2.0', 'printfn "%.1f" half', 'printfn "%d" (int 3.99)', 'printfn "%s" (string 42 + "!")')),
    predict('printfn "%d" (int 3.99)', '3', ['4', '3.99', 'error'], '`int` cuts off the fraction.'),
    predict('printfn "%d" (int "42" + 1)', '43', ['421', '42', 'error']),
    quiz('What happens with `1 + 2.0`?', 'A compile error: int and float do not mix', ['3.0', '3', 'A warning, then 3.0'], 'Write `1.0 + 2.0` or `float 1 + 2.0`.'),
    predict('printfn "%.1f" (float 7 / 2.0)', '3.5', ['3.0', '3', '3.50']),
    learn('Characters', 'A `char` is written in single quotes. `int` gives its code, `char` turns a code back into a character; print one with `%c`.', L('let c = \'a\'', 'printfn "%d" (int c)', 'printfn "%c" (char 66)')),
    predict('printfn "%c" (char (int \'a\' + 1))', 'b', ['98', 'a1', "'b'"]),
    fill('Convert before dividing.', 'printfn "%.2f" (___ 5 / 2.0)', ['float'], 'It prints `2.50`.'),
    code({ prompt: 'Write **`average`** for a list of ints, returning a float.', starter: 'let average (xs: int list) =\n    0.0', harness: 'printfn "%.2f" (average [1; 2; 3; 4])\nprintfn "%.2f" (average [7])', expected: '2.50\n7.00', solution: 'let average (xs: int list) =\n    float (List.sum xs) / float (List.length xs)', hint: 'Convert both the sum and the length with `float`.' }),
  ]),

  level('fs-12', 'Formatting', 'sprintf and interpolated strings', [
    learn('sprintf', '`sprintf` works like `printfn` but returns the string instead of printing it. An interpolated string `$"…"` puts expressions inside `{ }`.', L('let s = sprintf "%d + %d = %d" 2 3 5', 'printfn "%s" s', 'let name = "Bo"', 'printfn "%s" $"Hi {name}, 2 * 21 = {2 * 21}"')),
    predict('printfn "%s" (sprintf "%d-%d" 3 4)', '3-4', ['7', '-1', '%d-%d']),
    predict(L('let name = "Bo"', 'printfn "%s" $"Hi {name}!"'), 'Hi Bo!', ['Hi {name}!', 'Hi name!', '$Hi Bo!']),
    predict('printfn "%s" $"{2 + 3} items"', '5 items', ['2 + 3 items', '{5} items', '23 items']),
    quiz('What is the difference between `printfn` and `sprintf`?', '`printfn` prints; `sprintf` returns the text as a string', ['None', '`sprintf` is faster', '`sprintf` only works with numbers'], 'Use sprintf to build text for later.'),
    learn('Precision', '`%.2f` rounds a float to two decimals; `%b` prints a bool; `%s` a string.', L('printfn "%.2f" 3.14159', 'printfn "%b" (3 > 2)')),
    fill('Build a string without printing it.', 'let s = ___ "%d apples" 3\nprintfn "%s" s', ['sprintf'], 'It prints `3 apples`.'),
    code({ prompt: 'Write **`label name score`** returning `"<name>: <score> pts"`.', starter: 'let label (name: string) (score: int) =\n    ""', harness: 'printfn "%s" (label "Ann" 42)\nprintfn "%s" (label "Bo" 7)', expected: 'Ann: 42 pts\nBo: 7 pts', solution: 'let label (name: string) (score: int) =\n    sprintf "%s: %d pts" name score', hint: '`sprintf "%s: %d pts" name score`, or an interpolated string.' }),
    code({ prompt: 'Write **`money`** that formats a float as dollars with two decimals, like `$3.50`.', starter: 'let money (x: float) =\n    ""', harness: 'printfn "%s" (money 3.5)\nprintfn "%s" (money 10.0)', expected: '$3.50\n$10.00', solution: 'let money (x: float) =\n    sprintf "$%.2f" x', hint: 'The `$` is just a character inside the format string.' }),
  ]),

  level('fs-13', 'if Expressions', 'Choosing a value', [
    learn('if is an expression', '`if … then … else …` produces a value, so both branches must have the same type. Chain more tests with `elif`.', L('let describe n =', '    if n > 0 then "positive"', '    elif n < 0 then "negative"', '    else "zero"', '', 'printfn "%s" (describe 5)', 'printfn "%s" (describe 0)')),
    predict(L('let x = 7', 'printfn "%s" (if x > 5 then "big" else "small")'), 'big', ['small', 'true', '7']),
    predict(L('let sign n = if n > 0 then 1 elif n < 0 then -1 else 0', 'printfn "%d %d %d" (sign 5) (sign (-3)) (sign 0)'), '1 -1 0', ['1 1 0', '5 -3 0', '1 -1 -1']),
    quiz('Why does `let s = if x > 0 then "pos"` not compile?', 'Without else the expression is unit, which does not match a string branch', ['`if` needs parentheses', 'Strings cannot be returned', '`then` is misspelled'], 'An if without else must return unit.'),
    learn('if for side effects', 'An `if` without `else` is fine when the branch only does something, like printing (its type is `unit`).', L('let n = 4', 'if n % 2 = 0 then printfn "even"', 'printfn "done"')),
    predict(L('let n = 3', 'if n % 2 = 0 then printfn "even"', 'printfn "done"'), 'done', ['even\ndone', 'odd\ndone', 'nothing']),
    fill('Absolute value.', 'let absolute n = if n < 0 then ___ else n\nprintfn "%d" (absolute (-5))', [['-n', '0 - n']], 'It prints `5`.'),
    code({ prompt: 'Write **`grade score`**: `"A"` for 90 and up, `"B"` for 80 and up, `"C"` for 70 and up, otherwise `"F"`.', starter: 'let grade score =\n    "F"', harness: 'for s in [95; 85; 72; 10] do printfn "%s" (grade s)', expected: 'A\nB\nC\nF', solution: 'let grade score =\n    if score >= 90 then "A"\n    elif score >= 80 then "B"\n    elif score >= 70 then "C"\n    else "F"', hint: 'Test the highest grade first with `elif` chains.' }),
  ]),

  level('fs-14', 'Tuples', 'Several values in one', [
    learn('Pairs and triples', 'A tuple groups a fixed number of values, possibly of different types. Take it apart with `fst`/`snd` or with a `let` pattern.', L('let pair = (3, "three")', 'printfn "%d %s" (fst pair) (snd pair)', 'let (n, word) = pair', 'printfn "%s=%d" word n')),
    predict(L('let (q, r) = (17 / 5, 17 % 5)', 'printfn "%d %d" q r'), '3 2', ['3.4 2', '2 3', '3 0']),
    predict(L('let swap (a, b) = (b, a)', 'let (x, y) = swap (1, 2)', 'printfn "%d %d" x y'), '2 1', ['1 2', '(2, 1)', 'error']),
    quiz('How does a tuple differ from a list?', 'A tuple has a fixed size and its parts can have different types', ['A tuple can grow', 'There is no difference', 'A tuple can only hold numbers'], '`(1, "a", true)` is an `int * string * bool`.'),
    predict(L('let (a, _, c) = (1, 2, 3)', 'printfn "%d" (a + c)'), '4', ['6', '3', 'error'], '`_` ignores a part.'),
    learn('Returning several results', 'A function can return a tuple to give back more than one value.', L('let divRem a b = (a / b, a % b)', 'let (d, m) = divRem 20 6', 'printfn "%d remainder %d" d m')),
    fill('Get the second part.', 'let p = (3, "x")\nprintfn "%s" (___ p)', ['snd'], 'It prints `x`.'),
    code({ prompt: 'Write **`minMax`** returning the smallest and largest number of a list as a tuple.', starter: 'let minMax (xs: int list) =\n    (0, 0)', harness: 'let (lo, hi) = minMax [4; 9; 1; 7]\nprintfn "%d %d" lo hi', expected: '1 9', solution: 'let minMax (xs: int list) =\n    (List.min xs, List.max xs)', hint: '`(List.min xs, List.max xs)`' }),
  ]),

  level('fs-15', 'Generics', 'Functions for any type', [
    learn('Automatic generalisation', 'If a function does not care about the type of a value, F# makes it **generic**: its type uses variables like `\'a`.', L('let twice f x = f (f x)', 'printfn "%d" (twice (fun n -> n * 3) 2)', 'printfn "%s" (twice (fun s -> s + "!") "hi")')),
    predict(L('let twice f x = f (f x)', 'printfn "%d" (twice (fun n -> n + 10) 1)'), '21', ['11', '12', '20']),
    quiz('What type does F# infer for `let first (a, _) = a`?', "`'a * 'b -> 'a`", ['`int * int -> int`', '`obj -> obj`', 'It does not compile'], 'Nothing restricts the types, so they stay generic.'),
    predict(L('let pairUp x = (x, x)', 'let (a, b) = pairUp "go"', 'printfn "%s%s" a b'), 'gogo', ['go', '(go, go)', 'error']),
    learn('Constraints', 'Some generic functions need a capability, such as comparison. `List.max` works for any type that can be compared, like strings.', L('printfn "%s" (List.max ["pear"; "apple"; "fig"])', 'printfn "%d" (List.max [3; 9; 2])')),
    predict('printfn "%s" (List.max ["pear"; "apple"; "fig"])', 'pear', ['apple', 'fig', '5']),
    fill('Make a list of n copies.', 'let copies n x = List.___ n x\nprintfn "%A" (copies 3 7)', ['replicate'], 'It prints `[7; 7; 7]`.'),
    code({ prompt: 'Write a generic **`lastOr fallback xs`**: the last item, or fallback when the list is empty.', starter: 'let lastOr fallback xs =\n    fallback', harness: 'printfn "%d" (lastOr 0 [1; 2; 3])\nprintfn "%s" (lastOr "none" [])', expected: '3\nnone', solution: 'let lastOr fallback xs =\n    if List.isEmpty xs then fallback else List.last xs', hint: '`List.isEmpty` and `List.last`.' }),
  ]),

  level('fs-16', 'Units of Measure', 'Numbers that know their units', [
    learn('Measures', 'Declare a unit with `[<Measure>]` and attach it to numbers like `100.0<m>`. The compiler checks that units fit together, and derives new ones like `m/s`.', L('[<Measure>] type m', '[<Measure>] type s', '', 'let distance = 100.0<m>', 'let time = 9.58<s>', 'let speed = distance / time', 'printfn "%.2f m/s" (float speed)')),
    quiz('What happens with `100.0<m> + 9.58<s>`?', 'A compile error: metres and seconds cannot be added', ['109.58', 'A runtime error', '100.0'], 'Units are checked at compile time.'),
    predict(L('[<Measure>] type cm', 'let a = 3.0<cm>', 'let b = 4.5<cm>', 'printfn "%.1f" (float (a + b))'), '7.5', ['7.5cm', '13.5', 'error']),
    learn('Converting units', 'A conversion factor is just a number with a unit like `cm/m`. Multiplying cancels the units.', L('[<Measure>] type m', '[<Measure>] type cm', '', 'let cmPerM = 100.0<cm/m>', 'let toCm (x: float<m>) = x * cmPerM', 'printfn "%.0f" (float (toCm 2.5<m>))')),
    predict(L('[<Measure>] type m', '[<Measure>] type cm', 'let cmPerM = 100.0<cm/m>', 'let h = 1.8<m> * cmPerM', 'printfn "%.0f" (float h)'), '180', ['1.8', '18', '1800']),
    quiz('What do units of measure cost when the program runs?', 'Nothing: they are erased after type checking', ['Each number stores its unit', 'A small slowdown on every operation', 'They only work in .NET'], 'They are a compile-time safety net.'),
    fill('Metres times metres.', '[<Measure>] type m\nlet area : float<___> = 3.0<m> * 2.0<m>\nprintfn "%.1f" (float area)', [['m^2', 'm*m']], 'It prints `6.0`.'),
    code({ prompt: 'Write **`bmi`** that takes a weight in kg and a height in m and returns kg/m².', starter: '[<Measure>] type kg\n[<Measure>] type m\n\nlet bmi (w: float<kg>) (h: float<m>) : float<kg/m^2> =\n    0.0<kg/m^2>', harness: 'printfn "%.1f" (float (bmi 70.0<kg> 1.75<m>))', expected: '22.9', solution: '[<Measure>] type kg\n[<Measure>] type m\n\nlet bmi (w: float<kg>) (h: float<m>) : float<kg/m^2> =\n    w / (h * h)', hint: 'Weight divided by height squared; the units work out by themselves.' }),
  ]),

  level('fs-17', 'Strings', '.NET string methods', [
    learn('Methods', 'Strings have methods such as `.Length`, `.ToUpper()`, `.Contains`, `.Replace` and `.Trim()`. Index with `s.[i]` and slice with `s.[a..b]`.', L('let s = "Harbor"', 'printfn "%d" s.Length', 'printfn "%s" (s.ToUpper())', 'printfn "%c" s.[0]', 'printfn "%s" s.[1..3]')),
    predict(L('let s = "Harbor"', 'printfn "%c %d" s.[0] s.Length'), 'H 6', ['H 5', 'h 6', 'Harbor 6']),
    predict('printfn "%s" ("banana".Replace("a", "o"))', 'bonono', ['bonana', 'banana', 'bnn']),
    predict('printfn "%s" ("hello world".[0..4])', 'hello', ['hell', 'hello ', 'h']),
    quiz('What does `s.ToUpper()` do to `s`?', 'Nothing: it returns a new string, and s is unchanged', ['It changes s in place', 'It raises an error if s is upper case', 'It returns unit'], 'Strings are immutable.'),
    learn('Splitting and joining', '`.Split` breaks a string into an array; `String.concat sep parts` joins them again.', L('let parts = "a,b,c".Split(\',\')', 'printfn "%d" parts.Length', 'printfn "%s" (String.concat " | " parts)')),
    predict('printfn "%s" (String.concat "-" ["x"; "y"; "z"])', 'x-y-z', ['xyz', 'x-y-z-', '[x-y-z]']),
    fill('Remove the spaces at both ends.', 'printfn "[%s]" ("  pad  ".___())', ['Trim'], 'It prints `[pad]`.'),
    code({ prompt: 'Write **`initials`**: `"Ada Lovelace"` → `"A.L."`.', starter: 'let initials (name: string) =\n    ""', harness: 'printfn "%s" (initials "Ada Lovelace")\nprintfn "%s" (initials "Grace Brewster Hopper")', expected: 'A.L.\nG.B.H.', solution: 'let initials (name: string) =\n    name.Split(\' \')\n    |> Array.map (fun w -> string w.[0] + ".")\n    |> String.concat ""', hint: 'Split on spaces, map each word to its first letter plus ".", then concat.' }),
  ]),

  level('fs-18', 'Arrays', 'Fixed size, fast access', [
    learn('Arrays', 'Arrays use `[| … |]`. They have a fixed length, fast indexing with `a.[i]`, and elements that can be **changed** with `<-`.', L('let a = [| 10; 20; 30 |]', 'a.[0] <- 5', 'printfn "%d %d" a.[0] a.Length', 'printfn "%d" (Array.sum a)')),
    predict(L('let a = [| 10; 20; 30 |]', 'a.[1] <- 99', 'printfn "%d" (Array.sum a)'), '139', ['60', '99', 'error'], 'The array is not mutable as a binding, but its elements are.'),
    predict(L('let a = Array.init 5 (fun i -> i * i)', 'printfn "%d" a.[4]'), '16', ['25', '4', '9']),
    quiz('Which is true for arrays but not for F# lists?', 'Elements can be changed in place', ['They can hold strings', 'They can be mapped', 'They have a length'], 'Lists are immutable; arrays are mutable.'),
    learn('Printing arrays', 'To print an array\'s items, turn them into strings and join them.', L('[| 3; 1; 2 |]', JOIN)),
    predict(L('[| 3; 1; 2 |]', '|> Array.sort', '|> Array.map string', '|> String.concat ","', '|> printfn "%s"'), '1,2,3', ['3,1,2', '3,2,1', '[|1; 2; 3|]']),
    fill('An array of three zeros.', 'let a = Array.___ 3 0\nprintfn "%d" a.Length', [['create', 'replicate']], 'It prints `3`.'),
    code({ prompt: 'Write **`rotate`**: return a new array with the first element moved to the end.', starter: 'let rotate (a: int[]) =\n    a', harness: `rotate [| 1; 2; 3; 4 |] ${JOIN}`, expected: '2 3 4 1', solution: 'let rotate (a: int[]) =\n    Array.append a.[1..] [| a.[0] |]', hint: '`a.[1..]` is everything after the first element.' }),
  ]),

  level('fs-19', 'Sequences', 'Lazy and possibly endless', [
    learn('seq', 'A `seq` is computed **lazily**, item by item, so it can even be infinite. Convert to a list with `Seq.toList` when you need one.', L('let evens = Seq.initInfinite (fun i -> i * 2)', 'evens |> Seq.take 5 |> Seq.toList |> printfn "%A"')),
    predict('Seq.initInfinite (fun i -> i * 2) |> Seq.take 4 |> Seq.toList |> printfn "%A"', '[0; 2; 4; 6]', ['[2; 4; 6; 8]', '[0; 1; 2; 3]', 'it runs forever']),
    predict('seq { 1 .. 10 } |> Seq.filter (fun x -> x % 4 = 0) |> Seq.toList |> printfn "%A"', '[4; 8]', ['[4; 8; 12]', '[1; 5; 9]', '[2; 4; 6; 8; 10]']),
    quiz('What is the main difference between a seq and a list?', 'A seq is computed lazily, on demand', ['A seq is sorted', 'A list can be infinite', 'A seq cannot be filtered'], 'Lists are built in full right away.'),
    learn('Sequence expressions', 'Inside `seq { }` you can loop with `for` and produce items with `yield`.', L('let squares = seq { for i in 1 .. 4 do yield i * i }', 'squares |> Seq.toList |> printfn "%A"')),
    predict(L('seq {', '    for i in 1 .. 3 do', '        yield i', '        yield -i', '}', '|> Seq.toList', '|> printfn "%A"'), '[1; -1; 2; -2; 3; -3]', ['[1; 2; 3; -1; -2; -3]', '[1; 2; 3]', '[0; 0; 0]']),
    fill('Take the first three.', 'Seq.initInfinite id |> Seq.___ 3 |> Seq.toList |> printfn "%A"', ['take'], 'It prints `[0; 1; 2]`.'),
    code({ prompt: 'Write **`squaresBelow n`**: the list of square numbers 1, 4, 9, … that are below n. Use an infinite sequence and `Seq.takeWhile`.', starter: 'let squaresBelow n : int list =\n    []', harness: 'printfn "%A" (squaresBelow 50)', expected: '[1; 4; 9; 16; 25; 36; 49]', solution: 'let squaresBelow n : int list =\n    Seq.initInfinite (fun i -> (i + 1) * (i + 1))\n    |> Seq.takeWhile (fun x -> x < n)\n    |> Seq.toList', hint: '`Seq.initInfinite (fun i -> (i + 1) * (i + 1))`, then takeWhile, then toList.' }),
  ]),

  level('fs-20', 'Boss: The Customs House', 'Types, text, arrays and sequences', [
    predict('printfn "%d" (int "7" * int 2.9)', '14', ['21', '20', 'error']),
    predict(L('let (a, b) = (5, "five")', 'printfn "%s" (sprintf "%s=%d" b a)'), 'five=5', ['5=five', '%s=%d', 'error']),
    predict(L('let a = [| 1; 2; 3 |]', 'a.[2] <- a.[0] + a.[1]', 'printfn "%d" (Array.sum a)'), '6', ['9', '3', 'error']),
    quiz('Which collection is lazy?', '`seq`', ['`list`', '`array`', '`string`'], 'Only the items that are asked for get computed.'),
    code({ prompt: 'Write **`clock secs`** formatting a number of seconds as `mm:ss` with two digits each.', starter: 'let clock (secs: int) =\n    ""', harness: 'printfn "%s" (clock 125)\nprintfn "%s" (clock 3600)\nprintfn "%s" (clock 9)', expected: '02:05\n60:00\n00:09', solution: 'let clock (secs: int) =\n    sprintf "%02d:%02d" (secs / 60) (secs % 60)', hint: '`%02d` pads a number to two digits with a leading zero.' }),
    code({ prompt: 'Write **`longestWord`** returning the longest word and its length as a tuple (the first one on a tie).', starter: 'let longestWord (s: string) =\n    ("", 0)', harness: 'let (w, n) = longestWord "the quick brown fox"\nprintfn "%s %d" w n', expected: 'quick 5', solution: 'let longestWord (s: string) =\n    let w = s.Split(\' \') |> Array.maxBy (fun w -> w.Length)\n    (w, w.Length)', hint: '`Array.maxBy (fun w -> w.Length)` returns the first longest word.' }),
    code({ prompt: 'With units `km` and `h`, write **`travelTime`** returning the hours needed to travel a distance at a speed.', starter: '[<Measure>] type km\n[<Measure>] type h\n\nlet travelTime (d: float<km>) (v: float<km/h>) : float<h> =\n    0.0<h>', harness: 'printfn "%.1f" (float (travelTime 150.0<km> 60.0<km/h>))', expected: '2.5', solution: '[<Measure>] type km\n[<Measure>] type h\n\nlet travelTime (d: float<km>) (v: float<km/h>) : float<h> =\n    d / v', hint: 'Distance divided by speed gives time; km / (km/h) = h.' }),
  ], true),
];
