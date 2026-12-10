// F# chapter 7: mutable state, loops, .NET collections and exceptions.
import { L, code, fill, learn, level, predict, quiz } from '../helpers';

const GEN = 'open System.Collections.Generic';
const JOIN = '|> Seq.map string |> String.concat " " |> printfn "%s"';

const SIEVE = [
  'let primesUpTo n =',
  '    let isPrime = Array.create (n + 1) true',
  '    isPrime.[0] <- false',
  '    isPrime.[1] <- false',
  '    for i in 2 .. n do',
  '        if isPrime.[i] then',
  '            for j in i * i .. i .. n do',
  '                isPrime.[j] <- false',
  '    [ for i in 2 .. n do if isPrime.[i] then yield i ]',
];

const REVERSE = [
  'let reverseInPlace (a: int[]) =',
  '    let mutable i = 0',
  '    let mutable j = a.Length - 1',
  '    while i < j do',
  '        let t = a.[i]',
  '        a.[i] <- a.[j]',
  '        a.[j] <- t',
  '        i <- i + 1',
  '        j <- j - 1',
];

export default [
  level('fs-61', 'Mutable Values', 'let mutable and <-', [
    learn('Changing a value', 'Values are immutable unless you say `let mutable`. Assign a new value with `<-`. Keep mutation local: it is a tool for loops and performance, not the default.', L('let mutable total = 0', 'total <- total + 5', 'total <- total * 2', 'printfn "%d" total')),
    predict(L('let mutable x = 3', 'x <- x * x', 'x <- x - 1', 'printfn "%d" x'), '8', ['3', '9', '2']),
    predict(L('let mutable s = ""', 'for c in "abc" do', '    s <- string c + s', 'printfn "%s" s'), 'cba', ['abc', 'c', 'a']),
    quiz('With `let mutable n = 1`, what is `n = 2`?', 'A comparison giving false, not an assignment', ['An assignment', 'A compile error', 'It sets n to 2 and returns true'], 'Assignment is `n <- 2`.'),
    predict(L('let mutable n = 1', 'let same = (n = 2)', 'printfn "%d %b" n same'), '1 false', ['2 true', '2 false', '1 true']),
    learn('for … in', 'A `for … in` loop runs its body for each item of a list, array, string or range.', L('let mutable sum = 0', 'for x in [3; 4; 5] do', '    sum <- sum + x', 'printfn "%d" sum')),
    fill('Count up.', 'let mutable count = 0\nfor _ in 1 .. 4 do\n    count ___ count + 1\nprintfn "%d" count', ['<-'], 'It prints `4`.'),
    code({ prompt: 'Write **`largest`** with a mutable variable and a `for` loop (no List.max).', starter: 'let largest (xs: int list) =\n    0', harness: 'printfn "%d" (largest [3; 9; 2])\nprintfn "%d" (largest [-5; -2; -9])', expected: '9\n-2', solution: 'let largest (xs: int list) =\n    let mutable best = List.head xs\n    for x in xs do\n        if x > best then best <- x\n    best', hint: 'Start from the first item, not 0, so negative lists work.' }),
  ]),

  level('fs-62', 'for Loops', 'Counting loops and comprehensions', [
    learn('Ranges and steps', '`for i in a .. b` counts up; `for i in a .. step .. b` uses a step; `for i = a downto b` counts down.', L('for i in 1 .. 3 do printfn "up %d" i', 'for i = 3 downto 1 do printfn "down %d" i', 'for i in 0 .. 5 .. 10 do printfn "step %d" i')),
    predict(L('let mutable s = ""', 'for i = 3 downto 1 do s <- s + string i', 'printfn "%s" s'), '321', ['123', '3', '3 2 1']),
    predict(L('let mutable s = ""', 'for i in 0 .. 5 .. 20 do s <- s + string i + ","', 'printfn "%s" s'), '0,5,10,15,20,', ['0,5,10,15,', '0,1,2,3,4,5,', '5,10,15,20,']),
    predict(L('for i in 1 .. 2 do', '    let mutable row = ""', '    for j in 1 .. 3 do', '        row <- row + string (i * j)', '    printfn "%s" row'), '123\n246', ['123246', '12\n24\n36', '1\n2\n3\n2\n4\n6']),
    quiz('Can you assign to the loop variable inside `for i in 1 .. 5 do`?', 'No: it is immutable', ['Yes, with `<-`', 'Yes, with `=`', 'Only in while loops'], 'Each pass gets a fresh `i`.'),
    learn('Comprehensions', 'The same `for` syntax builds lists: `->` yields one item per pass; `do … yield` can filter.', L('[ for i in 1 .. 4 -> i * i ] |> printfn "%A"', '[ for i in 1 .. 10 do if i % 3 = 0 then yield i ] |> printfn "%A"')),
    predict('[ for i in 1 .. 4 -> i * 10 ] |> printfn "%A"', '[10; 20; 30; 40]', ['[1; 2; 3; 4]', '[10; 40]', '100']),
    fill('Count down from 5.', 'let mutable s = ""\nfor i = 5 ___ 1 do s <- s + string i\nprintfn "%s" s', ['downto'], 'It prints `54321`.'),
    code({ prompt: 'Write **`triangle n`** that prints n rows of stars: 1 star, then 2, up to n.', starter: 'let triangle (n: int) =\n    ()', harness: 'triangle 3', expected: '*\n**\n***', solution: 'let triangle (n: int) =\n    for i in 1 .. n do\n        printfn "%s" (String.replicate i "*")', hint: '`String.replicate i "*"` makes a row.' }),
  ]),

  level('fs-63', 'while Loops', 'Repeat until done', [
    learn('while', '`while cond do body` repeats as long as cond holds. It needs mutable state to ever stop.', L('let mutable n = 27', 'let mutable steps = 0', 'while n <> 1 do', '    n <- if n % 2 = 0 then n / 2 else 3 * n + 1', '    steps <- steps + 1', 'printfn "%d" steps')),
    predict(L('let mutable x = 1', 'while x < 100 do', '    x <- x * 3', 'printfn "%d" x'), '243', ['81', '99', '100']),
    predict(L('let mutable i = 0', 'let mutable s = ""', 'while i < 3 do', '    s <- s + string i', '    i <- i + 1', 'printfn "%s" s'), '012', ['123', '0123', '01']),
    quiz('F# has no `break`. How do you stop a loop early?', 'Make the loop condition false, often with a flag variable', ['With `return`', 'With `exit`', 'You cannot'], 'Recursion or Seq functions like `tryFind` are other options.'),
    learn('Searching with a flag', 'A flag in the condition stops the search at the first hit.', L('let arr = [| 4; 8; 15; 16; 23 |]', 'let mutable i = 0', 'let mutable found = false', 'while i < arr.Length && not found do', '    if arr.[i] > 10 then found <- true else i <- i + 1', 'printfn "%d" i')),
    predict(L('let arr = [| 4; 8; 15; 16; 23 |]', 'let mutable i = 0', 'let mutable found = false', 'while i < arr.Length && not found do', '    if arr.[i] > 15 then found <- true else i <- i + 1', 'printfn "%d" i'), '3', ['2', '4', '16']),
    fill('Count the digits.', 'let mutable n = 4096\nlet mutable digits = 0\nwhile n ___ 0 do\n    n <- n / 10\n    digits <- digits + 1\nprintfn "%d" digits', [['>', '<>']], 'It prints `4`.'),
    code({ prompt: 'Write **`gcd a b`** with a while loop (Euclid: replace (a, b) with (b, a mod b) until b is 0).', starter: 'let gcd (a: int) (b: int) =\n    1', harness: 'printfn "%d" (gcd 48 18)\nprintfn "%d" (gcd 17 5)', expected: '6\n1', solution: 'let gcd (a: int) (b: int) =\n    let mutable x = a\n    let mutable y = b\n    while y <> 0 do\n        let t = y\n        y <- x % y\n        x <- t\n    x', hint: 'Copy the arguments into mutable variables first.' }),
  ]),

  level('fs-64', 'ResizeArray', 'A list you can grow', [
    learn('ResizeArray', '`ResizeArray` is .NET\'s growable `List<T>`: add, insert and remove items in place, and index quickly.', L('let items = ResizeArray<string>()', 'items.Add "a"', 'items.Add "b"', 'printfn "%d %s" items.Count items.[0]')),
    predict(L('let xs = ResizeArray [1; 2; 3]', 'xs.Add 4', 'xs.RemoveAt 0', 'printfn "%d %d" xs.Count xs.[0]'), '3 2', ['4 1', '3 1', '4 2']),
    predict(L('let xs = ResizeArray<int>()', 'for i in 1 .. 5 do', '    if i % 2 = 1 then xs.Add (i * 10)', `xs ${JOIN}`), '10 30 50', ['10 20 30 40 50', '1 3 5', '30 50']),
    quiz('How does a ResizeArray differ from an F# list?', 'It is mutable and has fast indexing; an F# list is immutable', ['It is lazy', 'It can only hold ints', 'There is no difference'], 'It is the same type as C#\'s `List<T>`.'),
    predict(L('let xs = ResizeArray ["b"; "a"; "c"]', 'xs.Sort()', 'xs |> List.ofSeq |> printfn "%A"'), '["a"; "b"; "c"]', ['["b"; "a"; "c"]', '["c"; "b"; "a"]', '()']),
    predict(L('let xs = ResizeArray [1; 2]', 'xs.Insert(1, 7)', 'xs |> List.ofSeq |> printfn "%A"'), '[1; 7; 2]', ['[7; 1; 2]', '[1; 2; 7]', '[1; 7]']),
    fill('Append to the log.', 'let log = ResizeArray<string>()\nlog.___ "started"\nprintfn "%d" log.Count', ['Add'], 'It prints `1`.'),
    code({ prompt: 'Write **`applyEdits`**: keep every word, except that `"undo"` removes the last kept word (if any). Use a ResizeArray and return a list.', starter: 'let applyEdits (cmds: string list) : string list =\n    cmds', harness: 'applyEdits ["a"; "b"; "undo"; "c"] |> printfn "%A"\napplyEdits ["undo"; "x"; "undo"] |> printfn "%A"', expected: '["a"; "c"]\n[]', solution: 'let applyEdits (cmds: string list) : string list =\n    let kept = ResizeArray<string>()\n    for c in cmds do\n        if c = "undo" then\n            if kept.Count > 0 then kept.RemoveAt(kept.Count - 1)\n        else kept.Add c\n    List.ofSeq kept', hint: '`RemoveAt(kept.Count - 1)` drops the last item.' }),
  ]),

  level('fs-65', 'Dictionary', 'Fast mutable lookups', [
    learn('Dictionary', '`Dictionary<K, V>` is a mutable hash table. Set entries with `d.[k] <- v`; check with `ContainsKey`.', L(GEN, '', 'let counts = Dictionary<string, int>()', 'for w in ["a"; "b"; "a"] do', '    if counts.ContainsKey w then counts.[w] <- counts.[w] + 1', '    else counts.[w] <- 1', 'printfn "%d %d" counts.["a"] counts.["b"]')),
    predict(L(GEN, '', 'let d = Dictionary<string, int>()', 'd.["x"] <- 1', 'd.["x"] <- 5', 'printfn "%d %d" d.Count d.["x"]'), '1 5', ['2 5', '1 1', '2 6']),
    learn('TryGetValue', '`TryGetValue` returns a pair (found, value) that you can match on, avoiding a crash for missing keys.', L(GEN, '', 'let d = Dictionary<string, int>()', 'd.["a"] <- 1', 'match d.TryGetValue "a" with', '| true, v -> printfn "found %d" v', '| _ -> printfn "missing"')),
    predict(L(GEN, '', 'let d = Dictionary<string, int>()', 'd.["a"] <- 1', 'match d.TryGetValue "z" with', '| true, v -> printfn "found %d" v', '| _ -> printfn "missing"'), 'missing', ['found 0', 'found 1', 'error']),
    quiz('When would you choose a Dictionary over a Map?', 'When you update a table many times in place and want fast lookups', ['When you need sorted keys', 'When the data must never change', 'Never'], 'Map is immutable and sorted; Dictionary is mutable and hashed.'),
    predict(L(GEN, '', 'let d = Dictionary<string, int>()', 'd.["x"] <- 1', 'd.["y"] <- 2', 'for KeyValue (k, v) in d do printfn "%s=%d" k v'), 'x=1\ny=2', ['y=2\nx=1', 'x=2\ny=1', '2']),
    fill('Create missing entries.', 'open System.Collections.Generic\n\nlet d = Dictionary<string, int>()\nlet k = "n"\nif not (d.___ k) then d.[k] <- 0\nprintfn "%d" d.[k]', ['ContainsKey'], 'It prints `0`.'),
    code({ prompt: 'Write **`charFreq`** returning a Dictionary from each character to how often it appears.', starter: 'open System.Collections.Generic\n\nlet charFreq (s: string) =\n    Dictionary<char, int>()', harness: 'let d = charFreq "hello world"\nprintfn "%d %d %d" d.[\'l\'] d.[\'o\'] d.Count', expected: '3 2 8', solution: 'open System.Collections.Generic\n\nlet charFreq (s: string) =\n    let d = Dictionary<char, int>()\n    for c in s do\n        if d.ContainsKey c then d.[c] <- d.[c] + 1\n        else d.[c] <- 1\n    d', hint: 'Loop over the string and count like the word counter.' }),
  ]),

  level('fs-66', 'HashSet', 'Remembering what you have seen', [
    learn('HashSet', '`HashSet<T>` is a mutable set. `Add` returns true if the item was new and false if it was already there.', L(GEN, '', 'let seen = HashSet<int>()', 'printfn "%b" (seen.Add 3)', 'printfn "%b" (seen.Add 3)', 'printfn "%d" seen.Count')),
    predict(L(GEN, '', 'let seen = HashSet<int>()', 'printfn "%b %b %d" (seen.Add 3) (seen.Add 3) seen.Count'), 'true false 1', ['true true 2', 'false false 0', 'true false 2']),
    predict(L(GEN, '', 'let firstDup (xs: int list) =', '    let seen = HashSet<int>()', '    xs |> List.tryFind (fun x -> not (seen.Add x))', '', 'match firstDup [3; 1; 4; 1; 5] with', '| Some d -> printfn "%d" d', '| None -> printfn "none"'), '1', ['3', 'none', '4']),
    quiz('How does a HashSet differ from F#\'s Set?', 'It is mutable and unordered; Set is immutable and sorted', ['It allows duplicates', 'It is slower', 'It can only hold strings'], 'Use HashSet inside imperative code.'),
    predict(L(GEN, '', 'let s = HashSet<string>(["a"; "b"])', 's.UnionWith(["b"; "c"])', 'printfn "%d %b" s.Count (s.Contains "c")'), '3 true', ['4 true', '3 false', '2 true']),
    learn('Visited sets', 'A typical use: remember visited positions while exploring.', L(GEN, '', 'let visited = HashSet<int * int>()', 'visited.Add((0, 0)) |> ignore', 'visited.Add((0, 1)) |> ignore', 'printfn "%b" (visited.Contains((0, 1)))')),
    fill('Have we seen it?', 'open System.Collections.Generic\n\nlet seen = HashSet<string>(["x"])\nprintfn "%b" (seen.___ "x")', ['Contains'], 'It prints `true`.'),
    code({ prompt: 'Write **`uniqueInOrder`**: remove repeated words, keeping the first occurrence of each. Use a HashSet.', starter: 'open System.Collections.Generic\n\nlet uniqueInOrder (xs: string list) : string list =\n    xs', harness: 'uniqueInOrder ["b"; "a"; "b"; "c"; "a"] |> printfn "%A"', expected: '["b"; "a"; "c"]', solution: 'open System.Collections.Generic\n\nlet uniqueInOrder (xs: string list) : string list =\n    let seen = HashSet<string>()\n    xs |> List.filter (fun x -> seen.Add x)', hint: '`seen.Add x` is true exactly the first time.' }),
  ]),

  level('fs-67', 'Exceptions', 'try, with, finally', [
    learn('Catching errors', '`failwith msg` raises an exception. `try … with` catches it; the `Failure msg` pattern matches exceptions made by failwith.', L('let parseAge (s: string) =', '    if s <> "" && Seq.forall System.Char.IsDigit s then int s', '    else failwith ("not a number: " + s)', '', 'try', '    printfn "%d" (parseAge "42")', '    printfn "%d" (parseAge "x")', 'with', '| Failure msg -> printfn "error: %s" msg')),
    predict(L('let parseAge (s: string) =', '    if s <> "" && Seq.forall System.Char.IsDigit s then int s', '    else failwith ("not a number: " + s)', '', 'try', '    printfn "%d" (parseAge "42")', '    printfn "%d" (parseAge "x")', 'with', '| Failure msg -> printfn "error: %s" msg'), '42\nerror: not a number: x', ['error: not a number: x', '42\nx', '42']),
    learn('Your own exceptions', 'Declare an exception with `exception Name of data`, raise it with `raise`, and match it by name.', L('exception OutOfStock of string', '', 'let take item stock = if stock = 0 then raise (OutOfStock item) else stock - 1', '', 'try', '    printfn "%d" (take "pen" 2)', '    printfn "%d" (take "ink" 0)', 'with', '| OutOfStock item -> printfn "no %s" item')),
    predict(L('exception OutOfStock of string', '', 'let take item stock = if stock = 0 then raise (OutOfStock item) else stock - 1', '', 'try', '    printfn "%d" (take "ink" 0)', '    printfn "%d" (take "pen" 2)', 'with', '| OutOfStock item -> printfn "no %s" item'), 'no ink', ['no ink\n1', '1\nno ink', '-1\n1'], 'The second line never runs.'),
    learn('finally', '`try … finally` runs the cleanup whether or not an exception happens.', L('let work () =', '    try', '        printfn "working"', '        failwith "boom"', '    finally', '        printfn "cleanup"', '', 'try work () with Failure m -> printfn "caught %s" m')),
    predict(L('let work () =', '    try', '        printfn "working"', '        failwith "boom"', '    finally', '        printfn "cleanup"', '', 'try work () with Failure m -> printfn "caught %s" m'), 'working\ncleanup\ncaught boom', ['working\ncaught boom\ncleanup', 'working\ncaught boom', 'cleanup\ncaught boom']),
    quiz('When is Result better than exceptions?', 'For failures you expect and want the caller to handle', ['Never', 'For bugs in your code', 'Only for strings'], 'Keep exceptions for the truly unexpected.'),
    fill('Catch a failwith.', 'try\n    failwith "oops"\nwith\n| ___ msg -> printfn "%s" msg', ['Failure'], 'It prints `oops`.'),
    code({ prompt: 'Write **`safeRun f`**: run f; return `"ok <value>"`, or `"failed: <message>"` if it calls failwith.', starter: 'let safeRun (f: unit -> int) =\n    sprintf "ok %d" (f ())', harness: 'printfn "%s" (safeRun (fun () -> 6 * 7))\nprintfn "%s" (safeRun (fun () -> failwith "nope"))', expected: 'ok 42\nfailed: nope', solution: 'let safeRun (f: unit -> int) =\n    try\n        sprintf "ok %d" (f ())\n    with\n    | Failure m -> "failed: " + m', hint: 'Wrap the call in `try … with | Failure m -> …`.' }),
  ]),

  level('fs-68', 'Grids', 'Arrays of arrays', [
    learn('Jagged arrays', 'A grid can be an array of row arrays: `grid.[r].[c]`. `Array.init` builds each row with its own fresh array.', L('let grid = Array.init 2 (fun r -> Array.init 3 (fun c -> r * 3 + c))', 'printfn "%d" grid.[1].[2]', 'grid.[0].[0] <- 99', 'printfn "%d" grid.[0].[0]')),
    predict(L('let grid = [| [| 1; 2; 3 |]; [| 4; 5; 6 |] |]', 'printfn "%d" grid.[1].[2]'), '6', ['5', '3', '2']),
    predict(L('let m = Array.init 3 (fun r -> Array.init 3 (fun c -> if r = c then 1 else 0))', 'for row in m do', '    row |> Array.map string |> String.concat "" |> printfn "%s"'), '100\n010\n001', ['111\n000\n000', '001\n010\n100', '1\n1\n1']),
    quiz('Why is `Array.create 3 (Array.create 3 0)` a trap?', 'All three rows are the same array, so changing one changes them all', ['It has the wrong size', 'It is not mutable', 'It cannot be printed'], 'Use `Array.init` so each row is created separately.'),
    predict(L('let g = Array.create 2 (Array.create 2 0)', 'g.[0].[0] <- 5', 'printfn "%d" g.[1].[0]'), '5', ['0', 'error', '2']),
    predict(L('let lines = [| "#.."; ".#."; "..#" |]', 'lines |> Array.sumBy (fun l -> l |> Seq.filter ((=) \'#\') |> Seq.length) |> printfn "%d"'), '3', ['9', '1', '6']),
    fill('Set a cell.', 'let grid = Array.init 2 (fun _ -> Array.create 2 0)\ngrid.[1].[0] ___ 7\nprintfn "%d" grid.[1].[0]', ['<-'], 'It prints `7`.'),
    code({ prompt: 'Write **`transpose`** for a rectangular `int[][]`.', starter: 'let transpose (m: int[][]) : int[][] =\n    m', harness: 'for row in transpose [| [| 1; 2; 3 |]; [| 4; 5; 6 |] |] do\n    row |> Array.map string |> String.concat " " |> printfn "%s"', expected: '1 4\n2 5\n3 6', solution: 'let transpose (m: int[][]) : int[][] =\n    Array.init m.[0].Length (fun c -> Array.init m.Length (fun r -> m.[r].[c]))', hint: 'New row c is made of `m.[r].[c]` for every r.' }),
  ]),

  level('fs-69', 'Imperative Algorithms', 'In-place and array-based', [
    learn('Sieve of Eratosthenes', 'Mark multiples of each prime as not prime, in a bool array. Fast and simple.', L(...SIEVE, '', 'printfn "%A" (primesUpTo 30)')),
    predict(L(...SIEVE, '', 'printfn "%A" (primesUpTo 20)'), '[2; 3; 5; 7; 11; 13; 17; 19]', ['[2; 3; 5; 7; 9; 11; 13; 15; 17; 19]', '[1; 2; 3; 5; 7; 11; 13; 17; 19]', '[3; 5; 7; 11; 13; 17; 19]']),
    learn('Two pointers', 'Walk inward from both ends, swapping as you go, to reverse an array in place.', L(...REVERSE, '', 'let a = [| 1 .. 5 |]', 'reverseInPlace a', `a ${JOIN}`)),
    predict(L(...REVERSE, '', 'let a = [| 1 .. 4 |]', 'reverseInPlace a', `a ${JOIN}`), '4 3 2 1', ['1 2 3 4', '4 2 3 1', '2 1 4 3']),
    quiz('What is the benefit of an in-place algorithm?', 'It needs no extra copy of the data', ['It is always simpler', 'It works on immutable lists', 'It never has bugs'], 'Memory use stays constant.'),
    predict(L('let a = [| 1; 3; 4; 6; 9 |]', 'let mutable i = 0', 'let mutable j = a.Length - 1', 'while a.[i] + a.[j] <> 10 do', '    if a.[i] + a.[j] < 10 then i <- i + 1 else j <- j - 1', 'printfn "%d+%d" a.[i] a.[j]'), '1+9', ['4+6', '3+6', '9+1'], 'The very first pair already sums to 10.'),
    fill('Cross off the multiples.', [...SIEVE.slice(0, 7), '                isPrime.[j] <- ___', SIEVE[8], '', 'printfn "%A" (primesUpTo 10)'].join('\n'), ['false'], 'It prints `[2; 3; 5; 7]`.'),
    code({ prompt: 'Write **`bubbleSort`** that sorts an int array **in place**: repeatedly swap neighbours that are in the wrong order.', starter: 'let bubbleSort (a: int[]) =\n    ()', harness: `let a = [| 5; 1; 4; 2; 8 |]\nbubbleSort a\na ${JOIN}`, expected: '1 2 4 5 8', solution: 'let bubbleSort (a: int[]) =\n    for pass in 1 .. a.Length - 1 do\n        for i in 0 .. a.Length - 1 - pass do\n            if a.[i] > a.[i + 1] then\n                let t = a.[i]\n                a.[i] <- a.[i + 1]\n                a.[i + 1] <- t', hint: 'Two nested for loops; swap with a temporary.' }),
  ]),

  level('fs-70', 'Boss: The Engine Room', 'Loops, mutation and .NET collections', [
    predict(L('let mutable acc = 1', 'for i in 1 .. 4 do acc <- acc * i', 'printfn "%d" acc'), '24', ['10', '4', '1']),
    predict(L(GEN, '', 'let d = Dictionary<int, string>()', 'd.[1] <- "one"', 'd.[2] <- "two"', 'd.Remove 1 |> ignore', 'printfn "%d %b" d.Count (d.ContainsKey 1)'), '1 false', ['2 true', '1 true', '0 false']),
    predict(L('let mutable n = 0', 'try', '    n <- 1', '    failwith "stop"', '    n <- 2', 'with', '| Failure _ -> n <- n + 10', 'printfn "%d" n'), '11', ['12', '10', '1']),
    quiz('Which collection keeps items in order, allows duplicates, and can grow in place?', '`ResizeArray`', ['`HashSet`', '`Map`', '`Set`'], 'It is the .NET `List<T>`.'),
    code({ prompt: 'Write **`topWord`** using a Dictionary: the most frequent word as `"word:count"` (the first one seen wins a tie).', starter: 'open System.Collections.Generic\n\nlet topWord (text: string) =\n    ""', harness: 'printfn "%s" (topWord "the cat and the hat")\nprintfn "%s" (topWord "a b c")', expected: 'the:2\na:1', solution: 'open System.Collections.Generic\n\nlet topWord (text: string) =\n    let d = Dictionary<string, int>()\n    for w in text.Split(\' \') do\n        if d.ContainsKey w then d.[w] <- d.[w] + 1 else d.[w] <- 1\n    let mutable best = ""\n    let mutable count = 0\n    for KeyValue (w, n) in d do\n        if n > count then\n            best <- w\n            count <- n\n    sprintf "%s:%d" best count', hint: 'Count into a Dictionary, then loop once to find the largest count (use `>` so ties keep the first).' }),
    code({ prompt: 'The Josephus game: n people stand in a circle and every k-th person leaves. Write **`josephus n k`** returning the survivor (people are numbered from 1). Use a ResizeArray.', starter: 'let josephus (n: int) (k: int) =\n    1', harness: 'printfn "%d" (josephus 7 3)\nprintfn "%d" (josephus 5 2)', expected: '4\n3', solution: 'let josephus (n: int) (k: int) =\n    let people = ResizeArray [ 1 .. n ]\n    let mutable idx = 0\n    while people.Count > 1 do\n        idx <- (idx + k - 1) % people.Count\n        people.RemoveAt idx\n    people.[0]', hint: 'Keep an index; the next one to leave is `(idx + k - 1) % people.Count`.' }),
    code({ prompt: 'Write one step of the **Game of Life** on a grid of strings: a live cell (`#`) survives with 2 or 3 live neighbours, a dead cell (`.`) comes alive with exactly 3.', starter: 'let step (grid: string[]) : string[] =\n    grid', harness: 'step [| "....."; "..#.."; "..#.."; "..#.."; "....." |] |> Array.iter (printfn "%s")', expected: '.....\n.....\n.###.\n.....\n.....', solution: 'let step (grid: string[]) : string[] =\n    let h = grid.Length\n    let w = grid.[0].Length\n    let alive r c = r >= 0 && r < h && c >= 0 && c < w && grid.[r].[c] = \'#\'\n    Array.init h (fun r ->\n        Array.init w (fun c ->\n            let n =\n                [ for dr in -1 .. 1 do\n                    for dc in -1 .. 1 do\n                        if (dr, dc) <> (0, 0) && alive (r + dr) (c + dc) then yield 1 ]\n                |> List.sum\n            if n = 3 || (n = 2 && alive r c) then "#" else ".")\n        |> String.concat "")', hint: 'For each cell count the live neighbours among the 8 around it, staying inside the grid.' }),
  ], true),
];
