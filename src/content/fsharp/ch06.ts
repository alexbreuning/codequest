// F# chapter 6: records, unions, Option, Result, members, classes and interfaces.
import { L, code, fill, learn, level, predict, quiz } from '../helpers';

const PLAYER = ['type Player = { Name: string; Score: int; Level: int }'];

const CHECKS = [
  'let checkAge age =',
  '    if age < 0 then Error "negative age"',
  '    elif age > 150 then Error "too old"',
  '    else Ok age',
  '',
  'let atLeast18 age = if age >= 18 then Ok age else Error "minor"',
  '',
  'let describe r =',
  '    match r with',
  '    | Ok v -> sprintf "ok %d" v',
  '    | Error e -> "error: " + e',
];

const COUNTER = [
  'type Counter(start: int) =',
  '    let mutable count = start',
  '    member _.Next() =',
  '        count <- count + 1',
  '        count',
  '    member _.Current = count',
];

const DOOR = [
  'type Door = Open | Closed | Locked',
  'type Action = Push | Pull | Lock | Unlock',
  '',
  'let step door action =',
  '    match door, action with',
  '    | Closed, Pull -> Open',
  '    | Open, Push -> Closed',
  '    | Closed, Lock -> Locked',
  '    | Locked, Unlock -> Closed',
  '    | d, _ -> d',
  '',
  'let name = function Open -> "open" | Closed -> "closed" | Locked -> "locked"',
];

const GREETERS = [
  'type IGreeter =',
  '    abstract Greet: string -> string',
  '',
  'let polite = { new IGreeter with member _.Greet n = "Good day, " + n }',
  'let casual = { new IGreeter with member _.Greet n = "Hey " + n }',
];

export default [
  level('fs-51', 'Records in Depth', 'Copying, equality and nesting', [
    learn('Copy and update', 'Records are immutable. `{ p with Field = value }` makes a **copy** with some fields changed.', L(...PLAYER, '', 'let p1 = { Name = "Ann"; Score = 0; Level = 1 }', 'let p2 = { p1 with Score = 50 }', 'printfn "%s %d %d" p2.Name p2.Score p1.Score')),
    predict(L(...PLAYER, '', 'let p1 = { Name = "Ann"; Score = 0; Level = 1 }', 'let p2 = { p1 with Score = 50; Level = 2 }', 'printfn "%d %d %d" p1.Level p2.Level p2.Score'), '1 2 50', ['2 2 50', '1 1 50', '1 2 0']),
    predict(L('type Point = { X: int; Y: int }', 'let a = { X = 1; Y = 2 }', 'let b = { X = 1; Y = 2 }', 'printfn "%b %b" (a = b) (a = { b with Y = 3 })'), 'true false', ['false false', 'true true', 'false true'], 'Records compare by their contents.'),
    quiz('After `let p2 = { p with Score = 10 }`, what is `p.Score`?', 'Unchanged: p is not modified', ['10', '0', 'It depends'], 'Copy-and-update always builds a new record.'),
    learn('Nested records', 'Updating a nested field means copying each level.', L('type Address = { City: string; Street: string }', 'type Customer = { Name: string; Address: Address }', '', 'let c = { Name = "Bo"; Address = { City = "Bergen"; Street = "Main St" } }', 'let moved = { c with Address = { c.Address with City = "Oslo" } }', 'printfn "%s, %s" moved.Address.Street moved.Address.City')),
    predict(L('type Address = { City: string; Street: string }', 'type Customer = { Name: string; Address: Address }', '', 'let c = { Name = "Bo"; Address = { City = "Bergen"; Street = "Main St" } }', 'let moved = { c with Address = { c.Address with City = "Oslo" } }', 'printfn "%s %s" c.Address.City moved.Address.City'), 'Bergen Oslo', ['Oslo Oslo', 'Bergen Bergen', 'Oslo Bergen']),
    predict(L('type Entry = { Name: string; Score: int }', '[ { Name = "b"; Score = 2 }; { Name = "a"; Score = 9 } ]', '|> List.sortByDescending (fun e -> e.Score)', '|> List.map (fun e -> e.Name)', '|> printfn "%A"'), '["a"; "b"]', ['["b"; "a"]', '[9; 2]', '["a"]']),
    fill('Copy with a new score.', 'type Player = { Name: string; Score: int }\nlet p1 = { Name = "Al"; Score = 1 }\nlet p2 = { p1 ___ Score = 10 }\nprintfn "%d" p2.Score', ['with'], 'It prints `10`.'),
    code({ prompt: 'Write **`levelUp`**: one level higher, score back to 0, same name.', starter: [...PLAYER, '', 'let levelUp (p: Player) =', '    p'].join('\n'), harness: 'let p = levelUp { Name = "Kim"; Score = 120; Level = 3 }\nprintfn "%s %d %d" p.Name p.Score p.Level', expected: 'Kim 0 4', solution: [...PLAYER, '', 'let levelUp (p: Player) =', '    { p with Score = 0; Level = p.Level + 1 }'].join('\n'), hint: '`{ p with Score = 0; Level = p.Level + 1 }`' }),
  ]),

  level('fs-52', 'Unions in Depth', 'Named fields and single-case unions', [
    learn('Named fields', 'Union cases can name their fields, which documents them and allows named construction.', L('type Shape =', '    | Circle of radius: float', '    | Rect of width: float * height: float', '', 'let area s =', '    match s with', '    | Circle r -> System.Math.PI * r * r', '    | Rect (w, h) -> w * h', '', 'printfn "%.1f" (area (Rect (width = 2.0, height = 3.0)))')),
    learn('Single-case unions', 'Wrapping a plain value in its own type stops you mixing up, say, a user id and an order id. A pattern in `let` unwraps it.', L('type UserId = UserId of int', 'type OrderId = OrderId of int', '', 'let describeUser (UserId n) = sprintf "user #%d" n', 'printfn "%s" (describeUser (UserId 7))', '// describeUser (OrderId 7) would not compile')),
    predict(L('type Meters = Meters of float', 'let (Meters m) = Meters 3.5', 'printfn "%.1f" (m * 2.0)'), '7.0', ['3.5', 'Meters 7.0', 'error']),
    quiz('Why wrap an int in `type UserId = UserId of int`?', 'So the compiler stops you passing some other int by mistake', ['To make it faster', 'Because ints cannot be keys', 'To allow null'], 'Both are ints at run time, but different types to the compiler.'),
    learn('Recursive unions', 'A case can contain the union itself. This is how lists and trees are built.', L('type IntList =', '    | Empty', '    | Cons of int * IntList', '', 'let rec total l =', '    match l with', '    | Empty -> 0', '    | Cons (x, rest) -> x + total rest', '', 'printfn "%d" (total (Cons (1, Cons (2, Cons (3, Empty)))))')),
    predict(L('type IntList =', '    | Empty', '    | Cons of int * IntList', '', 'let rec len l =', '    match l with', '    | Empty -> 0', '    | Cons (_, rest) -> 1 + len rest', '', 'printfn "%d" (len (Cons (5, Cons (5, Empty))))'), '2', ['10', '5', '0']),
    predict(L('type Shape =', '    | Circle of float', '    | Square of float', '', 'printfn "%b %b" (Circle 1.0 = Circle 1.0) (Circle 1.0 = Square 1.0)'), 'true false', ['false false', 'true true', 'error']),
    fill('Unwrap the id.', 'type UserId = UserId of int\nlet (UserId n) = UserId 42\nprintfn "%d" ___', ['n'], 'It prints `42`.'),
    code({ prompt: 'Write **`toC`** converting a temperature in either unit to Celsius.', starter: 'type Temp =\n    | C of float\n    | F of float\n\nlet toC (t: Temp) =\n    0.0', harness: 'printfn "%.1f" (toC (F 212.0))\nprintfn "%.1f" (toC (C 21.5))', expected: '100.0\n21.5', solution: 'type Temp =\n    | C of float\n    | F of float\n\nlet toC (t: Temp) =\n    match t with\n    | C c -> c\n    | F f -> (f - 32.0) * 5.0 / 9.0', hint: 'Fahrenheit to Celsius is (f − 32) × 5 / 9.' }),
  ]),

  level('fs-53', 'The Option Module', 'map, bind, defaultValue, filter', [
    learn('Working inside an option', '`Option.map` changes the value if there is one; `Option.bind` chains a step that may itself fail; `Option.defaultValue` supplies a fallback at the end.', L('let tryParse (s: string) =', '    if s <> "" && Seq.forall System.Char.IsDigit s then Some (int s) else None', '', '"21" |> tryParse |> Option.map (fun n -> n * 2) |> Option.defaultValue 0 |> printfn "%d"')),
    predict(L('let tryParse (s: string) =', '    if s <> "" && Seq.forall System.Char.IsDigit s then Some (int s) else None', '', '"abc" |> tryParse |> Option.map (fun n -> n * 2) |> Option.defaultValue 0 |> printfn "%d"'), '0', ['error', 'abcabc', 'None']),
    predict(L('let half n = if n % 2 = 0 then Some (n / 2) else None', '', 'Some 12 |> Option.bind half |> Option.bind half |> Option.defaultValue (-1) |> printfn "%d"'), '3', ['6', '-1', '1']),
    predict(L('let half n = if n % 2 = 0 then Some (n / 2) else None', '', 'Some 12 |> Option.bind half |> Option.bind half |> Option.bind half |> Option.defaultValue (-1) |> printfn "%d"'), '-1', ['1', '3', '1.5'], '3 is odd, so the last step gives None.'),
    quiz('When do you need `Option.bind` instead of `Option.map`?', 'When the function you apply itself returns an option', ['When the option is None', 'For numbers only', 'Never; they are the same'], '`map` with such a function would give an option inside an option.'),
    predict('Some 5 |> Option.filter (fun x -> x > 10) |> Option.isSome |> printfn "%b"', 'false', ['true', '5', 'error']),
    learn('Options from collections', 'Many collection functions have a `try` version that returns an option.', L('[] |> List.tryHead |> Option.map (fun x -> x + 1) |> Option.defaultValue 0 |> printfn "%d"', '[4; 5] |> List.tryHead |> Option.map (fun x -> x + 1) |> Option.defaultValue 0 |> printfn "%d"')),
    fill('Fall back to 0.', 'None |> Option.map (fun x -> x + 1) |> Option.___ 0 |> printfn "%d"', ['defaultValue'], 'It prints `0`.'),
    code({ prompt: 'Write **`lookupAge name`**: `"<name> is <age>"` if the name is in the map, otherwise `"<name> not found"`. Use `Map.tryFind`, `Option.map` and `Option.defaultValue`.', starter: 'let ages = Map.ofList [ ("ann", 31); ("bob", 25) ]\n\nlet lookupAge (name: string) =\n    ""', harness: 'printfn "%s" (lookupAge "bob")\nprintfn "%s" (lookupAge "cy")', expected: 'bob is 25\ncy not found', solution: 'let ages = Map.ofList [ ("ann", 31); ("bob", 25) ]\n\nlet lookupAge (name: string) =\n    ages\n    |> Map.tryFind name\n    |> Option.map (fun a -> sprintf "%s is %d" name a)\n    |> Option.defaultValue (name + " not found")', hint: 'tryFind → map to a sentence → defaultValue.' }),
  ]),

  level('fs-54', 'Result', 'Errors with reasons', [
    learn('Ok and Error', '`Result` is like Option, but the failure carries information: `Ok value` or `Error reason`. `Result.map` and `Result.bind` work like their Option versions.', L(...CHECKS, '', 'printfn "%s" (describe (checkAge 30))', 'printfn "%s" (describe (checkAge 200))')),
    predict(L(...CHECKS, '', 'checkAge 30 |> Result.map (fun a -> a + 1) |> describe |> printfn "%s"'), 'ok 31', ['ok 30', 'error: too old', '31']),
    predict(L(...CHECKS, '', 'checkAge 12 |> Result.bind atLeast18 |> describe |> printfn "%s"'), 'error: minor', ['ok 12', 'error: negative age', 'ok 18']),
    predict(L(...CHECKS, '', 'checkAge (-5) |> Result.bind atLeast18 |> describe |> printfn "%s"'), 'error: negative age', ['error: minor', 'ok -5', 'error: negative age, minor'], 'The chain stops at the first error.'),
    quiz('When is `Result` better than `Option`?', 'When the caller needs to know **why** something failed', ['When there is no failure', 'For lists', 'Never'], 'None says "no"; Error says "no, because…".'),
    learn('Combining checks', 'Match on a tuple of results to build something from several validated parts.', L(...CHECKS, '', 'let checkName (n: string) = if n.Trim() = "" then Error "empty name" else Ok n', '', 'let makePerson name age =', '    match checkName name, checkAge age with', '    | Ok n, Ok a -> Ok (sprintf "%s (%d)" n a)', '    | Error e, _ | _, Error e -> Error e', '', 'match makePerson "Ann" 31 with', '| Ok p -> printfn "%s" p', '| Error e -> printfn "error: %s" e')),
    fill('Fail with a reason.', 'let check x = if x > 0 then Ok x else ___ "not positive"\n\nmatch check 0 with\n| Ok v -> printfn "%d" v\n| Error e -> printfn "%s" e', ['Error'], 'It prints `not positive`.'),
    code({ prompt: 'Write **`parseTemp`**: `"100C"` → `Ok 100`; `"212F"` → `Ok 100` (converted to Celsius); a bad number → `Error "bad number"`; another unit → `Error "unknown unit"`.', starter: 'let parseTemp (s: string) : Result<int, string> =\n    Error "todo"', harness: '["100C"; "212F"; "30K"; "xxC"]\n|> List.iter (fun s ->\n    match parseTemp s with\n    | Ok t -> printfn "ok %d" t\n    | Error e -> printfn "error: %s" e)', expected: 'ok 100\nok 100\nerror: unknown unit\nerror: bad number', solution: 'let parseTemp (s: string) : Result<int, string> =\n    let num = s.Substring(0, max 0 (s.Length - 1))\n    let unit = if s.Length > 0 then s.[s.Length - 1] else \' \'\n    if num = "" || not (Seq.forall System.Char.IsDigit num) then Error "bad number"\n    else\n        match unit with\n        | \'C\' -> Ok (int num)\n        | \'F\' -> Ok ((int num - 32) * 5 / 9)\n        | _ -> Error "unknown unit"', hint: 'Split off the last character as the unit; check the number part first.' }),
  ]),

  level('fs-55', 'Members', 'Methods and properties on types', [
    learn('Members on records', 'Records and unions can have **members**: properties and methods written with `member this.Name`.', L('type Rect =', '    { W: float; H: float }', '    member this.Area = this.W * this.H', '    member this.Scale k = { W = this.W * k; H = this.H * k }', '', 'let r = { W = 2.0; H = 3.0 }', 'printfn "%.1f %.1f" r.Area (r.Scale 2.0).Area')),
    predict(L('type Rect =', '    { W: float; H: float }', '    member this.Area = this.W * this.H', '    member this.Scale k = { W = this.W * k; H = this.H * k }', '', 'let r = { W = 1.0; H = 4.0 }', 'printfn "%.1f %.1f" r.Area (r.Scale 3.0).Area'), '4.0 36.0', ['4.0 12.0', '4.0 4.0', '5.0 15.0']),
    learn('Static members and ToString', '`static member` belongs to the type, not to a value. Overriding `ToString` controls how a value turns into text.', L('type Money =', '    { Cents: int }', '    static member FromDollars (d: int) = { Cents = d * 100 }', '    override this.ToString() = sprintf "$%d.%02d" (this.Cents / 100) (this.Cents % 100)', '', 'printfn "%s" ((Money.FromDollars 3).ToString())')),
    predict(L('type Money =', '    { Cents: int }', '    override this.ToString() = sprintf "$%d.%02d" (this.Cents / 100) (this.Cents % 100)', '', 'printfn "%s" ({ Cents = 1234 }.ToString())'), '$12.34', ['$1234', '$12.3', '1234']),
    quiz('In `member this.Area`, what is `this`?', 'A name for the value the member is called on; any name works', ['A keyword that must be spelled this', 'The type itself', 'A global variable'], 'Use `_` when the member does not need it.'),
    predict(L('type Shape =', '    | Circle of float', '    | Square of float', '    member this.Area =', '        match this with', '        | Circle r -> 3.0 * r * r', '        | Square s -> s * s', '', 'printfn "%.1f" (Square 3.0).Area'), '9.0', ['27.0', '6.0', '3.0']),
    fill('Add a perimeter.', 'type Rect =\n    { W: float; H: float }\n    member this.Perimeter = 2.0 * (this.W ___ this.H)\n\nprintfn "%.1f" { W = 2.0; H = 3.0 }.Perimeter', ['+'], 'It prints `10.0`.'),
    code({ prompt: 'Give `Vec` a **`Length`** property and a **`+`** operator (as a static member).', starter: 'type Vec =\n    { X: float; Y: float }\n    member this.Length = 0.0\n    static member (+) (a: Vec, b: Vec) = a', harness: 'let v = { X = 1.0; Y = 1.0 } + { X = 2.0; Y = 3.0 }\nprintfn "%.1f %.1f %.1f" v.X v.Y v.Length', expected: '3.0 4.0 5.0', solution: 'type Vec =\n    { X: float; Y: float }\n    member this.Length = sqrt (this.X * this.X + this.Y * this.Y)\n    static member (+) (a: Vec, b: Vec) = { X = a.X + b.X; Y = a.Y + b.Y }', hint: 'Length is √(x² + y²); `+` adds the coordinates.' }),
  ]),

  level('fs-56', 'Classes', 'Objects with hidden state', [
    learn('A class', 'A class has a constructor (the parameters after its name), private `let` bindings, and public members. Use classes when something has **identity and changing state**.', L(...COUNTER, '', 'let c = Counter(10)', 'c.Next() |> ignore', 'printfn "%d" (c.Next())', 'printfn "%d" c.Current')),
    predict(L(...COUNTER, '', 'let a = Counter(0)', 'let b = Counter(100)', 'a.Next() |> ignore', 'b.Next() |> ignore', 'printfn "%d %d" (a.Next()) b.Current'), '2 101', ['2 102', '1 101', '102 2']),
    learn('Validation in methods', 'Methods can check their input and refuse bad requests with `failwith`, which raises an exception.', L('type Account(owner: string) =', '    let mutable balance = 0', '    member _.Owner = owner', '    member _.Balance = balance', '    member _.Deposit amount =', '        if amount <= 0 then failwith "invalid amount"', '        balance <- balance + amount', '', 'let acc = Account("Ann")', 'acc.Deposit 50', 'printfn "%s %d" acc.Owner acc.Balance')),
    predict(L('type Account(owner: string) =', '    let mutable balance = 0', '    member _.Balance = balance', '    member _.Deposit amount =', '        if amount <= 0 then failwith "invalid amount"', '        balance <- balance + amount', '', 'let acc = Account("Ann")', 'acc.Deposit 50', 'acc.Deposit 20', 'printfn "%d" acc.Balance'), '70', ['20', '50', '0']),
    quiz('When should you prefer a record over a class?', 'For plain data that is compared by value and does not change', ['Always', 'When you need hidden mutable state', 'When you need methods'], 'Records also get equality and copy-and-update for free.'),
    quiz('How do two objects of a class compare with `=` by default?', 'By reference: only the very same object is equal', ['By their fields, like records', 'They cannot be compared', 'Always equal'], 'Records and unions compare by value; classes by identity.'),
    fill('Reset the count.', 'type Counter() =\n    let mutable count = 5\n    member _.Reset() = count ___ 0\n    member _.Current = count\n\nlet c = Counter()\nc.Reset()\nprintfn "%d" c.Current', ['<-'], 'It prints `0`.'),
    code({ prompt: 'Write a **`Stack`** class with `Push`, `Pop` (returns the top item and removes it) and a `Count` property.', starter: 'type Stack() =\n    member _.Push (x: int) = ()\n    member _.Pop() : int = 0\n    member _.Count = 0', harness: 'let s = Stack()\ns.Push 1\ns.Push 2\ns.Push 3\nprintfn "%d" (s.Pop())\nprintfn "%d" s.Count', expected: '3\n2', solution: 'type Stack() =\n    let mutable items: int list = []\n    member _.Push (x: int) = items <- x :: items\n    member _.Pop() : int =\n        match items with\n        | x :: rest ->\n            items <- rest\n            x\n        | [] -> failwith "empty stack"\n    member _.Count = List.length items', hint: 'Keep a `let mutable items: int list` and update it in Push and Pop.' }),
  ]),

  level('fs-57', 'Interfaces', 'Contracts and object expressions', [
    learn('Interfaces', 'An interface lists members without implementing them. Classes implement it, and an **object expression** `{ new I with … }` creates an implementation on the spot.', L('type IShape =', '    abstract Area: float', '    abstract Name: string', '', 'type Circle(r: float) =', '    interface IShape with', '        member _.Area = System.Math.PI * r * r', '        member _.Name = "circle"', '', 'let square side =', '    { new IShape with', '        member _.Area = side * side', '        member _.Name = "square" }', '', 'let shapes = [ Circle(1.0) :> IShape; square 2.0 ]', 'for s in shapes do printfn "%s %.2f" s.Name s.Area')),
    predict(L('type IShape =', '    abstract Area: float', '', 'let square side = { new IShape with member _.Area = side * side }', 'printfn "%.1f" (square 3.0).Area'), '9.0', ['6.0', '3.0', 'error']),
    quiz('What does `:> IShape` do?', 'Upcasts the value to the interface type', ['Converts it to a string', 'Copies it', 'Checks it at run time and may fail'], 'A list needs all items to have the same type.'),
    predict(L(...GREETERS, '', 'for g in [ polite; casual ] do printfn "%s" (g.Greet "Sam")'), 'Good day, Sam\nHey Sam', ['Hey Sam\nGood day, Sam', 'Good day, Sam', 'Sam\nSam']),
    quiz('What is an object expression good for?', 'Making a one-off implementation of an interface without declaring a class', ['Creating records', 'Pattern matching', 'Defining modules'], 'It is an anonymous class in one expression.'),
    predict(L(...GREETERS, '', 'let shout (g: IGreeter) name = (g.Greet name).ToUpper()', 'printfn "%s" (shout casual "jo")'), 'HEY JO', ['Hey jo', 'GOOD DAY, JO', 'hey jo']),
    fill('Create an implementation.', 'type IGreeter =\n    abstract Greet: string -> string\n\nlet yo = { ___ IGreeter with member _.Greet n = "Yo " + n }\nprintfn "%s" (yo.Greet "Al")', ['new'], 'It prints `Yo Al`.'),
    code({ prompt: 'Give `dog` and `cat` their sounds (`"woof"`, `"meow"`), and write **`chorus`** joining all the sounds with spaces.', starter: 'type IAnimal =\n    abstract Sound: string\n\nlet dog = { new IAnimal with member _.Sound = "" }\nlet cat = { new IAnimal with member _.Sound = "" }\n\nlet chorus (animals: IAnimal list) =\n    ""', harness: 'printfn "%s" (chorus [ dog; cat; dog ])', expected: 'woof meow woof', solution: 'type IAnimal =\n    abstract Sound: string\n\nlet dog = { new IAnimal with member _.Sound = "woof" }\nlet cat = { new IAnimal with member _.Sound = "meow" }\n\nlet chorus (animals: IAnimal list) =\n    animals |> List.map (fun a -> a.Sound) |> String.concat " "', hint: 'Map each animal to its Sound, then `String.concat " "`.' }),
  ]),

  level('fs-58', 'Modules', 'Organising code', [
    learn('module', 'A `module` groups related functions and values. `private` hides helpers from the outside.', L('module Geometry =', '    let private square x = x * x', '    let distance (x1, y1) (x2, y2) = sqrt (square (x2 - x1) + square (y2 - y1))', '', 'printfn "%.1f" (Geometry.distance (0.0, 0.0) (3.0, 4.0))')),
    predict(L('module Geometry =', '    let private square x = x * x', '    let distance (x1, y1) (x2, y2) = sqrt (square (x2 - x1) + square (y2 - y1))', '', 'printfn "%.1f" (Geometry.distance (1.0, 1.0) (4.0, 5.0))'), '5.0', ['25.0', '7.0', '3.0']),
    quiz('What does `private` do to `square` in the module?', 'Only code inside the module can use it', ['It makes it faster', 'It makes it mutable', 'It hides it from the compiler'], '`Geometry.square` would not compile outside.'),
    learn('open', '`open` brings a module\'s contents into scope, so you can leave off the prefix.', L('module Text =', '    let shout (s: string) = s.ToUpper() + "!"', '', 'open Text', 'printfn "%s" (shout "hi")')),
    learn('Companion modules', 'A common pattern is a type plus a module of the same name holding its functions, just like `List` and `list`.', L('type Temp = { Celsius: float }', '', 'module Temp =', '    let create c = { Celsius = c }', '    let toF t = t.Celsius * 9.0 / 5.0 + 32.0', '', 'printfn "%.1f" (Temp.create 100.0 |> Temp.toF)')),
    predict(L('type Temp = { Celsius: float }', '', 'module Temp =', '    let create c = { Celsius = c }', '    let toF t = t.Celsius * 9.0 / 5.0 + 32.0', '', 'printfn "%.1f" (Temp.create 0.0 |> Temp.toF)'), '32.0', ['0.0', '212.0', '-17.8']),
    predict(L('module A =', '    module B =', '        let x = 5', '    let y = B.x * 2', '', 'printfn "%d %d" A.B.x A.y'), '5 10', ['10 5', '5 5', 'error']),
    fill('Bring the module into scope.', 'module Text =\n    let twice (s: string) = s + s\n\n___ Text\nprintfn "%s" (twice "ha")', ['open'], 'It prints `haha`.'),
    code({ prompt: 'Fill in the **`Stats`** module: `mean` and `range` (largest minus smallest) for a float list.', starter: 'module Stats =\n    let mean (xs: float list) = 0.0\n    let range (xs: float list) = 0.0', harness: 'printfn "%.2f %.2f" (Stats.mean [1.0; 2.0; 6.0]) (Stats.range [1.0; 2.0; 6.0])', expected: '3.00 5.00', solution: 'module Stats =\n    let mean (xs: float list) = List.sum xs / float (List.length xs)\n    let range (xs: float list) = List.max xs - List.min xs', hint: '`List.average` also works for the mean.' }),
  ]),

  level('fs-59', 'Domain Modelling', 'Make illegal states impossible', [
    learn('Say exactly what is possible', 'A contact must have an email, a phone, or both. Two optional fields would also allow "neither". A union allows only the legal cases.', L('type Contact =', '    | EmailOnly of string', '    | PhoneOnly of string', '    | Both of email: string * phone: string', '', 'let reach c =', '    match c with', '    | EmailOnly e | Both (e, _) -> "mail " + e', '    | PhoneOnly p -> "call " + p', '', 'printfn "%s" (reach (Both ("a@b.c", "123")))')),
    learn('State machines', 'A union of states plus a transition function models a process. Illegal moves simply leave the state alone.', L(...DOOR, '', '[ Pull; Push; Lock ] |> List.fold step Closed |> name |> printfn "%s"')),
    predict(L(...DOOR, '', '[ Pull; Push; Lock; Pull ] |> List.fold step Closed |> name |> printfn "%s"'), 'locked', ['open', 'closed', 'error'], 'A locked door ignores Pull.'),
    predict(L(...DOOR, '', '[ Lock; Pull; Unlock; Pull ] |> List.fold step Closed |> name |> printfn "%s"'), 'open', ['locked', 'closed', 'error']),
    quiz('Why use `type Door = Open | Closed | Locked` instead of two booleans `isOpen` and `isLocked`?', 'The booleans allow an impossible state: open and locked at once', ['Booleans are slower', 'Unions use less memory', 'Booleans cannot be matched'], 'Make illegal states unrepresentable.'),
    quiz('In `step`, what does the last rule `| d, _ -> d` do?', 'Any other action leaves the door as it was', ['It resets the door', 'It throws an error', 'It locks the door'], 'It catches every move that is not allowed.'),
    fill('Unlocking a locked door closes it.', [...DOOR.slice(0, 8), '    | Locked, ___ -> Closed', ...DOOR.slice(9), '', 'step Locked Unlock |> name |> printfn "%s"'].join('\n'), ['Unlock'], 'It prints `closed`.'),
    code({ prompt: 'Write **`next`** (Red → Green → Yellow → Red) and **`afterN n light`**, which applies next n times.', starter: 'type Light = Red | Green | Yellow\n\nlet name = function Red -> "red" | Green -> "green" | Yellow -> "yellow"\n\nlet next (l: Light) = l\n\nlet afterN (n: int) (l: Light) = l', harness: '[0..4] |> List.map (fun n -> afterN n Red |> name) |> String.concat " " |> printfn "%s"', expected: 'red green yellow red green', solution: 'type Light = Red | Green | Yellow\n\nlet name = function Red -> "red" | Green -> "green" | Yellow -> "yellow"\n\nlet next (l: Light) =\n    match l with\n    | Red -> Green\n    | Green -> Yellow\n    | Yellow -> Red\n\nlet rec afterN (n: int) (l: Light) = if n = 0 then l else afterN (n - 1) (next l)', hint: '`afterN` must be `let rec`.' }),
  ]),

  level('fs-60', 'Boss: The Type Shipyard', 'Records, unions, Option, Result and objects', [
    predict(L('type P = { A: int; B: int }', 'let p = { A = 1; B = 2 }', 'let q = { p with B = p.A + p.B }', 'printfn "%d %d" q.A q.B'), '1 3', ['3 3', '1 2', '2 3']),
    predict('Some "hi" |> Option.map (fun s -> s.Length) |> Option.defaultValue 0 |> printfn "%d"', '2', ['0', 'hi', 'error']),
    predict(L('let check x = if x > 0 then Ok x else Error "bad"', 'match check 3 |> Result.bind (fun v -> check (v - 5)) with', '| Ok v -> printfn "ok %d" v', '| Error e -> printfn "%s" e'), 'bad', ['ok -2', 'ok 3', 'ok -5']),
    quiz('Which type should model "a payment is Pending, Paid with an amount, or Refunded with a reason"?', 'A union with three cases', ['A record with three booleans', 'A class with a string field', 'A tuple'], 'Each case carries exactly the data it needs.'),
    code({ prompt: 'Write **`withdraw`** returning `Result<Account, string>`: errors `"invalid amount"` (amount ≤ 0) and `"insufficient funds"`.', starter: 'type Account = { Owner: string; Balance: int }\n\nlet withdraw (amount: int) (acct: Account) : Result<Account, string> =\n    Ok acct', harness: 'let a = { Owner = "Ann"; Balance = 100 }\nlet show r = match r with Ok x -> sprintf "ok %d" x.Balance | Error e -> "error: " + e\nprintfn "%s" (a |> withdraw 30 |> Result.bind (withdraw 50) |> show)\nprintfn "%s" (a |> withdraw 30 |> Result.bind (withdraw 80) |> show)\nprintfn "%s" (a |> withdraw 0 |> show)', expected: 'ok 20\nerror: insufficient funds\nerror: invalid amount', solution: 'type Account = { Owner: string; Balance: int }\n\nlet withdraw (amount: int) (acct: Account) : Result<Account, string> =\n    if amount <= 0 then Error "invalid amount"\n    elif amount > acct.Balance then Error "insufficient funds"\n    else Ok { acct with Balance = acct.Balance - amount }', hint: 'Check the amount, then the balance, then return a copy with the new balance.' }),
    code({ prompt: 'Give `Shape` an **`Area`** member, then write **`largest`** returning the name of the shape with the largest area.', starter: 'type Shape =\n    | Square of side: float\n    | Rect of w: float * h: float\n    | Tri of b: float * h: float\n    member this.Area = 0.0\n    member this.Name =\n        match this with\n        | Square _ -> "square"\n        | Rect _ -> "rect"\n        | Tri _ -> "tri"\n\nlet largest (shapes: Shape list) =\n    ""', harness: 'printfn "%s" (largest [ Square 3.0; Rect (2.0, 5.0); Tri (6.0, 3.0) ])', expected: 'rect', solution: 'type Shape =\n    | Square of side: float\n    | Rect of w: float * h: float\n    | Tri of b: float * h: float\n    member this.Area =\n        match this with\n        | Square s -> s * s\n        | Rect (w, h) -> w * h\n        | Tri (b, h) -> b * h / 2.0\n    member this.Name =\n        match this with\n        | Square _ -> "square"\n        | Rect _ -> "rect"\n        | Tri _ -> "tri"\n\nlet largest (shapes: Shape list) =\n    (shapes |> List.maxBy (fun s -> s.Area)).Name', hint: 'Match on each case for the area (a triangle is base × height ÷ 2), then `List.maxBy (fun s -> s.Area)`.' }),
    code({ prompt: 'Write **`parsePerson`** for `"Name,Age"` strings: `Some` record when there are exactly two parts, a non-empty name and a numeric age; otherwise `None`.', starter: 'type Person = { Name: string; Age: int }\n\nlet parsePerson (s: string) : Person option =\n    None', harness: '["Ann,31"; "Bob"; ",4"; "Cy,x"]\n|> List.iter (fun s ->\n    match parsePerson s with\n    | Some p -> printfn "%s is %d" p.Name p.Age\n    | None -> printfn "invalid")', expected: 'Ann is 31\ninvalid\ninvalid\ninvalid', solution: 'type Person = { Name: string; Age: int }\n\nlet parsePerson (s: string) : Person option =\n    match s.Split(\',\') with\n    | [| name; age |] when name <> "" && age <> "" && Seq.forall System.Char.IsDigit age ->\n        Some { Name = name; Age = int age }\n    | _ -> None', hint: 'Split on `,` and match the array `[| name; age |]` with a guard.' }),
  ], true),
];
