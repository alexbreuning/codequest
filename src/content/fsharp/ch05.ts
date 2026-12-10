// F# chapter 5: patterns, guards and active patterns.
import { L, code, fill, learn, level, predict, quiz } from '../helpers';

const DESCRIBE = [
  'let describe n =',
  '    match n with',
  '    | 0 -> "zero"',
  '    | 1 | 2 | 3 -> "small"',
  '    | n when n < 0 -> "negative"',
  '    | _ -> "big"',
];

const FIZZ = [
  'let fizz n =',
  '    match n % 3, n % 5 with',
  '    | 0, 0 -> "FizzBuzz"',
  '    | 0, _ -> "Fizz"',
  '    | _, 0 -> "Buzz"',
  '    | _ -> string n',
];

const LISTDESC = [
  'let describe xs =',
  '    match xs with',
  '    | [] -> "empty"',
  '    | [x] -> sprintf "one: %d" x',
  '    | [x; y] -> sprintf "two: %d %d" x y',
  '    | x :: _ -> sprintf "many, first %d" x',
];

const PERSON = [
  'type Person = { Name: string; Age: int }',
  '',
  'let greet p =',
  '    match p with',
  '    | { Age = a } when a < 13 -> "Hi kid"',
  '    | { Name = "Ada" } -> "Welcome back, Ada"',
  '    | { Name = n } -> "Hello " + n',
];

const NUMBER = [
  'let (|Number|_|) (s: string) =',
  '    if s <> "" && Seq.forall System.Char.IsDigit s then Some (int s) else None',
];

const EMAIL = [
  'let (|Email|_|) (s: string) =',
  '    match s.Split(\'@\') with',
  '    | [| user; domain |] when user <> "" && domain <> "" -> Some (user, domain)',
  '    | _ -> None',
];

const ROUTE = [
  'let (|StartsWith|_|) (prefix: string) (s: string) =',
  '    if s.StartsWith prefix then Some (s.Substring prefix.Length) else None',
  '',
  'let route path =',
  '    match path with',
  '    | StartsWith "/users/" id -> "user " + id',
  '    | StartsWith "/posts/" id -> "post " + id',
  '    | _ -> "not found"',
];

const DIVBY = [
  'let (|DivisibleBy|_|) d n = if n % d = 0 then Some () else None',
  '',
  'let fizz n =',
  '    match n with',
  '    | DivisibleBy 15 -> "FizzBuzz"',
  '    | DivisibleBy 3 -> "Fizz"',
  '    | DivisibleBy 5 -> "Buzz"',
  '    | _ -> string n',
];

export default [
  level('fs-41', 'Match in Depth', 'Constants, or-patterns and guards', [
    learn('More kinds of pattern', 'Patterns can be constants, several alternatives joined with `|`, a name with a `when` guard, or `_` for anything. The first matching rule wins.', L(...DESCRIBE, '', '[0; 2; -4; 99] |> List.map describe |> printfn "%A"')),
    predict(L(...DESCRIBE, '', '[3; 4] |> List.map describe |> printfn "%A"'), '["small"; "big"]', ['["small"; "small"]', '["big"; "big"]', '["3"; "4"]']),
    predict(L('let f n =', '    match n with', '    | _ -> "any"', '    | 0 -> "zero"', '', 'printfn "%s" (f 0)'), 'any', ['zero', 'error', 'any zero'], 'The wildcard comes first, so it always wins (the compiler warns that the second rule is never used).'),
    quiz('What is `| 1 | 2 | 3 -> "small"`?', 'An or-pattern: one rule for several values', ['Three separate functions', 'A range from 1 to 3', 'A syntax error'], 'Any of the alternatives can match.'),
    learn('Characters and strings', 'Constant patterns work for chars and strings too.', L('let isVowel c =', '    match c with', '    | \'a\' | \'e\' | \'i\' | \'o\' | \'u\' -> true', '    | _ -> false', '', 'printfn "%b %b" (isVowel \'e\') (isVowel \'z\')')),
    predict(L('let isVowel c =', '    match c with', '    | \'a\' | \'e\' | \'i\' | \'o\' | \'u\' -> true', '    | _ -> false', '', '"education" |> Seq.filter isVowel |> Seq.length |> printfn "%d"'), '5', ['4', '9', '3']),
    fill('Catch the negatives.', 'let sign n =\n    match n with\n    | 0 -> "zero"\n    | n when n ___ 0 -> "negative"\n    | _ -> "positive"\n\nprintfn "%s" (sign (-2))', ['<'], 'It prints `negative`.'),
    code({ prompt: 'Write **`dayType`**: `"weekend"` for `"Sat"` and `"Sun"`, `"weekday"` for `"Mon"` to `"Fri"`, otherwise `"unknown"`.', starter: 'let dayType (d: string) =\n    "unknown"', harness: '["Sat"; "Tue"; "Xyz"] |> List.iter (dayType >> printfn "%s")', expected: 'weekend\nweekday\nunknown', solution: 'let dayType (d: string) =\n    match d with\n    | "Sat" | "Sun" -> "weekend"\n    | "Mon" | "Tue" | "Wed" | "Thu" | "Fri" -> "weekday"\n    | _ -> "unknown"', hint: 'Two or-patterns and a wildcard.' }),
  ]),

  level('fs-42', 'Tuple Patterns', 'Matching several values at once', [
    learn('FizzBuzz by pattern', 'Match on a tuple to test several values together. `_` ignores a position.', L(...FIZZ, '', '[9; 10; 15; 7] |> List.map fizz |> printfn "%A"')),
    predict(L(...FIZZ, '', '[3; 5; 30] |> List.map fizz |> printfn "%A"'), '["Fizz"; "Buzz"; "FizzBuzz"]', ['["Fizz"; "Buzz"; "Fizz"]', '["3"; "5"; "30"]', '["FizzBuzz"; "FizzBuzz"; "FizzBuzz"]']),
    learn('Rules as a table', 'Tuple patterns turn a set of rules into a readable table.', L('let winner a b =', '    match a, b with', '    | "rock", "scissors" | "scissors", "paper" | "paper", "rock" -> "first"', '    | x, y when x = y -> "draw"', '    | _ -> "second"', '', 'printfn "%s" (winner "rock" "scissors")')),
    predict(L('let winner a b =', '    match a, b with', '    | "rock", "scissors" | "scissors", "paper" | "paper", "rock" -> "first"', '    | x, y when x = y -> "draw"', '    | _ -> "second"', '', 'printfn "%s %s %s" (winner "rock" "paper") (winner "paper" "paper") (winner "paper" "rock")'), 'second draw first', ['first draw second', 'second second first', 'draw draw first']),
    quiz('In `| 0, _ -> "Fizz"`, what does `_` mean?', 'The second value can be anything', ['The second value must be 0', 'The second value must be empty', 'Skip this rule'], 'The wildcard matches without naming the value.'),
    predict(L('let quadrant (x, y) =', '    match x > 0, y > 0 with', '    | true, true -> 1', '    | false, true -> 2', '    | false, false -> 3', '    | true, false -> 4', '', 'printfn "%d %d" (quadrant (-1, 5)) (quadrant (3, -2))'), '2 4', ['1 4', '2 3', '4 2']),
    fill('Only the second test matters.', 'let fizz n =\n    match n % 3, n % 5 with\n    | 0, 0 -> "FizzBuzz"\n    | 0, _ -> "Fizz"\n    | ___, 0 -> "Buzz"\n    | _ -> string n\n\nprintfn "%s" (fizz 10)', ['_'], 'It prints `Buzz`.'),
    code({ prompt: 'Write **`signal light walker`**: `"green", false` → `"go"`; `"green", true` → `"wait"`; any `"red"` → `"stop"`; anything else → `"slow"`.', starter: 'let signal (light: string) (walker: bool) =\n    "slow"', harness: 'printfn "%s" (signal "green" false)\nprintfn "%s" (signal "green" true)\nprintfn "%s" (signal "red" false)\nprintfn "%s" (signal "amber" true)', expected: 'go\nwait\nstop\nslow', solution: 'let signal (light: string) (walker: bool) =\n    match light, walker with\n    | "green", false -> "go"\n    | "green", true -> "wait"\n    | "red", _ -> "stop"\n    | _ -> "slow"', hint: 'Match on `light, walker`.' }),
  ]),

  level('fs-43', 'List Patterns', 'Shapes of lists', [
    learn('Exact shapes', '`[]` matches an empty list, `[x]` exactly one item, `[x; y]` exactly two, and `x :: rest` one or more.', L(...LISTDESC, '', 'printfn "%s" (describe [1; 2])')),
    predict(L(...LISTDESC, '', '[ []; [5]; [1; 2]; [7; 8; 9] ] |> List.iter (describe >> printfn "%s")'), 'empty\none: 5\ntwo: 1 2\nmany, first 7', ['empty\none: 5\nmany, first 1\nmany, first 7', 'one: 5\ntwo: 1 2', 'empty\nmany, first 5\nmany, first 1\nmany, first 7']),
    predict(L('match [1; 2; 3] with', '| a :: b :: _ -> printfn "%d" (a + b)', '| _ -> printfn "short"'), '3', ['6', 'short', '5']),
    quiz('Which lists does the pattern `[x]` match?', 'Lists with exactly one item', ['Any non-empty list', 'Lists that contain x', 'Lists of lists'], '`x :: _` is the pattern for "at least one".'),
    learn('Constants at the front', 'Patterns can require particular values at the start of the list.', L('let rec leadingZeros xs =', '    match xs with', '    | 0 :: rest -> 1 + leadingZeros rest', '    | _ -> 0', '', 'printfn "%d" (leadingZeros [0; 0; 5; 0])')),
    predict(L('let rec leadingZeros xs =', '    match xs with', '    | 0 :: rest -> 1 + leadingZeros rest', '    | _ -> 0', '', 'printfn "%d" (leadingZeros [0; 1; 0])'), '1', ['2', '0', '3']),
    fill('Ignore the tail.', 'let firstOr0 xs =\n    match xs with\n    | first :: ___ -> first\n    | [] -> 0\n\nprintfn "%d" (firstOr0 [8; 9])', [['_', 'rest', 'tail', 'xs', 't']], 'It prints `8`.'),
    code({ prompt: 'Write **`pairSums`**: add the items in pairs; a leftover last item stays as it is.', starter: 'let rec pairSums (xs: int list) : int list =\n    xs', harness: 'pairSums [1; 2; 3; 4; 5] |> printfn "%A"', expected: '[3; 7; 5]', solution: 'let rec pairSums (xs: int list) : int list =\n    match xs with\n    | a :: b :: rest -> (a + b) :: pairSums rest\n    | [a] -> [a]\n    | [] -> []', hint: 'Three cases: two or more, exactly one, none.' }),
  ]),

  level('fs-44', 'Nested Patterns', 'Patterns inside patterns', [
    learn('Going deeper', 'Patterns nest: an option of a tuple, a union case holding a list, and so on. Constants can appear deep inside.', L('let describe (o: (string * int) option) =', '    match o with', '    | Some (name, 0) -> sprintf "%s has none" name', '    | Some (name, n) -> sprintf "%s has %d" name n', '    | None -> "nobody"', '', 'printfn "%s" (describe (Some ("ann", 0)))')),
    predict(L('let describe (o: (string * int) option) =', '    match o with', '    | Some (name, 0) -> sprintf "%s has none" name', '    | Some (name, n) -> sprintf "%s has %d" name n', '    | None -> "nobody"', '', '[ Some ("ann", 0); Some ("bo", 3); None ] |> List.iter (describe >> printfn "%s")'), 'ann has none\nbo has 3\nnobody', ['ann has 0\nbo has 3\nnobody', 'ann has none\nbo has none\nnobody', 'nobody\nbo has 3\nann has none']),
    predict(L('match Some (Some 3) with', '| Some (Some x) -> printfn "%d" x', '| Some None -> printfn "inner none"', '| None -> printfn "none"'), '3', ['inner none', 'none', 'Some 3']),
    learn('Unions', 'Union cases are taken apart with the same syntax, and guards still apply.', L('type Shape =', '    | Circle of float', '    | Rect of float * float', '', 'let area s =', '    match s with', '    | Circle r -> System.Math.PI * r * r', '    | Rect (w, h) -> w * h', '', 'printfn "%.2f" (area (Circle 1.0))')),
    predict(L('type Shape =', '    | Circle of float', '    | Rect of float * float', '', 'let name s =', '    match s with', '    | Circle _ -> "circle"', '    | Rect (w, h) when w = h -> "square"', '    | Rect _ -> "rectangle"', '', 'printfn "%s %s" (name (Rect (2.0, 2.0))) (name (Rect (2.0, 3.0)))'), 'square rectangle', ['rectangle rectangle', 'square square', 'circle rectangle']),
    quiz('Why does F# warn when a match on a union misses a case?', 'So you cannot forget to handle a possibility', ['Because unions are slow', 'It never warns', 'Because the last case must be `_`'], 'Exhaustiveness checking catches bugs early.'),
    predict(L('let firstTwo xs =', '    match xs with', '    | Some (a :: b :: _) -> a + b', '    | Some [a] -> a', '    | _ -> 0', '', 'printfn "%d %d %d" (firstTwo (Some [1; 2; 3])) (firstTwo (Some [7])) (firstTwo None)'), '3 7 0', ['6 7 0', '3 0 0', '1 7 0']),
    fill('Unwrap the option.', 'match Some 5 with\n| ___ x -> printfn "%d" x\n| None -> ()', ['Some'], 'It prints `5`.'),
    code({ prompt: 'Write **`run`** for the robot commands: `Move (0, 0)` → `"stay"`, other moves → `"move x,y"`, `Say ""` → `"..."`, other `Say s` → s, `Quit` → `"bye"`.', starter: 'type Command =\n    | Move of int * int\n    | Say of string\n    | Quit\n\nlet run (cmd: Command) =\n    ""', harness: '[ Move (0, 0); Move (1, 2); Say ""; Say "hi"; Quit ] |> List.iter (run >> printfn "%s")', expected: 'stay\nmove 1,2\n...\nhi\nbye', solution: 'type Command =\n    | Move of int * int\n    | Say of string\n    | Quit\n\nlet run (cmd: Command) =\n    match cmd with\n    | Move (0, 0) -> "stay"\n    | Move (x, y) -> sprintf "move %d,%d" x y\n    | Say "" -> "..."\n    | Say s -> s\n    | Quit -> "bye"', hint: 'Put the special cases (`Move (0, 0)`, `Say ""`) before the general ones.' }),
  ]),

  level('fs-45', 'Record Patterns', 'Fields, guards and as', [
    learn('Matching records', 'A record pattern lists only the fields you care about. Use a constant to require a value or a name to capture it.', L(...PERSON, '', 'printfn "%s" (greet { Name = "Ada"; Age = 36 })')),
    predict(L(...PERSON, '', '[ { Name = "Tim"; Age = 8 }; { Name = "Ada"; Age = 36 }; { Name = "Bo"; Age = 40 } ]', '|> List.iter (greet >> printfn "%s")'), 'Hi kid\nWelcome back, Ada\nHello Bo', ['Hello Tim\nWelcome back, Ada\nHello Bo', 'Hi kid\nHello Ada\nHello Bo', 'Hi kid\nWelcome back, Ada\nHi kid']),
    learn('Patterns in parameters', 'Patterns also work directly in function parameters. `as` names the whole value while also taking it apart.', L('type FullName = { First: string; Last: string }', '', 'let full { First = f; Last = l } = f + " " + l', 'printfn "%s" (full { First = "Grace"; Last = "Hopper" })')),
    predict(L('type FullName = { First: string; Last: string }', '', 'let initials { First = f; Last = l } = sprintf "%c%c" f.[0] l.[0]', 'printfn "%s" (initials { First = "Grace"; Last = "Hopper" })'), 'GH', ['Grace Hopper', 'G.H.', 'gh']),
    predict(L('match [1; 2; 3] with', '| (x :: _) as all -> printfn "%d %d" x (List.length all)', '| [] -> ()'), '1 3', ['1 2', '3 1', '1 1']),
    quiz('What does `as` do in a pattern?', 'Gives a name to the whole matched value', ['Converts the type', 'Renames a field', 'Makes the pattern optional'], '`(x :: _) as all` binds both x and all.'),
    fill('Adults only.', 'type Person = { Name: string; Age: int }\n\nlet kind p =\n    match p with\n    | { Age = a } ___ a >= 18 -> "adult"\n    | _ -> "minor"\n\nprintfn "%s" (kind { Name = "Al"; Age = 30 })', ['when'], 'It prints `adult`.'),
    code({ prompt: 'Write **`shipping`**: Qty 0 → `"nothing to ship"`; Express → `"express: <item>"`; Qty over 10 → `"bulk: <item>"`; otherwise `"standard: <item>"`. Check in that order.', starter: 'type Order = { Item: string; Qty: int; Express: bool }\n\nlet shipping (o: Order) =\n    ""', harness: '[ { Item = "pen"; Qty = 0; Express = true }\n  { Item = "ink"; Qty = 2; Express = true }\n  { Item = "pad"; Qty = 50; Express = false }\n  { Item = "cup"; Qty = 1; Express = false } ]\n|> List.iter (shipping >> printfn "%s")', expected: 'nothing to ship\nexpress: ink\nbulk: pad\nstandard: cup', solution: 'type Order = { Item: string; Qty: int; Express: bool }\n\nlet shipping (o: Order) =\n    match o with\n    | { Qty = 0 } -> "nothing to ship"\n    | { Express = true; Item = i } -> "express: " + i\n    | { Qty = q; Item = i } when q > 10 -> "bulk: " + i\n    | { Item = i } -> "standard: " + i', hint: 'Record patterns with constants (`Qty = 0`, `Express = true`) and one `when` guard.' }),
  ]),

  level('fs-46', 'function and Lambdas', 'Patterns everywhere', [
    learn('The function keyword', '`function` is a short way to write `fun x -> match x with`. It is handy for small mappings.', L('let sign = function', '    | 0 -> "zero"', '    | n when n > 0 -> "plus"', '    | _ -> "minus"', '', '[3; 0; -2] |> List.map sign |> printfn "%A"')),
    predict(L('let sign = function', '    | 0 -> "zero"', '    | n when n > 0 -> "plus"', '    | _ -> "minus"', '', '[-1; 5] |> List.map sign |> printfn "%A"'), '["minus"; "plus"]', ['["plus"; "minus"]', '["zero"; "plus"]', '["-1"; "5"]']),
    learn('Patterns in lambdas', 'Lambda parameters can be patterns, which is perfect for tuples.', L('[("a", 1); ("b", 2)]', '|> List.map (fun (k, v) -> sprintf "%s=%d" k v)', '|> String.concat "&"', '|> printfn "%s"')),
    predict('[("a", 1); ("b", 2)] |> List.map (fun (k, v) -> sprintf "%s=%d" k v) |> String.concat "&" |> printfn "%s"', 'a=1&b=2', ['a1&b2', '1=a&2=b', 'a=1,b=2']),
    predict('[Some 1; None; Some 3] |> List.map (function Some x -> x | None -> 0) |> printfn "%A"', '[1; 0; 3]', ['[1; 3]', '[Some 1; None; Some 3]', '[0; 0; 0]']),
    quiz('When is `function` most useful?', 'For a short lambda that immediately matches on its argument', ['For recursive functions only', 'To define types', 'To make a value mutable'], 'It saves naming an argument you only match on.'),
    predict('[1; 2; 3; 4] |> List.choose (function x when x > 2 -> Some (x * x) | _ -> None) |> printfn "%A"', '[9; 16]', ['[3; 4]', '[1; 4; 9; 16]', '[None; None; 9; 16]']),
    fill('A matching lambda.', 'let isZero = ___\n    | 0 -> true\n    | _ -> false\n\nprintfn "%b" (isZero 0)', ['function'], 'It prints `true`.'),
    code({ prompt: 'Write **`describeAll`**: turn `(name, age option)` pairs into `"name: age"` or `"name: unknown"`, using `function`.', starter: 'let describeAll (people: (string * int option) list) : string list =\n    []', harness: 'describeAll [ ("ann", Some 30); ("bob", None) ] |> List.iter (printfn "%s")', expected: 'ann: 30\nbob: unknown', solution: 'let describeAll (people: (string * int option) list) : string list =\n    people\n    |> List.map (function\n        | (n, Some a) -> sprintf "%s: %d" n a\n        | (n, None) -> sprintf "%s: unknown" n)', hint: '`List.map (function | (n, Some a) -> … | (n, None) -> …)`' }),
  ]),

  level('fs-47', 'Active Patterns', 'Your own pattern names', [
    learn('Complete active patterns', 'An active pattern `(|Even|Odd|)` is a function that sorts a value into named cases, which you can then use in `match`.', L('let (|Even|Odd|) n = if n % 2 = 0 then Even else Odd', '', 'let describe n =', '    match n with', '    | Even -> sprintf "%d is even" n', '    | Odd -> sprintf "%d is odd" n', '', 'printfn "%s" (describe 7)')),
    predict(L('let (|Even|Odd|) n = if n % 2 = 0 then Even else Odd', '', 'match 3, 4 with', '| Odd, Even -> printfn "odd-even"', '| _ -> printfn "other"'), 'odd-even', ['other', 'even-odd', 'error']),
    learn('Single-case views', 'A single-case active pattern transforms the value, so the match sees a cleaned-up version.', L('let (|Trimmed|) (s: string) = s.Trim()', '', 'let greet (Trimmed name) = "Hi " + name', 'printfn "[%s]" (greet "  Bo  ")')),
    predict(L('let (|Trimmed|) (s: string) = s.Trim()', '', 'let greet (Trimmed name) = "Hi " + name', 'printfn "[%s]" (greet "  Bo  ")'), '[Hi Bo]', ['[Hi   Bo  ]', '[  Hi Bo  ]', '[Hi Trimmed]']),
    quiz('What do active patterns give you?', 'Names for your own tests or views, so matches read clearly', ['Faster code', 'Mutable patterns', 'New types'], 'The logic lives in one place; the match stays readable.'),
    predict(L('let (|Small|Medium|Large|) n =', '    if n < 10 then Small elif n < 100 then Medium else Large', '', '[5; 50; 500] |> List.map (function Small -> "S" | Medium -> "M" | Large -> "L") |> String.concat "" |> printfn "%s"'), 'SML', ['SSS', 'LMS', 'S M L']),
    fill('Name the even case.', 'let (|Even|Odd|) n = if n % 2 = 0 then ___ else Odd\n\nmatch 10 with\n| Even -> printfn "even"\n| Odd -> printfn "odd"', ['Even'], 'It prints `even`.'),
    code({ prompt: 'Write the active pattern **`(|Vowel|Consonant|Other|)`** for chars, then **`classify`** returning `(vowels, consonants)` for a string.', starter: 'let (|Vowel|Consonant|Other|) (c: char) =\n    Other\n\nlet classify (s: string) =\n    (0, 0)', harness: 'let (v, k) = classify "Hello, World!"\nprintfn "%d %d" v k', expected: '3 7', solution: 'let (|Vowel|Consonant|Other|) (c: char) =\n    let l = System.Char.ToLower c\n    if List.contains l [\'a\'; \'e\'; \'i\'; \'o\'; \'u\'] then Vowel\n    elif System.Char.IsLetter c then Consonant\n    else Other\n\nlet classify (s: string) =\n    s\n    |> Seq.fold (fun (v, k) c ->\n        match c with\n        | Vowel -> (v + 1, k)\n        | Consonant -> (v, k + 1)\n        | Other -> (v, k)) (0, 0)', hint: 'Lower-case the char, check the vowel list, then `System.Char.IsLetter` for consonants.' }),
  ]),

  level('fs-48', 'Partial Active Patterns', 'Patterns that might not match', [
    learn('(|Name|_|)', 'A **partial** active pattern returns an option. `Some value` means it matched (and binds the value); `None` means try the next rule.', L(...NUMBER, '', 'let parse s =', '    match s with', '    | Number n -> sprintf "number %d" n', '    | _ -> sprintf "word %s" s', '', 'printfn "%s" (parse "42")')),
    predict(L(...NUMBER, '', 'let parse s =', '    match s with', '    | Number n -> sprintf "number %d" (n * 2)', '    | _ -> sprintf "word %s" s', '', '["21"; "hi"] |> List.iter (parse >> printfn "%s")'), 'number 42\nword hi', ['number 21\nword hi', 'word 21\nword hi', 'number 42\nnumber hi']),
    learn('Returning several values', 'The option can hold a tuple, which gives the match several names at once.', L(...EMAIL, '', 'match "ann@example.com" with', '| Email (user, domain) -> printfn "%s at %s" user domain', '| _ -> printfn "invalid"')),
    predict(L(...EMAIL, '', 'match "nope" with', '| Email (user, domain) -> printfn "%s at %s" user domain', '| _ -> printfn "invalid"'), 'invalid', ['nope at', ' at nope', 'error']),
    quiz('How does a partial active pattern differ from a complete one?', 'It may fail to match, so the match needs other rules too', ['It covers more cases', 'It cannot return data', 'It runs lazily'], 'Complete patterns always pick one of their cases.'),
    predict(L('let (|Positive|_|) n = if n > 0 then Some n else None', '', '[3; -1; 0] |> List.map (function Positive n -> n * 10 | _ -> 0) |> printfn "%A"'), '[30; 0; 0]', ['[30; -10; 0]', '[3; 0; 0]', '[30]']),
    fill('The underscore marks it as partial.', 'let (|Short|___|) (s: string) = if s.Length < 4 then Some s else None\n\nmatch "hey" with\n| Short s -> printfn "short %s" s\n| _ -> printfn "long"', ['_'], 'It prints `short hey`.'),
    code({ prompt: 'Write a partial active pattern **`(|Time|_|)`** for `"HH:MM"` strings (two digits each, hours < 24, minutes < 60) giving minutes since midnight, and **`toMinutes`** returning that or -1.', starter: 'let toMinutes (s: string) =\n    -1', harness: '["09:30"; "23:59"; "9h30"; "25:00"] |> List.iter (toMinutes >> printfn "%d")', expected: '570\n1439\n-1\n-1', solution: 'let (|Time|_|) (s: string) =\n    match s.Split(\':\') with\n    | [| h; m |] when h.Length = 2 && m.Length = 2 && Seq.forall System.Char.IsDigit (h + m) ->\n        let hh, mm = int h, int m\n        if hh < 24 && mm < 60 then Some (hh * 60 + mm) else None\n    | _ -> None\n\nlet toMinutes (s: string) =\n    match s with\n    | Time t -> t\n    | _ -> -1', hint: 'Split on `:`, match the array `[| h; m |]`, check the digits and ranges.' }),
  ]),

  level('fs-49', 'Parameterised Patterns', 'Active patterns with arguments', [
    learn('Arguments', 'An active pattern can take extra arguments before the value being matched. In a match they are written after the pattern name.', L(...DIVBY, '', '[6; 25; 45; 8] |> List.map fizz |> printfn "%A"')),
    predict(L(...DIVBY, '', '[6; 25; 45; 8] |> List.map fizz |> printfn "%A"'), '["Fizz"; "Buzz"; "FizzBuzz"; "8"]', ['["Fizz"; "Buzz"; "Fizz"; "8"]', '["6"; "25"; "45"; "8"]', '["Fizz"; "Buzz"; "Buzz"; "8"]']),
    learn('Routing', 'A prefix pattern makes a tiny URL router.', L(...ROUTE, '', 'printfn "%s" (route "/users/7")')),
    predict(L(...ROUTE, '', 'printfn "%s" (route "/posts/42")'), 'post 42', ['user 42', 'not found', 'post /posts/42']),
    predict(L(...ROUTE, '', 'printfn "%s" (route "/about")'), 'not found', ['user about', 'post about', 'error']),
    quiz('In `| DivisibleBy 3 -> …`, what is 3?', 'The extra argument d passed to the active pattern', ['The value being matched', 'The result', 'The number of cases'], 'The matched value is passed last, automatically.'),
    predict(L('let (|Between|_|) lo hi n = if n >= lo && n <= hi then Some () else None', '', 'match 85 with', '| Between 90 100 -> printfn "A"', '| Between 80 89 -> printfn "B"', '| _ -> printfn "C"'), 'B', ['A', 'C', '85']),
    fill('Multiples of three.', 'let (|DivisibleBy|_|) d n = if n % d = 0 then Some () else None\n\nmatch 9 with\n| DivisibleBy ___ -> printfn "Fizz"\n| _ -> printfn "no"', ['3'], 'It prints `Fizz`.'),
    code({ prompt: 'Write **`parse`** for a text adventure using a `StartsWith` pattern: `"go X"` → `"moving X"`, `"take X"` → `"taking X"`, `"look"` → `"you look around"`, else `"unknown"`.', starter: 'let parse (cmd: string) =\n    "unknown"', harness: '["go north"; "take lamp"; "look"; "dance"] |> List.iter (parse >> printfn "%s")', expected: 'moving north\ntaking lamp\nyou look around\nunknown', solution: 'let (|StartsWith|_|) (prefix: string) (s: string) =\n    if s.StartsWith prefix then Some (s.Substring prefix.Length) else None\n\nlet parse (cmd: string) =\n    match cmd with\n    | StartsWith "go " dir -> "moving " + dir\n    | StartsWith "take " item -> "taking " + item\n    | "look" -> "you look around"\n    | _ -> "unknown"', hint: 'Define `(|StartsWith|_|) prefix s` returning the rest of the string.' }),
  ]),

  level('fs-50', 'Boss: The Pattern Leviathan', 'Every kind of pattern', [
    predict(L('match [3; 4], Some "x" with', '| [a; b], Some s -> printfn "%d%s" (a * b) s', '| _ -> printfn "no"'), '12x', ['7x', 'no', '34x']),
    predict(L('let (|Even|Odd|) n = if n % 2 = 0 then Even else Odd', '', '[1..6] |> List.filter (function Even -> true | Odd -> false) |> printfn "%A"'), '[2; 4; 6]', ['[1; 3; 5]', '[1..6]', '[true; false]']),
    predict(L('let f = function', '    | (0, _) | (_, 0) -> "zero"', '    | (a, b) when a = b -> "same"', '    | _ -> "other"', '', 'printfn "%s %s %s" (f (0, 5)) (f (2, 2)) (f (1, 2))'), 'zero same other', ['other same other', 'zero other other', 'zero same zero']),
    quiz('Which pattern matches a list with at least two items?', '`a :: b :: rest`', ['`[a; b]`', '`[a]`', '`a :: rest`'], '`[a; b]` needs exactly two.'),
    code({ prompt: 'Write **`triangle a b c`**: `"invalid"` (a side ≤ 0, or one side ≥ the sum of the other two), `"equilateral"`, `"isosceles"` or `"scalene"`.', starter: 'let triangle a b c =\n    "scalene"', harness: 'printfn "%s" (triangle 3 3 3)\nprintfn "%s" (triangle 3 3 5)\nprintfn "%s" (triangle 3 4 5)\nprintfn "%s" (triangle 1 2 3)', expected: 'equilateral\nisosceles\nscalene\ninvalid', solution: 'let triangle a b c =\n    match a, b, c with\n    | _ when a <= 0 || b <= 0 || c <= 0 -> "invalid"\n    | _ when a >= b + c || b >= a + c || c >= a + b -> "invalid"\n    | _ when a = b && b = c -> "equilateral"\n    | _ when a = b || b = c || a = c -> "isosceles"\n    | _ -> "scalene"', hint: 'Check the invalid cases first, then equal sides.' }),
    code({ prompt: 'Score a blackjack hand: J, Q, K count 10, number cards their value, and an A counts 11 unless that busts the hand (over 21), then 1.', starter: 'let score (hand: string list) =\n    0', harness: 'printfn "%d" (score ["A"; "K"])\nprintfn "%d" (score ["A"; "A"; "9"])\nprintfn "%d" (score ["K"; "Q"; "5"])', expected: '21\n21\n25', solution: 'let (|Face|Ace|Pip|) (c: string) =\n    match c with\n    | "K" | "Q" | "J" -> Face\n    | "A" -> Ace\n    | n -> Pip (int n)\n\nlet score (hand: string list) =\n    let total, aces =\n        hand\n        |> List.fold (fun (s, a) c ->\n            match c with\n            | Face -> (s + 10, a)\n            | Ace -> (s + 11, a + 1)\n            | Pip n -> (s + n, a)) (0, 0)\n    let rec fix s a = if s > 21 && a > 0 then fix (s - 10) (a - 1) else s\n    fix total aces', hint: 'Count every ace as 11 first, then turn aces into 1s (subtract 10) while the total is over 21.' }),
    code({ prompt: 'Write **`runs`**: collapse equal neighbours into (value, count) pairs, using list patterns.', starter: 'let rec runs (xs: int list) : (int * int) list =\n    []', harness: 'runs [1; 1; 2; 2; 2; 1] |> List.map (fun (v, n) -> sprintf "%dx%d" v n) |> String.concat " " |> printfn "%s"', expected: '1x2 2x3 1x1', solution: 'let rec runs (xs: int list) : (int * int) list =\n    match xs with\n    | [] -> []\n    | x :: rest ->\n        match runs rest with\n        | (y, n) :: more when y = x -> (x, n + 1) :: more\n        | other -> (x, 1) :: other', hint: 'Solve the rest first; if its first run has the same value, add one to it.' }),
  ], true),
];
