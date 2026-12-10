// F# chapter 4: currying, composition, recursion, closures and operators.
import { L, code, fill, learn, level, predict, quiz } from '../helpers';

const COUNTER = [
  'let makeCounter () =',
  '    let count = ref 0',
  '    fun () ->',
  '        count.Value <- count.Value + 1',
  '        count.Value',
];

const EXPR = [
  'type Expr =',
  '    | Num of int',
  '    | Add of Expr * Expr',
  '    | Mul of Expr * Expr',
  '',
  'let rec eval e =',
  '    match e with',
  '    | Num n -> n',
  '    | Add (a, b) -> eval a + eval b',
  '    | Mul (a, b) -> eval a * eval b',
];

const QSORT = [
  'let rec qsort xs =',
  '    match xs with',
  '    | [] -> []',
  '    | p :: rest ->',
  '        let smaller = rest |> List.filter (fun x -> x < p)',
  '        let larger = rest |> List.filter (fun x -> x >= p)',
  '        qsort smaller @ [p] @ qsort larger',
];

const SUBSETS = [
  'let rec subsets xs =',
  '    match xs with',
  '    | [] -> [ [] ]',
  '    | x :: rest ->',
  '        let without = subsets rest',
  '        without @ (without |> List.map (fun s -> x :: s))',
];

export default [
  level('fs-31', 'Currying', 'Every function takes one argument', [
    learn('Functions returning functions', '`let add a b = a + b` has type `int -> int -> int`: a function that takes `a` and returns another function waiting for `b`. Giving only some arguments is called **partial application**.', L('let add a b = a + b', 'let inc = add 1', 'printfn "%d" (inc 41)', '[1; 2; 3] |> List.map (add 10) |> printfn "%A"')),
    predict(L('let mul a b = a * b', '[1; 2; 3] |> List.map (mul 3) |> printfn "%A"'), '[3; 6; 9]', ['[1; 2; 3]', '[4; 5; 6]', '18']),
    quiz('What is the type of `let add a b = a + b`?', '`int -> int -> int`', ['`int * int -> int`', '`(int, int) -> int`', '`int -> int`'], 'Read the arrows as "takes, then returns".'),
    predict(L('let sub a b = a - b', '[10; 20] |> List.map (sub 1) |> printfn "%A"'), '[-9; -19]', ['[9; 19]', '[11; 21]', '[1; 1]'], '`sub 1` fixes the **first** argument: `1 - x`.'),
    learn('Data last', 'Put the value being worked on **last**, so partial application and pipes fit together.', L('let clamp lo hi x = max lo (min hi x)', '[-5; 5; 50] |> List.map (clamp 0 10) |> printfn "%A"')),
    predict(L('let clamp lo hi x = max lo (min hi x)', '[-5; 5; 50] |> List.map (clamp 0 10) |> printfn "%A"'), '[0; 5; 10]', ['[-5; 5; 50]', '[0; 10; 10]', '[10; 5; 0]']),
    fill('Fix the greeting.', 'let greet greeting name = sprintf "%s, %s!" greeting name\nlet hello = greet ___\nprintfn "%s" (hello "Ann")', ['"Hello"'], 'It prints `Hello, Ann!`.'),
    code({ prompt: 'Write **`between lo hi x`**, true when lo ≤ x ≤ hi, so that `List.filter (between 3 6)` works.', starter: 'let between lo hi x =\n    false', harness: '[1..10] |> List.filter (between 3 6) |> printfn "%A"', expected: '[3; 4; 5; 6]', solution: 'let between lo hi x =\n    lo <= x && x <= hi', hint: 'x comes last, so `between 3 6` is a test waiting for x.' }),
  ]),

  level('fs-32', 'Composition', '>> and <<', [
    learn('Gluing functions', '`f >> g` is a new function that runs f, then g. `<<` composes the other way round.', L('let addOne x = x + 1', 'let double x = x * 2', 'let both = addOne >> double', 'printfn "%d" (both 5)')),
    predict(L('let addOne x = x + 1', 'let double x = x * 2', 'printfn "%d" ((double >> addOne) 5)'), '11', ['12', '10', '7']),
    predict(L('let f = (fun x -> x * 10) << (fun x -> x + 1)', 'printfn "%d" (f 2)'), '30', ['21', '12', '3'], '`<<` runs the right-hand function first.'),
    quiz('How does `|>` differ from `>>`?', '`|>` passes a value to a function; `>>` joins two functions into a new one', ['They are the same', '`>>` is faster', '`|>` only works on lists'], '`x |> f |> g` equals `(f >> g) x`.'),
    learn('Point-free style', 'With composition you can define functions without naming their argument.', L('let words (s: string) = s.Split(\' \')', 'let countWords = words >> Array.length', 'printfn "%d" (countWords "to be or not")')),
    predict(L('let shout = (fun (s: string) -> s.ToUpper()) >> (fun s -> s + "!")', 'printfn "%s" (shout "hey")'), 'HEY!', ['hey!', 'HEY', '!HEY']),
    predict(L('let steps = [ (fun x -> x + 1); (fun x -> x * 3); (fun x -> x - 2) ]', 'let all = List.reduce (>>) steps', 'printfn "%d" (all 4)'), '13', ['15', '9', '11'], '(4 + 1) × 3 − 2.'),
    fill('Length, then double.', 'let lengthThenDouble = String.length ___ (fun n -> n * 2)\nprintfn "%d" (lengthThenDouble "abc")', ['>>'], 'It prints `6`.'),
    code({ prompt: 'Define **`slugify`** by composing three steps: trim, lower-case, then replace spaces with `-`.', starter: 'let slugify (s: string) =\n    s', harness: 'printfn "%s" (slugify "  Hello World ")\nprintfn "%s" (slugify "F Sharp Rocks")', expected: 'hello-world\nf-sharp-rocks', solution: 'let slugify =\n    (fun (s: string) -> s.Trim())\n    >> (fun s -> s.ToLower())\n    >> (fun s -> s.Replace(" ", "-"))', hint: 'Three lambdas joined with `>>`.' }),
  ]),

  level('fs-33', 'Tail Recursion', 'Loops without loops', [
    learn('Accumulators', 'Each pending call uses stack space. If the recursive call is the **last** thing a function does (a tail call), F# turns it into a loop. An accumulator parameter carries the result so far.', L('let sumTo n =', '    let rec loop acc i =', '        if i > n then acc else loop (acc + i) (i + 1)', '    loop 0 1', '', 'printfn "%d" (sumTo 100)')),
    predict(L('let sumTo n =', '    let rec loop acc i =', '        if i > n then acc else loop (acc + i) (i + 1)', '    loop 0 1', '', 'printfn "%d" (sumTo 10)'), '55', ['45', '10', '66']),
    learn('Not a tail call', 'Here the multiplication happens **after** the recursive call returns, so every call must wait on the stack.', L('let rec fact n = if n <= 1 then 1 else n * fact (n - 1)', 'printfn "%d" (fact 5)')),
    quiz('What makes a call a tail call?', 'Nothing is left to do after it returns', ['It is the last line of the file', 'It uses `rec`', 'It has an accumulator named acc'], 'In `n * fact (n - 1)` the multiply is still pending.'),
    predict(L('let rec digitSum acc n = if n = 0 then acc else digitSum (acc + n % 10) (n / 10)', 'printfn "%d" (digitSum 0 9045)'), '18', ['9045', '5409', '9']),
    predict(L('let rec countDown n acc = if n = 0 then acc else countDown (n - 1) (acc @ [n])', 'printfn "%A" (countDown 3 [])'), '[3; 2; 1]', ['[1; 2; 3]', '[]', '[3]']),
    fill('Factorial with an accumulator.', 'let factorial n =\n    let rec loop acc i =\n        if i > n then acc else loop (acc * i) (i ___ 1)\n    loop 1 1\n\nprintfn "%d" (factorial 5)', ['+'], 'It prints `120`.'),
    code({ prompt: 'Write a tail-recursive **`fib n`** with two accumulators (fib 0 = 0, fib 1 = 1).', starter: 'let fib n =\n    0', harness: 'printfn "%d" (fib 10)\nprintfn "%d" (fib 40)', expected: '55\n102334155', solution: 'let fib n =\n    let rec loop a b i = if i = 0 then a else loop b (a + b) (i - 1)\n    loop 0 1 n', hint: 'Keep the current pair `a, b` and step to `b, a + b` n times.' }),
  ]),

  level('fs-34', 'Mutual Recursion', 'let rec … and …', [
    learn('Functions that call each other', 'Two functions that call each other must be defined together: `let rec f … and g …`.', L('let rec isEven n = if n = 0 then true else isOdd (n - 1)', 'and isOdd n = if n = 0 then false else isEven (n - 1)', '', 'printfn "%b %b" (isEven 10) (isOdd 4)')),
    predict(L('let rec isEven n = if n = 0 then true else isOdd (n - 1)', 'and isOdd n = if n = 0 then false else isEven (n - 1)', '', 'printfn "%b %b" (isEven 10) (isOdd 7)'), 'true true', ['true false', 'false true', 'false false']),
    quiz('Why is the keyword `and` needed?', 'Each function uses the other, so both names must exist at once', ['It means logical and', 'It makes the functions faster', 'It is optional'], 'F# only sees names defined earlier, except inside one `rec … and` group.'),
    predict(L('let rec ping n = if n = 0 then "" else "ping " + pong (n - 1)', 'and pong n = if n = 0 then "" else "pong " + ping (n - 1)', '', 'printfn "%s" ((ping 3).Trim())'), 'ping pong ping', ['ping ping ping', 'ping pong', 'pong ping pong']),
    learn('Alternating states', 'Mutual recursion is handy when a process switches between two modes.', L('let rec speak words =', '    match words with', '    | [] -> []', '    | w :: rest -> w :: whisper rest', 'and whisper words =', '    match words with', '    | [] -> []', '    | (w: string) :: rest -> w.ToLower() :: speak rest', '', 'speak ["A"; "B"; "C"; "D"] |> printfn "%A"')),
    predict(L('let rec speak words =', '    match words with', '    | [] -> []', '    | (w: string) :: rest -> w.ToUpper() :: whisper rest', 'and whisper words =', '    match words with', '    | [] -> []', '    | (w: string) :: rest -> w.ToLower() :: speak rest', '', 'speak ["a"; "B"; "c"] |> printfn "%A"'), '["A"; "b"; "C"]', ['["a"; "B"; "c"]', '["A"; "B"; "C"]', '["a"; "b"; "c"]']),
    fill('Join the two definitions.', 'let rec isEven n = if n = 0 then true else isOdd (n - 1)\n___ isOdd n = if n = 0 then false else isEven (n - 1)\n\nprintfn "%b" (isOdd 3)', ['and'], 'It prints `true`.'),
    code({ prompt: 'Write mutually recursive **`plus`** and **`minus`** so that `plus [a; b; c; d]` computes a − b + c − d.', starter: 'let rec plus (xs: int list) : int =\n    0\nand minus (xs: int list) : int =\n    0', harness: 'printfn "%d" (plus [1; 2; 3; 4])\nprintfn "%d" (plus [10; 3; 5])', expected: '-2\n12', solution: 'let rec plus (xs: int list) : int =\n    match xs with\n    | [] -> 0\n    | x :: rest -> x + minus rest\nand minus (xs: int list) : int =\n    match xs with\n    | [] -> 0\n    | x :: rest -> -x + plus rest', hint: '`plus` adds the head and hands the rest to `minus`, which subtracts its head.' }),
  ]),

  level('fs-35', 'Closures', 'Functions that remember', [
    learn('Capturing values', 'A function can use values from the place where it was defined, even after that place is gone. The function and its captured values form a **closure**.', L('let makeAdder n = fun x -> x + n', 'let add5 = makeAdder 5', 'printfn "%d" (add5 10)')),
    predict(L('let rate = 0.2', 'let tax price = price * rate', 'printfn "%.1f" (tax 50.0)'), '10.0', ['0.2', '50.0', '10']),
    predict(L('let demo () =', '    let x = 1', '    let f () = x', '    let x = 100', '    printfn "%d" (f ())', '', 'demo ()'), '1', ['100', '101', 'error'], 'The second `x` is a new value that shadows the first; f captured the old one.'),
    learn('State in a closure', 'A closure cannot capture a `let mutable` local, but it can capture a **ref cell**, a box whose `.Value` can change.', L(...COUNTER, '', 'let next = makeCounter ()', 'next () |> ignore', 'printfn "%d" (next ())')),
    predict(L(...COUNTER, '', 'let a = makeCounter ()', 'let b = makeCounter ()', 'a () |> ignore', 'a () |> ignore', 'printfn "%d" (a ())', 'printfn "%d" (b ())'), '3\n1', ['3\n4', '1\n1', '2\n1'], 'Each counter has its own ref cell.'),
    quiz('What does `|> ignore` do?', 'Throws away a result you do not need', ['Skips the next line', 'Catches errors', 'Pauses the program'], 'F# warns when a non-unit result is silently dropped.'),
    fill('A function factory.', 'let makeMultiplier n = fun x -> x ___ n\nlet triple = makeMultiplier 3\nprintfn "%d" (triple 7)', ['*'], 'It prints `21`.'),
    code({ prompt: 'Write **`makeAccumulator start`**: it returns a function that adds its argument to a running total (starting at start) and returns the new total.', starter: 'let makeAccumulator (start: int) =\n    fun (x: int) -> start', harness: 'let acc = makeAccumulator 10\nacc 5 |> ignore\nprintfn "%d" (acc 20)', expected: '35', solution: 'let makeAccumulator (start: int) =\n    let total = ref start\n    fun (x: int) ->\n        total.Value <- total.Value + x\n        total.Value', hint: 'Keep the total in a `ref` cell created before the inner function.' }),
  ]),

  level('fs-36', 'Operators', 'Operators are functions', [
    learn('Operators as functions', 'Put an operator in parentheses to use it as a normal function: `(+) 2 3`. You can also define your own operators.', L('printfn "%d" ((+) 2 3)', '', 'let (.+.) (x1, y1) (x2, y2) = (x1 + x2, y1 + y2)', 'let (x, y) = (1, 2) .+. (10, 20)', 'printfn "%d %d" x y')),
    predict('[1..5] |> List.reduce (*) |> printfn "%d"', '120', ['15', '5', '[1; 2; 6; 24; 120]']),
    predict(L('let (.+.) (x1, y1) (x2, y2) = (x1 + x2, y1 + y2)', 'let (x, y) = (1, 2) .+. (10, 20)', 'printfn "%d %d" x y'), '11 22', ['1 2', '10 20', '33']),
    learn('A handy comparison', 'Floats are not exact, so equality is risky. A custom operator can compare with a tolerance.', L('let (=~) (a: float) (b: float) = abs (a - b) < 0.001', 'printfn "%b" (0.1 + 0.2 =~ 0.3)')),
    predict(L('let (=~) (a: float) (b: float) = abs (a - b) < 0.001', 'printfn "%b %b" (0.1 + 0.2 =~ 0.3) (0.1 + 0.2 = 0.3)'), 'true false', ['true true', 'false false', 'false true'], '0.1 + 0.2 is 0.30000000000000004.'),
    quiz('What is `|>` really?', 'An ordinary operator, defined as `let (|>) x f = f x`', ['Special syntax built into the compiler', 'A keyword', 'A type'], 'You could define it yourself.'),
    fill('Sum with an operator as the folder.', '[1; 2; 3] |> List.fold (___) 0 |> printfn "%d"', ['+'], 'It prints `6`.'),
    code({ prompt: 'Define an operator **`<+>`** that joins two strings with a space, but leaves out the space if either string is empty.', starter: 'let (<+>) (a: string) (b: string) =\n    a + b', harness: 'printfn "%s" ("hello" <+> "world")\nprintfn "[%s]" ("" <+> "x")', expected: 'hello world\n[x]', solution: 'let (<+>) (a: string) (b: string) =\n    if a = "" then b\n    elif b = "" then a\n    else a + " " + b', hint: 'Handle the two empty cases first.' }),
  ]),

  level('fs-37', 'Functions as Values', 'Lists and maps of functions', [
    learn('Functions in data', 'Functions can be stored in lists, maps and records like any other value.', L('let ops = Map.ofList [("add", (+)); ("sub", (-)); ("mul", (*))]', 'printfn "%d" (ops.["mul"] 6 7)')),
    predict(L('let fs = [ (fun x -> x + 1); (fun x -> x * x) ]', 'fs |> List.map (fun f -> f 5) |> printfn "%A"'), '[6; 25]', ['[5; 5]', '[25; 6]', '36']),
    predict(L('let ops = Map.ofList [("add", (+)); ("sub", (-)); ("mul", (*))]', 'printfn "%d" (ops.["sub"] 10 4)'), '6', ['-6', '14', '40']),
    learn('Applying n times', 'A function that takes a function and uses it is called **higher-order**.', L('let rec applyN n f x = if n = 0 then x else applyN (n - 1) f (f x)', 'printfn "%d" (applyN 3 (fun x -> x * 2) 1)')),
    predict(L('let rec applyN n f x = if n = 0 then x else applyN (n - 1) f (f x)', 'printfn "%s" (applyN 2 (fun s -> s + s) "ab")'), 'abababab', ['abab', 'ab', 'ababab']),
    quiz('Which function is higher-order?', '`List.map`, because it takes a function as an argument', ['`List.length`', '`List.rev`', '`List.head`'], 'Higher-order functions take or return functions.'),
    predict(L('let composeAll fs = List.fold (>>) id fs', 'printfn "%d" ((composeAll [ (fun x -> x + 1); (fun x -> x * 10) ]) 2)'), '30', ['21', '12', '2']),
    fill('Apply a function.', 'let apply f x = ___ x\nprintfn "%d" (apply (fun n -> n + 1) 9)', ['f'], 'It prints `10`.'),
    code({ prompt: 'Write **`pipeline steps x`**: run x through every function in the list, in order.', starter: 'let pipeline (steps: (int -> int) list) (x: int) =\n    x', harness: 'printfn "%d" (pipeline [ (fun x -> x + 3); (fun x -> x * 2) ] 4)\nprintfn "%d" (pipeline [] 7)', expected: '14\n7', solution: 'let pipeline (steps: (int -> int) list) (x: int) =\n    List.fold (fun acc f -> f acc) x steps', hint: 'Fold over the steps with the value as the state.' }),
  ]),

  level('fs-38', 'Recursion on Lists', 'Head and tail', [
    learn('Taking lists apart', 'A list is either empty `[]` or a head and a tail `x :: rest`. Recursive functions handle both cases.', L('let rec mySum xs =', '    match xs with', '    | [] -> 0', '    | x :: rest -> x + mySum rest', '', 'printfn "%d" (mySum [1..4])')),
    predict(L('let rec mySum xs =', '    match xs with', '    | [] -> 0', '    | x :: rest -> x + mySum rest', '', 'printfn "%d" (mySum [5; 10; 20])'), '35', ['5', '20', '[35]']),
    learn('Your own map', 'Library functions like `List.map` are written the same way.', L('let rec myMap f xs =', '    match xs with', '    | [] -> []', '    | x :: rest -> f x :: myMap f rest', '', 'myMap (fun x -> x * 10) [1; 2] |> printfn "%A"')),
    predict(L('let rec everyOther xs =', '    match xs with', '    | a :: _ :: rest -> a :: everyOther rest', '    | other -> other', '', 'everyOther [1..5] |> printfn "%A"'), '[1; 3; 5]', ['[2; 4]', '[1; 3]', '[1; 2; 3; 4; 5]']),
    quiz('What happens if you leave out the `[]` case?', 'A warning about an incomplete match, and an exception if the empty list is reached', ['Nothing', 'The function returns 0', 'It will not compile at all'], 'Recursion always reaches the empty list eventually.'),
    predict(L('let rec lastOf xs =', '    match xs with', '    | [x] -> x', '    | _ :: rest -> lastOf rest', '    | [] -> -1', '', 'printfn "%d" (lastOf [4; 7; 9])'), '9', ['4', '-1', '7']),
    fill('Count the items.', 'let rec myLength xs =\n    match xs with\n    | [] -> 0\n    | _ :: rest -> 1 ___ myLength rest\n\nprintfn "%d" (myLength [7; 8; 9])', ['+'], 'It prints `3`.'),
    code({ prompt: 'Write **`compress`**: remove consecutive duplicates.', starter: 'let rec compress (xs: int list) : int list =\n    xs', harness: 'compress [1; 1; 2; 3; 3; 3; 1] |> printfn "%A"', expected: '[1; 2; 3; 1]', solution: 'let rec compress (xs: int list) : int list =\n    match xs with\n    | a :: b :: rest when a = b -> compress (b :: rest)\n    | a :: rest -> a :: compress rest\n    | [] -> []', hint: 'If the first two are equal, drop the first; otherwise keep it.' }),
  ]),

  level('fs-39', 'Recursive Structures', 'Trees and divide-and-conquer', [
    learn('Expression trees', 'A union type can contain itself, which makes trees. A recursive function follows the same shape.', L(...EXPR, '', 'printfn "%d" (eval (Add (Num 2, Mul (Num 3, Num 4))))')),
    predict(L(...EXPR, '', 'printfn "%d" (eval (Mul (Add (Num 1, Num 2), Num 5)))'), '15', ['11', '8', '10']),
    learn('Quicksort', 'Divide and conquer: pick a pivot, sort the smaller and the larger items separately, and put them together.', L(...QSORT, '', 'qsort [5; 3; 9; 1] |> printfn "%A"')),
    predict(L(...QSORT, '', 'qsort [3; 6; 1; 8; 2] |> printfn "%A"'), '[1; 2; 3; 6; 8]', ['[8; 6; 3; 2; 1]', '[3; 1; 2; 6; 8]', '[1; 2; 6; 8]']),
    quiz('What stops the recursion in `qsort`?', 'The empty-list case', ['The pivot', 'The `@` operator', 'List.filter'], 'Each call works on a shorter list, until it is empty.'),
    predict(L(...SUBSETS, '', 'printfn "%d" (subsets [1; 2; 3] |> List.length)'), '8', ['6', '3', '7']),
    predict(L(...SUBSETS, '', 'subsets [1; 2] |> List.map List.sum |> printfn "%A"'), '[0; 2; 1; 3]', ['[0; 1; 2; 3]', '[3]', '[1; 2; 3]']),
    fill('Multiply the branches.', [...EXPR.slice(0, 9), '    | Mul (a, b) -> eval a ___ eval b', '', 'printfn "%d" (eval (Mul (Num 6, Num 7)))'].join('\n'), ['*'], 'It prints `42`.'),
    code({ prompt: 'Write **`depth`**: the number of levels in a tree (a Leaf has depth 0).', starter: 'type Tree =\n    | Leaf\n    | Node of Tree * int * Tree\n\nlet rec depth (t: Tree) : int =\n    0', harness: 'let t = Node (Node (Leaf, 1, Leaf), 2, Node (Node (Leaf, 3, Leaf), 4, Leaf))\nprintfn "%d" (depth t)\nprintfn "%d" (depth Leaf)', expected: '3\n0', solution: 'type Tree =\n    | Leaf\n    | Node of Tree * int * Tree\n\nlet rec depth (t: Tree) : int =\n    match t with\n    | Leaf -> 0\n    | Node (l, _, r) -> 1 + max (depth l) (depth r)', hint: 'One more than the deeper of the two subtrees.' }),
  ]),

  level('fs-40', 'Boss: The Function Reef', 'Currying, closures and recursion', [
    predict(L('let f = (fun x -> x + 2) >> (fun x -> x * x)', 'printfn "%d" (f 3)'), '25', ['11', '9', '5']),
    predict(L('let add a b = a + b', '[1; 2; 3] |> List.map (add 5) |> List.sum |> printfn "%d"'), '21', ['11', '6', '[6; 7; 8]']),
    predict(L('let make n = fun () -> n * 2', 'let fs = [ make 1; make 2; make 3 ]', 'fs |> List.map (fun f -> f ()) |> printfn "%A"'), '[2; 4; 6]', ['[6; 6; 6]', '[1; 2; 3]', '[2; 2; 2]']),
    quiz('Why does F# turn a tail-recursive function into a loop?', 'So that deep recursion does not use up the stack', ['To make the code shorter', 'Because loops are required in .NET', 'It does not'], 'This is called tail-call optimisation.'),
    code({ prompt: 'Write **`permutations`**: all orderings of a list of distinct numbers.', starter: 'let rec permutations (xs: int list) : int list list =\n    [ xs ]', harness: 'permutations [1; 2; 3] |> List.iter (fun p -> p |> List.map string |> String.concat "" |> printfn "%s")', expected: '123\n132\n213\n231\n312\n321', solution: 'let rec permutations (xs: int list) : int list list =\n    match xs with\n    | [] -> [ [] ]\n    | _ ->\n        xs\n        |> List.collect (fun x ->\n            permutations (List.filter ((<>) x) xs)\n            |> List.map (fun p -> x :: p))', hint: 'For every x: put x in front of every permutation of the other items.' }),
    code({ prompt: 'Write **`makeLimiter n`**: it returns a function that answers `true` for its first n calls and `false` after that.', starter: 'let makeLimiter (n: int) =\n    fun () -> true', harness: 'let ok = makeLimiter 2\nprintfn "%b" (ok ())\nprintfn "%b" (ok ())\nprintfn "%b" (ok ())', expected: 'true\ntrue\nfalse', solution: 'let makeLimiter (n: int) =\n    let used = ref 0\n    fun () ->\n        used.Value <- used.Value + 1\n        used.Value <= n', hint: 'Count the calls in a ref cell.' }),
    code({ prompt: 'Write **`flatten`** for nested groups.', starter: 'type Nested =\n    | Item of int\n    | Group of Nested list\n\nlet rec flatten (n: Nested) : int list =\n    []', harness: 'flatten (Group [ Item 1; Group [ Item 2; Group [ Item 3 ] ]; Item 4 ]) |> printfn "%A"', expected: '[1; 2; 3; 4]', solution: 'type Nested =\n    | Item of int\n    | Group of Nested list\n\nlet rec flatten (n: Nested) : int list =\n    match n with\n    | Item x -> [ x ]\n    | Group ns -> ns |> List.collect flatten', hint: 'An Item becomes a one-item list; a Group collects the flattened children.' }),
  ], true),
];
