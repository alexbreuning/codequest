// F# chapter 8: sequence expressions, laziness and computation expressions.
import { L, code, fill, learn, level, predict, quiz } from '../helpers';

const MAYBE = [
  'type MaybeBuilder() =',
  '    member _.Bind(x, f) = Option.bind f x',
  '    member _.Return(x) = Some x',
  '',
  'let maybe = MaybeBuilder()',
];

const MAYBE_FULL = [
  'type MaybeBuilder() =',
  '    member _.Bind(x, f) = Option.bind f x',
  '    member _.Return(x) = Some x',
  '    member _.ReturnFrom(x) = x',
  '    member _.Zero() = None',
  '',
  'let maybe = MaybeBuilder()',
];

const SHOW_OPT = 'let show o = match o with Some v -> sprintf "Some %d" v | None -> "None"';

const DIV = [
  'let tryDiv a b = if b = 0 then None else Some (a / b)',
  '',
  'let calc a b c =',
  '    maybe {',
  '        let! x = tryDiv a b',
  '        let! y = tryDiv x c',
  '        return x + y',
  '    }',
];

const RESULT = [
  'type ResultBuilder() =',
  '    member _.Bind(x, f) = Result.bind f x',
  '    member _.Return(x) = Ok x',
  '',
  'let result = ResultBuilder()',
];

const AREA = [
  'let checkPositive n = if n > 0 then Ok n else Error (sprintf "%d is not positive" n)',
  '',
  'let area w h =',
  '    result {',
  '        let! w2 = checkPositive w',
  '        let! h2 = checkPositive h',
  '        return w2 * h2',
  '    }',
  '',
  'let show r = match r with Ok v -> sprintf "Ok %d" v | Error e -> "Error: " + e',
];

const LOGGED = [
  'type Logged<\'T> = { Value: \'T; Log: string list }',
  '',
  'type LoggedBuilder() =',
  '    member _.Bind(m: Logged<\'a>, f: \'a -> Logged<\'b>) : Logged<\'b> =',
  '        let next = f m.Value',
  '        { Value = next.Value; Log = m.Log @ next.Log }',
  '    member _.Return(x) = { Value = x; Log = [] }',
  '',
  'let logged = LoggedBuilder()',
  'let log msg x = { Value = x; Log = [ msg ] }',
];

export default [
  level('fs-71', 'Sequence Expressions', 'yield and yield!', [
    learn('Building sequences', 'Inside `seq { }`, `yield x` produces one item and `yield! xs` produces all the items of another sequence. Loops and ifs can be mixed in freely.', L('let numbers = seq {', '    yield 1', '    yield! [2; 3]', '    for i in 4 .. 5 do yield i * 10', '}', 'numbers |> Seq.toList |> printfn "%A"')),
    predict(L('let numbers = seq {', '    yield 1', '    yield! [2; 3]', '    for i in 4 .. 5 do yield i * 10', '}', 'numbers |> Seq.toList |> printfn "%A"'), '[1; 2; 3; 40; 50]', ['[1; [2; 3]; 40; 50]', '[1; 2; 3; 4; 5]', '[1; 40; 50]']),
    predict('seq { for i in 1 .. 6 do if i % 2 = 0 then yield i } |> Seq.toList |> printfn "%A"', '[2; 4; 6]', ['[1; 3; 5]', '[2; 4]', '[true; false]']),
    quiz('What is the difference between `yield` and `yield!`?', '`yield` adds one item; `yield!` adds every item of a sequence', ['`yield!` is louder', '`yield!` adds the item twice', 'None'], 'Without the `!`, yielding a list would add the list itself as one item.'),
    predict(L('seq {', '    yield! [1; 2]', '    yield! [1; 2]', '}', '|> Seq.length', '|> printfn "%d"'), '4', ['2', '1', '[1; 2; 1; 2]']),
    learn('The arrow shorthand', '`for x in xs -> e` is short for `for x in xs do yield e`.', L('seq { for i in 1 .. 3 -> i * i } |> Seq.toList |> printfn "%A"')),
    predict('seq { for c in "abc" -> System.Char.ToUpper c } |> Seq.map string |> String.concat "" |> printfn "%s"', 'ABC', ['abc', 'A', 'A B C']),
    fill('Include a whole list.', 'seq {\n    yield 1\n    ___ [2; 3]\n}\n|> Seq.toList\n|> printfn "%A"', ['yield!'], 'It prints `[1; 2; 3]`.'),
    code({ prompt: 'Write **`pairsUpTo n`**: a sequence of all pairs (i, j) with 1 ≤ i < j ≤ n.', starter: 'let pairsUpTo (n: int) : seq<int * int> =\n    Seq.empty', harness: 'pairsUpTo 3 |> Seq.map (fun (a, b) -> sprintf "%d-%d" a b) |> String.concat " " |> printfn "%s"', expected: '1-2 1-3 2-3', solution: 'let pairsUpTo (n: int) : seq<int * int> =\n    seq {\n        for i in 1 .. n do\n            for j in i + 1 .. n do\n                yield (i, j)\n    }', hint: 'Two nested loops; the inner one starts at `i + 1`.' }),
  ]),

  level('fs-72', 'Infinite Sequences', 'Recursion and Seq.unfold', [
    learn('Recursive generators', 'A sequence can yield itself again with `yield!`. Because sequences are lazy, this does not loop forever: only the items you ask for are made.', L('let rec countFrom n = seq {', '    yield n', '    yield! countFrom (n + 1)', '}', '', 'countFrom 5 |> Seq.take 3 |> Seq.toList |> printfn "%A"')),
    predict(L('let rec countFrom n = seq {', '    yield n', '    yield! countFrom (n + 1)', '}', '', 'countFrom 10 |> Seq.skip 2 |> Seq.head |> printfn "%d"'), '12', ['10', '11', 'it runs forever']),
    learn('Seq.unfold', '`Seq.unfold step state`: the step returns `Some (item, nextState)` to emit an item and continue, or `None` to stop.', L('let fibs = Seq.unfold (fun (a, b) -> Some (a, (b, a + b))) (0, 1)', 'fibs |> Seq.take 10 |> Seq.toList |> printfn "%A"')),
    predict('Seq.unfold (fun (a, b) -> Some (a, (b, a + b))) (0, 1) |> Seq.take 8 |> Seq.toList |> printfn "%A"', '[0; 1; 1; 2; 3; 5; 8; 13]', ['[1; 1; 2; 3; 5; 8; 13; 21]', '[0; 1; 2; 3; 4; 5; 6; 7]', '[(0, 1); (1, 1)]']),
    predict('Seq.unfold (fun n -> if n > 100 then None else Some (n, n * 3)) 1 |> Seq.toList |> printfn "%A"', '[1; 3; 9; 27; 81]', ['[1; 3; 9; 27; 81; 243]', '[3; 9; 27; 81]', '[1; 3; 9; 27]']),
    quiz('Why does `countFrom` not run forever?', 'Sequences are lazy: the next item is only made when someone asks for it', ['F# limits recursion to 100 steps', 'yield! stops after one call', 'It does run forever'], '`Seq.take 3` asks for exactly three items.'),
    predict('Seq.initInfinite id |> Seq.filter (fun x -> x % 7 = 3) |> Seq.item 2 |> printfn "%d"', '17', ['10', '3', '24']),
    fill('Generate 1 to 4.', 'Seq.___ (fun n -> if n > 4 then None else Some (n, n + 1)) 1 |> Seq.toList |> printfn "%A"', ['unfold'], 'It prints `[1; 2; 3; 4]`.'),
    code({ prompt: 'Write **`collatz n`** with `Seq.unfold`: the Collatz sequence from n, ending with 1.', starter: 'let collatz (n: int) : seq<int> =\n    Seq.empty', harness: 'collatz 6 |> Seq.toList |> printfn "%A"', expected: '[6; 3; 10; 5; 16; 8; 4; 2; 1]', solution: 'let collatz (n: int) : seq<int> =\n    Seq.unfold (fun x ->\n        if x = 0 then None\n        elif x = 1 then Some (1, 0)\n        elif x % 2 = 0 then Some (x, x / 2)\n        else Some (x, 3 * x + 1)) n', hint: 'Emit 1 with a stop marker (like 0) as the next state, so the sequence ends after it.' }),
  ]),

  level('fs-73', 'Lazy Pipelines', 'When does the code run?', [
    learn('Pulling items', 'The body of a `seq` runs only when items are pulled, one at a time, interleaved with whoever consumes them.', L('let s = seq {', '    for i in 1 .. 3 do', '        printfn "making %d" i', '        yield i', '}', 'printfn "before"', 's |> Seq.take 2 |> Seq.iter (printfn "got %d")')),
    predict(L('let s = seq {', '    for i in 1 .. 3 do', '        printfn "making %d" i', '        yield i', '}', 'printfn "before"', 's |> Seq.take 2 |> Seq.iter (printfn "got %d")'), 'before\nmaking 1\ngot 1\nmaking 2\ngot 2', ['making 1\nmaking 2\nmaking 3\nbefore\ngot 1\ngot 2', 'before\nmaking 1\nmaking 2\ngot 1\ngot 2', 'before\ngot 1\ngot 2']),
    predict(L('let xs = [', '    for i in 1 .. 2 do', '        printfn "making %d" i', '        yield i ]', 'printfn "before"', 'xs |> List.iter (printfn "got %d")'), 'making 1\nmaking 2\nbefore\ngot 1\ngot 2', ['before\nmaking 1\ngot 1\nmaking 2\ngot 2', 'before\ngot 1\ngot 2', 'making 1\ngot 1\nmaking 2\ngot 2'], 'A list is built completely, right away.'),
    quiz('What happens when you enumerate the same `seq` twice?', 'Its body runs again each time', ['The results are cached automatically', 'It fails the second time', 'It returns nothing the second time'], 'Use `Seq.cache` to remember the items.'),
    predict(L('let s = seq {', '    printfn "start"', '    yield 1 }', 's |> Seq.length |> ignore', 's |> Seq.length |> ignore'), 'start\nstart', ['start', '1\n1', '']),
    predict(L('let s = seq {', '    printfn "start"', '    yield 1 }', 'let c = Seq.cache s', 'c |> Seq.length |> ignore', 'c |> Seq.length |> ignore'), 'start', ['start\nstart', '', '1']),
    fill('Remember the items.', 'let s = seq { for i in 1 .. 3 -> i * i }\nlet c = Seq.___ s\nprintfn "%d" (Seq.sum c)', ['cache'], 'It prints `14`.'),
    code({ prompt: 'Write **`firstSquareOver limit`** with an infinite sequence: the first square number greater than limit.', starter: 'let firstSquareOver (limit: int) =\n    0', harness: 'printfn "%d" (firstSquareOver 50)\nprintfn "%d" (firstSquareOver 100)', expected: '64\n121', solution: 'let firstSquareOver (limit: int) =\n    Seq.initInfinite (fun i -> i * i) |> Seq.find (fun x -> x > limit)', hint: '`Seq.initInfinite (fun i -> i * i)` then `Seq.find`.' }),
  ]),

  level('fs-74', 'List and Array Expressions', 'Comprehensions with brackets', [
    learn('Same syntax, eager result', '`[ … ]` and `[| … |]` accept the same `for`, `if`, `yield` and `yield!` as `seq { }`, but build the whole list or array immediately.', L('let cells = [ for r in 1 .. 2 do for c in 1 .. 3 -> (r, c) ]', 'printfn "%d" cells.Length', 'let evens = [| for i in 1 .. 10 do if i % 2 = 0 then yield i |]', 'printfn "%d" (Array.sum evens)')),
    predict('[ for x in 1 .. 3 do for y in 1 .. x -> x * 10 + y ] |> printfn "%A"', '[11; 21; 22; 31; 32; 33]', ['[11; 22; 33]', '[11; 12; 13; 21; 22; 23; 31; 32; 33]', '[1; 2; 3]']),
    predict('[ yield 0; yield! [1; 2]; yield 3 ] |> printfn "%A"', '[0; 1; 2; 3]', ['[0; [1; 2]; 3]', '[0; 3]', '[3; 2; 1; 0]']),
    predict(L('[ for o in [ Some 1; None; Some 3 ] do', '    match o with', '    | Some x -> yield x', '    | None -> () ]', '|> printfn "%A"'), '[1; 3]', ['[1; 0; 3]', '[Some 1; Some 3]', '[]']),
    quiz('When should you use `seq { }` instead of `[ ]`?', 'When the data is large or infinite, or you may not need all of it', ['Always', 'Never', 'Only for strings'], 'Lists are simpler when the data is small and finite.'),
    predict('[| for c in "hey" -> int c - int \'a\' |] |> Array.map string |> String.concat " " |> printfn "%s"', '7 4 24', ['8 5 25', '104 101 121', 'h e y']),
    fill('Squares 1 to 25.', '[ for i in 1 .. 5 ___ i * i ] |> printfn "%A"', ['->'], 'It prints `[1; 4; 9; 16; 25]`.'),
    code({ prompt: 'Write **`chessboard n`**: n strings of `#` and `.` in a checker pattern, starting with `#`.', starter: 'let chessboard (n: int) : string list =\n    []', harness: 'chessboard 3 |> List.iter (printfn "%s")', expected: '#.#\n.#.\n#.#', solution: 'let chessboard (n: int) : string list =\n    [ for r in 0 .. n - 1 ->\n        [ for c in 0 .. n - 1 -> if (r + c) % 2 = 0 then "#" else "." ] |> String.concat "" ]', hint: 'A cell is `#` when `(r + c) % 2 = 0`.' }),
  ]),

  level('fs-75', 'Lazy Values', 'Compute once, on demand', [
    learn('lazy', '`lazy (expr)` wraps a computation that runs the first time `.Force()` is called. The result is remembered for later calls.', L('let expensive = lazy (printfn "computing..."; 42)', 'printfn "before"', 'printfn "%d" (expensive.Force())', 'printfn "%d" (expensive.Force())')),
    predict(L('let expensive = lazy (printfn "computing..."; 42)', 'printfn "before"', 'printfn "%d" (expensive.Force())', 'printfn "%d" (expensive.Force())'), 'before\ncomputing...\n42\n42', ['computing...\nbefore\n42\n42', 'before\ncomputing...\n42\ncomputing...\n42', 'before\n42\n42']),
    quiz('How many times does the body of a `lazy` value run?', 'At most once', ['Every time it is forced', 'Exactly once, at definition', 'Never'], 'If it is never forced, it never runs.'),
    predict(L('let l = lazy (printfn "boom"; 1)', 'printfn "done"'), 'done', ['boom\ndone', 'done\nboom', '1']),
    learn('Caching by hand', 'For a function, a Dictionary can remember answers for each argument: this is **memoization**.', L('open System.Collections.Generic', '', 'let cache = Dictionary<int, int>()', 'let rec slowFib n =', '    match cache.TryGetValue n with', '    | true, v -> v', '    | _ ->', '        let v = if n < 2 then n else slowFib (n - 1) + slowFib (n - 2)', '        cache.[n] <- v', '        v', '', 'printfn "%d" (slowFib 40)')),
    predict(L('let l = lazy (2 + 3)', 'printfn "%b" l.IsValueCreated', 'l.Force() |> ignore', 'printfn "%b" l.IsValueCreated'), 'false\ntrue', ['true\ntrue', 'false\nfalse', '5\n5']),
    fill('Get the value.', 'let config = lazy (10 * 10)\nprintfn "%d" (config.___())', ['Force'], 'It prints `100`.'),
    code({ prompt: 'Write **`memoize f`**: it returns a function that gives the same answers as f, but calls f only once per argument.', starter: 'open System.Collections.Generic\n\nlet memoize (f: int -> int) =\n    f', harness: 'let mutable calls = 0\nlet slowSquare x =\n    calls <- calls + 1\n    x * x\nlet fast = memoize slowSquare\nprintfn "%d %d %d" (fast 4) (fast 4) (fast 5)\nprintfn "%d" calls', expected: '16 16 25\n2', solution: 'open System.Collections.Generic\n\nlet memoize (f: int -> int) =\n    let cache = Dictionary<int, int>()\n    fun x ->\n        match cache.TryGetValue x with\n        | true, v -> v\n        | _ ->\n            let v = f x\n            cache.[x] <- v\n            v', hint: 'Create a Dictionary once, outside the returned function.' }),
  ]),

  level('fs-76', 'Computation Expressions', 'An Option builder', [
    learn('Builders', '`seq { }` is one example of a **computation expression**. You can make your own: a builder class with `Bind` and `Return`. In the block, `let!` unwraps a value (stopping at None) and `return` wraps the result.', L(...MAYBE, '', ...DIV, '', SHOW_OPT, 'printfn "%s %s" (show (calc 100 5 2)) (show (calc 1 0 2))')),
    predict(L(...MAYBE, '', ...DIV, '', SHOW_OPT, 'printfn "%s" (show (calc 60 3 0))'), 'None', ['Some 20', 'Some 0', 'error']),
    quiz('What does `let!` do in the maybe builder?', 'Unwraps a Some, or stops the whole block with None', ['Defines a mutable value', 'Prints the value', 'Forces a lazy value'], 'It calls the builder\'s Bind.'),
    predict(L(...MAYBE, '', SHOW_OPT, '', 'let r = maybe {', '    let! a = Some 3', '    let! b = Some 4', '    return a * b', '}', 'printfn "%s" (show r)'), 'Some 12', ['12', 'Some 7', 'None']),
    learn('Desugaring', 'The compiler rewrites the block into builder calls: `let! x = e in rest` becomes `maybe.Bind(e, fun x -> rest)`, and `return v` becomes `maybe.Return(v)`.', L(...MAYBE, '', SHOW_OPT, '', 'let r = maybe.Bind(Some 5, fun x -> maybe.Return(x + 1))', 'printfn "%s" (show r)')),
    quiz('Which builder method does `return x` call?', '`Return`', ['`Bind`', '`Yield`', '`Zero`'], '`let!` calls Bind.'),
    fill('Unwrap inside the block.', [...MAYBE, '', SHOW_OPT, '', 'let r = maybe {', '    ___ x = Some 5', '    return x + 1', '}', 'printfn "%s" (show r)'].join('\n'), ['let!'], 'It prints `Some 6`.'),
    code({ prompt: 'Using the maybe builder, write **`addStrings a b`**: parse both strings and add them, or None if either is not a number.', starter: [...MAYBE, '', 'let tryInt (s: string) =', '    if s <> "" && Seq.forall System.Char.IsDigit s then Some (int s) else None', '', 'let addStrings (a: string) (b: string) : int option =', '    None'].join('\n'), harness: `${SHOW_OPT}\nprintfn "%s" (show (addStrings "20" "22"))\nprintfn "%s" (show (addStrings "20" "x"))`, expected: 'Some 42\nNone', solution: [...MAYBE, '', 'let tryInt (s: string) =', '    if s <> "" && Seq.forall System.Char.IsDigit s then Some (int s) else None', '', 'let addStrings (a: string) (b: string) : int option =', '    maybe {', '        let! x = tryInt a', '        let! y = tryInt b', '        return x + y', '    }'].join('\n'), hint: 'Two `let!` with `tryInt`, then `return x + y`.' }),
  ]),

  level('fs-77', 'A Result Builder', 'Validation with messages', [
    learn('Same idea, better errors', 'A builder for Result works just like the Option one, but the first `Error` and its message come out at the end.', L(...RESULT, '', ...AREA, '', 'printfn "%s" (show (area 3 4))', 'printfn "%s" (show (area 3 (-1)))')),
    predict(L(...RESULT, '', ...AREA, '', 'printfn "%s" (show (area (-2) (-3)))'), 'Error: -2 is not positive', ['Error: -3 is not positive', 'Ok 6', 'Error: -2 is not positive, -3 is not positive']),
    quiz('What does the Result builder give you that the Option builder does not?', 'The reason for the failure', ['Speed', 'Laziness', 'Mutable values'], 'None only says that something failed.'),
    predict(L(...RESULT, '', 'let r = result {', '    let! a = Ok 2', '    let b = a * 10', '    return b + 1', '}', 'match r with Ok v -> printfn "Ok %d" v | Error (e: string) -> printfn "%s" e'), 'Ok 21', ['Ok 20', 'Ok 2', 'error']),
    learn('let versus let!', 'Inside a builder, plain `let` names an ordinary value; only `let!` goes through Bind.', L(...RESULT, '', 'let r = result {', '    let! x = Ok 5', '    let doubled = x * 2', '    return doubled', '}', 'match r with Ok v -> printfn "%d" v | Error (e: string) -> printfn "%s" e')),
    fill('Chain with Result.', 'type ResultBuilder() =\n    member _.Bind(x, f) = Result.___ f x\n    member _.Return(x) = Ok x\n\nlet result = ResultBuilder()\n\nlet r = result { let! a = Ok 1 in return a + 1 }\nmatch r with Ok v -> printfn "%d" v | Error (e: string) -> printfn "%s" e', ['bind'], 'It prints `2`.'),
    code({ prompt: 'Write **`register name age`** with the result builder: name must not be empty (`"name is empty"`), age must be 0–130 (`"age out of range"`). Return `"<name> (<age>)"`.', starter: [...RESULT, '', 'let register (name: string) (age: int) : Result<string, string> =', '    Error "todo"'].join('\n'), harness: 'let show r = match r with Ok s -> "Ok " + s | Error e -> "Error: " + e\nprintfn "%s" (show (register "Ann" 30))\nprintfn "%s" (show (register "" 30))\nprintfn "%s" (show (register "Bo" 200))', expected: 'Ok Ann (30)\nError: name is empty\nError: age out of range', solution: [...RESULT, '', 'let validName (n: string) = if n.Trim() = "" then Error "name is empty" else Ok n', 'let validAge a = if a < 0 || a > 130 then Error "age out of range" else Ok a', '', 'let register (name: string) (age: int) : Result<string, string> =', '    result {', '        let! n = validName name', '        let! a = validAge age', '        return sprintf "%s (%d)" n a', '    }'].join('\n'), hint: 'Write two small validators returning Result, then chain them with `let!`.' }),
  ]),

  level('fs-78', 'More Builder Methods', 'return!, Zero and if', [
    learn('ReturnFrom and Zero', '`return! e` hands back a value that is already wrapped (it calls `ReturnFrom`). An `if` without `else` needs `Zero` for the missing branch.', L(...MAYBE_FULL, '', SHOW_OPT, '', 'let firstEven xs = maybe {', '    let! x = List.tryHead xs', '    if x % 2 = 0 then return x', '}', '', 'printfn "%s %s" (show (firstEven [4; 1])) (show (firstEven [3]))')),
    predict(L(...MAYBE_FULL, '', SHOW_OPT, '', 'let firstEven xs = maybe {', '    let! x = List.tryHead xs', '    if x % 2 = 0 then return x', '}', '', 'printfn "%s %s" (show (firstEven [])) (show (firstEven [8; 3]))'), 'None Some 8', ['None Some 3', 'Some 0 Some 8', 'error']),
    predict(L(...MAYBE_FULL, '', SHOW_OPT, '', 'let r = maybe {', '    let! x = Some 2', '    return! (if x > 1 then Some (x * 100) else None)', '}', 'printfn "%s" (show r)'), 'Some 200', ['Some (Some 200)', 'None', 'Some 2']),
    quiz('How does `return!` differ from `return`?', '`return!` passes on a value that is already an option; `return` wraps a plain value', ['`return!` returns twice', 'They are the same', '`return!` ignores the value'], 'Compare `let!` and `let`.'),
    predict(L(...MAYBE_FULL, '', SHOW_OPT, '', 'printfn "%s" (show (maybe { if 3 > 5 then return 1 }))'), 'None', ['Some 1', 'Some 0', 'error']),
    learn('Other builders', 'Builders can also define `Yield`, `For`, `Delay`, `Combine` and more; `seq`, `async` and `task` are all built this way.', L('// seq { } uses Yield, For and Delay', 'let s = seq { for i in 1 .. 3 do yield i * 2 }', 's |> Seq.toList |> printfn "%A"')),
    fill('ReturnFrom passes the value straight through.', 'type MaybeBuilder() =\n    member _.Bind(x, f) = Option.bind f x\n    member _.Return(x) = Some x\n    member _.ReturnFrom(x) = ___\n\nlet maybe = MaybeBuilder()\nmatch maybe { return! Some 7 } with\n| Some v -> printfn "%d" v\n| None -> printfn "none"', ['x'], 'It prints `7`.'),
    code({ prompt: 'Add **`ReturnFrom`** and **`Zero`** to the builder so the test program compiles and works.', starter: [...MAYBE].join('\n'), harness: `${SHOW_OPT}\nlet big x = maybe {\n    if x > 10 then return x }\nlet twice o = maybe {\n    let! v = o\n    return! Some (v * 2) }\nprintfn "%s" (show (big 50))\nprintfn "%s" (show (big 5))\nprintfn "%s" (show (twice (Some 4)))\nprintfn "%s" (show (twice None))`, expected: 'Some 50\nNone\nSome 8\nNone', solution: MAYBE_FULL.join('\n'), hint: '`member _.ReturnFrom(x) = x` and `member _.Zero() = None`.' }),
  ]),

  level('fs-79', 'A Logging Builder', 'Builders that carry extra data', [
    learn('Values with a log', 'A builder can carry extra information alongside each value. Here every step adds lines to a log, and Bind joins the logs together.', L(...LOGGED, '', 'let calc = logged {', '    let! a = log "start with 5" 5', '    let! b = log "double it" (a * 2)', '    let! c = log "add 3" (b + 3)', '    return c', '}', '', 'printfn "%d" calc.Value', 'calc.Log |> List.iter (printfn "- %s")')),
    predict(L(...LOGGED, '', 'let calc = logged {', '    let! a = log "one" 1', '    let! b = log "ten" (a * 10)', '    return a + b', '}', '', 'printfn "%d %d" calc.Value calc.Log.Length'), '11 2', ['10 2', '11 3', '11 0']),
    quiz('Where do the logs get joined together?', 'In Bind: the log so far is followed by the next step\'s log', ['In Return', 'In printfn', 'They are never joined'], '`Log = m.Log @ next.Log`.'),
    predict(L(...LOGGED, '', 'let r = logged { return 7 }', 'printfn "%d %d" r.Value r.Log.Length'), '7 0', ['7 1', '0 7', 'error']),
    learn('Hiding plumbing', 'Builders hide repetitive plumbing: stopping on failure, collecting logs, passing state along, or waiting for results.', L(...LOGGED, '', 'let step name x = logged {', '    let! v = log name x', '    return v + 1', '}', '', 'let r = step "first" 1', 'printfn "%d %A" r.Value r.Log')),
    fill('Return starts with an empty log.', 'type Logged<\'T> = { Value: \'T; Log: string list }\n\ntype LoggedBuilder() =\n    member _.Return(x) = { Value = x; Log = ___ }\n\nlet logged = LoggedBuilder()\nprintfn "%d" (logged { return 1 }).Log.Length', ['[]'], 'It prints `0`.'),
    code({ prompt: 'Write **`sumWithLog xs`**: add up the numbers, logging `"add x"` for each one.', starter: [...LOGGED, '', 'let sumWithLog (xs: int list) : Logged<int> =', '    { Value = 0; Log = [] }'].join('\n'), harness: 'let r = sumWithLog [1; 2; 3]\nprintfn "%d" r.Value\nr.Log |> List.iter (printfn "%s")', expected: '6\nadd 1\nadd 2\nadd 3', solution: [...LOGGED, '', 'let sumWithLog (xs: int list) : Logged<int> =', '    xs', '    |> List.fold (fun acc x ->', '        logged {', '            let! total = acc', '            let! next = log (sprintf "add %d" x) (total + x)', '            return next', '        }) (logged { return 0 })'].join('\n'), hint: 'Fold over the list; each step is a `logged { }` block that binds the total so far and logs the addition.' }),
  ]),

  level('fs-80', 'Boss: The Expression Abyss', 'Sequences, laziness and builders', [
    predict('seq { yield! [1; 2]; yield 3 } |> Seq.rev |> Seq.toList |> printfn "%A"', '[3; 2; 1]', ['[1; 2; 3]', '[3; [2; 1]]', '[2; 1; 3]']),
    predict(L('let l = lazy (printfn "load"; 5)', 'printfn "%d" (l.Force() + l.Force())'), 'load\n10', ['load\nload\n10', '10', '10\nload']),
    predict(L(...MAYBE, '', SHOW_OPT, '', 'let r = maybe {', '    let! a = Some 1', '    let! b = None', '    return a + b', '}', 'printfn "%s" (show r)'), 'None', ['Some 1', 'Some 0', 'error']),
    quiz('Which builder method makes `let!` work?', '`Bind`', ['`Return`', '`Zero`', '`ReturnFrom`'], 'Every `let!` becomes a call to Bind.'),
    code({ prompt: 'Define **`primes`**, an infinite sequence of prime numbers.', starter: 'let primes : seq<int> =\n    Seq.empty', harness: 'primes |> Seq.take 8 |> Seq.toList |> printfn "%A"', expected: '[2; 3; 5; 7; 11; 13; 17; 19]', solution: 'let isPrime n = n >= 2 && Seq.forall (fun d -> n % d <> 0) (seq { 2 .. int (sqrt (float n)) })\n\nlet primes : seq<int> =\n    Seq.initInfinite id |> Seq.filter isPrime', hint: 'Filter `Seq.initInfinite id` with a prime test that tries divisors up to √n.' }),
    code({ prompt: 'With the maybe builder, write **`parseDate`** for `"YYYY-MM-DD"`: all parts numeric, month 1–12, day 1–31. Return `Some (y, m, d)` or None.', starter: [...MAYBE, '', 'let tryInt (s: string) =', '    if s <> "" && Seq.forall System.Char.IsDigit s then Some (int s) else None', '', 'let parseDate (s: string) : (int * int * int) option =', '    None'].join('\n'), harness: 'for s in ["2024-03-15"; "2024-13-01"; "2024-x-01"; "2024-03"] do\n    match parseDate s with\n    | Some (y, m, d) -> printfn "%d/%d/%d" y m d\n    | None -> printfn "invalid"', expected: '2024/3/15\ninvalid\ninvalid\ninvalid', solution: [...MAYBE, '', 'let tryInt (s: string) =', '    if s <> "" && Seq.forall System.Char.IsDigit s then Some (int s) else None', '', 'let check cond x = if cond then Some x else None', '', 'let parseDate (s: string) : (int * int * int) option =', '    match s.Split(\'-\') with', '    | [| ys; ms; ds |] ->', '        maybe {', '            let! y = tryInt ys', '            let! m = tryInt ms', '            let! d = tryInt ds', '            let! m2 = check (m >= 1 && m <= 12) m', '            let! d2 = check (d >= 1 && d <= 31) d', '            return (y, m2, d2)', '        }', '    | _ -> None'].join('\n'), hint: 'Split on `-`, then `let!` each number; a small `check cond x` helper turns a condition into an option.' }),
    code({ prompt: 'Write **`runs`** as a recursive sequence expression: for a list of chars, yield (char, count) for each run of equal neighbours.', starter: 'let rec runs (s: char list) : seq<char * int> =\n    Seq.empty', harness: 'runs (List.ofSeq "aaabcc") |> Seq.map (fun (c, n) -> sprintf "%c%d" c n) |> String.concat " " |> printfn "%s"', expected: 'a3 b1 c2', solution: 'let rec runs (s: char list) : seq<char * int> =\n    seq {\n        match s with\n        | [] -> ()\n        | c :: _ ->\n            let n = s |> List.takeWhile ((=) c) |> List.length\n            yield (c, n)\n            yield! runs (List.skip n s)\n    }', hint: 'Count the leading run with `List.takeWhile`, yield it, then `yield!` the runs of the rest.' }),
  ], true),
];
