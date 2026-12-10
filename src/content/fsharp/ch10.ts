// F# chapter 10: small projects that combine everything.
import { L, code, fill, learn, level, predict, quiz } from '../helpers';

const TODO_TYPES = [
  'type Todo = { Id: int; Text: string; Done: bool }',
  '',
  'type Cmd =',
  '    | Add of string',
  '    | Complete of int',
  '    | Remove of int',
];

const TODO_APPLY = [
  'let apply (todos: Todo list) cmd =',
  '    match cmd with',
  '    | Add text ->',
  '        let nextId = (todos |> List.fold (fun m t -> max m t.Id) 0) + 1',
  '        todos @ [ { Id = nextId; Text = text; Done = false } ]',
  '    | Complete id -> todos |> List.map (fun t -> if t.Id = id then { t with Done = true } else t)',
  '    | Remove id -> todos |> List.filter (fun t -> t.Id <> id)',
];

const TODO_SHOW = 'let show (t: Todo) = sprintf "%d [%s] %s" t.Id (if t.Done then "x" else " ") t.Text';

const TODO = [...TODO_TYPES, '', ...TODO_APPLY, '', TODO_SHOW];

const BANK = [
  'type Tx =',
  '    | Deposit of int',
  '    | Withdraw of int',
  '    | Fee of int',
  '',
  'let applyTx balance tx =',
  '    match tx with',
  '    | Deposit n when n <= 0 -> Error "bad deposit"',
  '    | Deposit n -> Ok (balance + n)',
  '    | Withdraw n when n > balance -> Error (sprintf "cannot withdraw %d" n)',
  '    | Withdraw n -> Ok (balance - n)',
  '    | Fee n -> Ok (balance - n)',
];

const BANK_RUN = [
  'let run txs = txs |> List.fold (fun acc tx -> acc |> Result.bind (fun b -> applyTx b tx)) (Ok 0)',
  'let showR r = match r with Ok b -> sprintf "balance %d" b | Error e -> "error: " + e',
];

const TTT = [
  'let lines = [',
  '    [0; 1; 2]; [3; 4; 5]; [6; 7; 8]',
  '    [0; 3; 6]; [1; 4; 7]; [2; 5; 8]',
  '    [0; 4; 8]; [2; 4; 6] ]',
  '',
  'let winner (board: string) =',
  '    lines',
  '    |> List.tryPick (fun line ->',
  '        match line |> List.map (fun i -> board.[i]) with',
  '        | [a; b; c] when a <> \'.\' && a = b && b = c -> Some a',
  '        | _ -> None)',
  '',
  'let report b = match winner b with Some c -> printfn "%c wins" c | None -> printfn "no winner"',
];

const ROOMS = [
  'type Room = { Name: string; Exits: Map<string, string> }',
  '',
  'let rooms =',
  '    Map.ofList [',
  '        "hall", { Name = "Hall"; Exits = Map.ofList [ ("north", "library"); ("east", "kitchen") ] }',
  '        "library", { Name = "Library"; Exits = Map.ofList [ ("south", "hall") ] }',
  '        "kitchen", { Name = "Kitchen"; Exits = Map.ofList [ ("west", "hall") ] } ]',
  '',
  'let move current dir =',
  '    match rooms.[current].Exits |> Map.tryFind dir with',
  '    | Some next -> next',
  '    | None -> current',
];

const TOKENS = [
  'type Token =',
  '    | Num of int',
  '    | Op of char',
  '    | LParen',
  '    | RParen',
  '',
  'let tokenize (s: string) =',
  '    let rec go (cs: char list) =',
  '        match cs with',
  '        | [] -> []',
  '        | \' \' :: rest -> go rest',
  '        | \'(\' :: rest -> LParen :: go rest',
  '        | \')\' :: rest -> RParen :: go rest',
  '        | c :: _ when System.Char.IsDigit c ->',
  '            let digits = cs |> List.takeWhile System.Char.IsDigit',
  '            let n = digits |> List.map string |> String.concat "" |> int',
  '            Num n :: go (List.skip digits.Length cs)',
  '        | c :: rest -> Op c :: go rest',
  '    go (List.ofSeq s)',
];

const PARSER_HEAD = [
  '// expr   = term   ((+ | -) term)*',
  '// term   = factor ((* | /) factor)*',
  '// factor = number | ( expr )',
  'let rec expr tokens =',
  '    let v, rest = term tokens',
  '    exprTail v rest',
  'and exprTail acc tokens =',
  '    match tokens with',
  '    | Op \'+\' :: rest -> let v, r = term rest in exprTail (acc + v) r',
  '    | Op \'-\' :: rest -> let v, r = term rest in exprTail (acc - v) r',
  '    | _ -> acc, tokens',
  'and term tokens =',
  '    let v, rest = factor tokens',
  '    termTail v rest',
  'and termTail acc tokens =',
  '    match tokens with',
  '    | Op \'*\' :: rest -> let v, r = factor rest in termTail (acc * v) r',
  '    | Op \'/\' :: rest -> let v, r = factor rest in termTail (acc / v) r',
];

const PARSER_TAIL = [
  '    | _ -> acc, tokens',
  'and factor tokens =',
  '    match tokens with',
  '    | Num n :: rest -> n, rest',
  '    | LParen :: rest ->',
  '        let v, r = expr rest',
  '        match r with',
  '        | RParen :: r2 -> v, r2',
  '        | _ -> failwith "expected )"',
  '    | _ -> failwith "unexpected token"',
  '',
  'let calc s = tokenize s |> expr |> fst',
];

const CALC = [...TOKENS, '', ...PARSER_HEAD, ...PARSER_TAIL];

const MAZE = [
  'let shortest (maze: string[]) =',
  '    let h, w = maze.Length, maze.[0].Length',
  '    let at (r, c) = maze.[r].[c]',
  '    let start = [ for r in 0 .. h - 1 do for c in 0 .. w - 1 -> (r, c) ] |> List.find (fun p -> at p = \'S\')',
  '    let free (r, c) = r >= 0 && r < h && c >= 0 && c < w && maze.[r].[c] <> \'#\'',
  '    let rec bfs frontier seen steps =',
  '        if List.isEmpty frontier then None',
  '        elif frontier |> List.exists (fun p -> at p = \'E\') then Some steps',
  '        else',
  '            let next =',
  '                frontier',
  '                |> List.collect (fun (r, c) -> [ (r - 1, c); (r + 1, c); (r, c - 1); (r, c + 1) ])',
  '                |> List.filter (fun p -> free p && not (Set.contains p seen))',
  '                |> List.distinct',
  '            bfs next (Set.union seen (Set.ofList next)) (steps + 1)',
  '    bfs [ start ] (Set.singleton start) 0',
  '',
  'let report m = match shortest m with Some d -> printfn "%d steps" d | None -> printfn "no way"',
];

const SUDOKU = [
  'let groups (g: int[][]) =',
  '    let n = g.Length',
  '    let b = int (sqrt (float n))',
  '    let rows = [ for r in 0 .. n - 1 -> [ for c in 0 .. n - 1 -> g.[r].[c] ] ]',
  '    let cols = [ for c in 0 .. n - 1 -> [ for r in 0 .. n - 1 -> g.[r].[c] ] ]',
  '    let boxes =',
  '        [ for br in 0 .. b .. n - 1 do',
  '            for bc in 0 .. b .. n - 1 ->',
  '                [ for r in br .. br + b - 1 do',
  '                    for c in bc .. bc + b - 1 -> g.[r].[c] ] ]',
  '    rows, cols, boxes',
  '',
  'let valid (g: int[][]) =',
  '    let rows, cols, boxes = groups g',
  '    rows @ cols @ boxes |> List.forall (fun grp -> List.sort grp = [ 1 .. g.Length ])',
];

const GOOD = '[| [| 1; 2; 3; 4 |]; [| 3; 4; 1; 2 |]; [| 2; 1; 4; 3 |]; [| 4; 3; 2; 1 |] |]';
const LATIN = '[| [| 1; 2; 3; 4 |]; [| 2; 3; 4; 1 |]; [| 3; 4; 1; 2 |]; [| 4; 1; 2; 3 |] |]';

const MD = [
  'let (|Heading|_|) (line: string) =',
  '    let level = line |> Seq.takeWhile ((=) \'#\') |> Seq.length',
  '    if level > 0 && level <= 6 && line.Length > level && line.[level] = \' \' then',
  '        Some (level, line.Substring(level + 1))',
  '    else None',
  '',
  'let (|Bullet|_|) (line: string) =',
  '    if line.StartsWith "- " then Some (line.Substring 2) else None',
];

const MD_LINE = [
  'let convertLine line =',
  '    match line with',
  '    | Heading (n, text) -> sprintf "<h%d>%s</h%d>" n text n',
  '    | Bullet text -> sprintf "<li>%s</li>" text',
  '    | "" -> ""',
  '    | text -> sprintf "<p>%s</p>" text',
];

const BOWLING = [
  'let score (rolls: int list) =',
  '    let rec go frame rolls =',
  '        match frame, rolls with',
  '        | 10, _ -> 0',
  '        | _, 10 :: (a :: b :: _ as rest) -> 10 + a + b + go (frame + 1) rest',
  '        | _, x :: y :: (z :: _ as rest) when x + y = 10 -> 10 + z + go (frame + 1) rest',
  '        | _, x :: y :: rest -> x + y + go (frame + 1) rest',
  '        | _, [ x ] -> x',
  '        | _, [] -> 0',
  '    go 0 rolls',
];

export default [
  level('fs-91', 'Project: Todo List', 'Commands as data', [
    learn('Commands and a fold', 'Model each user action as a case of a union, write one `apply` function, and fold the commands over the state. The whole history becomes data.', L(...TODO, '', '[ Add "milk"; Add "eggs"; Complete 1 ]', '|> List.fold apply []', '|> List.iter (show >> printfn "%s")')),
    predict(L(...TODO, '', '[ Add "a"; Add "b"; Remove 1; Add "c" ]', '|> List.fold apply []', '|> List.iter (show >> printfn "%s")'), '2 [ ] b\n3 [ ] c', ['1 [ ] b\n2 [ ] c', '2 [ ] b\n2 [ ] c', '1 [ ] a\n2 [ ] b\n3 [ ] c'], 'New ids continue from the highest id still in the list.'),
    predict(L(...TODO, '', '[ Add "a"; Complete 1; Complete 1; Add "b" ]', '|> List.fold apply []', '|> List.filter (fun t -> t.Done)', '|> List.length', '|> printfn "%d"'), '1', ['2', '0', '3']),
    quiz('What is gained by making commands a union type?', 'Commands can be stored, replayed, logged or undone, and `apply` stays one tested function', ['Faster code', 'Less memory', 'Nothing'], 'The state is just a fold over the history.'),
    fill('Drop the todo with that id.', [...TODO_TYPES, '', 'let apply (todos: Todo list) cmd =', '    match cmd with', '    | Remove id -> todos |> List.___ (fun t -> t.Id <> id)', '    | _ -> todos', '', 'let start = [ { Id = 1; Text = "x"; Done = false } ]', 'printfn "%d" (apply start (Remove 1) |> List.length)'].join('\n'), ['filter'], 'It prints `0`.'),
    code({ prompt: 'Add an **`Edit of int * string`** command that changes a todo\'s text.', starter: ['type Todo = { Id: int; Text: string; Done: bool }', '', 'type Cmd =', '    | Add of string', '    | Complete of int', '    | Remove of int', '    | Edit of int * string', '', ...TODO_APPLY, '    | Edit _ -> todos', '', TODO_SHOW].join('\n'), harness: '[ Add "milk"; Edit (1, "oat milk"); Add "tea" ] |> List.fold apply [] |> List.iter (show >> printfn "%s")', expected: '1 [ ] oat milk\n2 [ ] tea', solution: ['type Todo = { Id: int; Text: string; Done: bool }', '', 'type Cmd =', '    | Add of string', '    | Complete of int', '    | Remove of int', '    | Edit of int * string', '', ...TODO_APPLY, '    | Edit (id, text) -> todos |> List.map (fun t -> if t.Id = id then { t with Text = text } else t)', '', TODO_SHOW].join('\n'), hint: 'Like Complete, but copy with `{ t with Text = text }`.' }),
  ]),

  level('fs-92', 'Project: Bank Ledger', 'Transactions with Result', [
    learn('Failing safely', 'Each transaction may fail. Folding with `Result.bind` applies them in order and stops at the first error.', L(...BANK, '', ...BANK_RUN, '', 'printfn "%s" (showR (run [ Deposit 100; Withdraw 30; Fee 2 ]))')),
    predict(L(...BANK, '', ...BANK_RUN, '', 'printfn "%s" (showR (run [ Deposit 50; Withdraw 80; Deposit 100 ]))'), 'error: cannot withdraw 80', ['balance 70', 'balance -30', 'error: bad deposit']),
    predict(L(...BANK, '', ...BANK_RUN, '', 'printfn "%s" (showR (run [ Deposit 20; Fee 5; Deposit 10 ]))'), 'balance 25', ['balance 30', 'balance 35', 'error: bad deposit']),
    quiz('Why fold with `Result.bind` rather than plain addition?', 'So the first failed transaction stops the rest, and its error is kept', ['To make it faster', 'Because ints cannot be folded', 'To sort the transactions'], 'After an Error, bind skips the remaining steps.'),
    predict(L(...BANK, '', ...BANK_RUN, '', 'printfn "%s" (showR (run []))'), 'balance 0', ['error: bad deposit', 'error', '0']),
    fill('Chain the next transaction.', [...BANK, '', 'let run txs = txs |> List.fold (fun acc tx -> acc |> Result.___ (fun b -> applyTx b tx)) (Ok 0)', '', 'match run [ Deposit 5 ] with', '| Ok b -> printfn "%d" b', '| Error e -> printfn "%s" e'].join('\n'), ['bind'], 'It prints `5`.'),
    code({ prompt: 'Write **`history`**: the balance after every transaction, or the first error.', starter: [...BANK, '', 'let history (txs: Tx list) : Result<int list, string> =', '    Ok []'].join('\n'), harness: 'for txs in [ [ Deposit 100; Withdraw 30; Fee 2 ]; [ Deposit 10; Withdraw 50 ] ] do\n    match history txs with\n    | Ok bs -> printfn "%A" bs\n    | Error e -> printfn "error: %s" e', expected: '[100; 70; 68]\nerror: cannot withdraw 50', solution: [...BANK, '', 'let history (txs: Tx list) : Result<int list, string> =', '    txs', '    |> List.fold (fun acc tx ->', '        acc |> Result.bind (fun (bs: int list) ->', '            let last = match bs with [] -> 0 | _ -> List.last bs', '            applyTx last tx |> Result.map (fun b -> bs @ [ b ]))) (Ok [])'].join('\n'), hint: 'The fold state is `Result<int list, string>`; apply each tx to the last balance and append.' }),
  ]),

  level('fs-93', 'Project: Tic-Tac-Toe', 'Checking a board', [
    learn('Lines to check', 'A board is a 9-character string, `.` for empty. There are 8 winning lines; `List.tryPick` returns the first line that has a winner.', L(...TTT, '', 'report "XXXOO...."')),
    predict(L(...TTT, '', 'report "XO.XO.X.."'), 'X wins', ['O wins', 'no winner', 'X wins\nO wins']),
    predict(L(...TTT, '', 'report "XOXOXOOXO"'), 'no winner', ['X wins', 'O wins', 'error']),
    quiz('What does `List.tryPick f xs` return?', 'The first `Some` that f produces, or None', ['All the Some values', 'The first item of xs', 'A bool'], 'It combines `tryFind` and `map`.'),
    learn('Whose turn?', 'X moves first, so it is X\'s turn when both have the same number of marks.', L('let nextPlayer (b: string) =', '    let count ch = b |> Seq.filter ((=) ch) |> Seq.length', '    if count \'X\' = count \'O\' then \'X\' else \'O\'', '', 'printfn "%c" (nextPlayer "X.O.X....")')),
    predict(L('let nextPlayer (b: string) =', '    let count ch = b |> Seq.filter ((=) ch) |> Seq.length', '    if count \'X\' = count \'O\' then \'X\' else \'O\'', '', 'printfn "%c" (nextPlayer "XO.......")'), 'X', ['O', '.', 'error']),
    fill('All three must match.', [...TTT.slice(0, 9), '        | [a; b; c] when a <> \'.\' && a = b && b ___ c -> Some a', ...TTT.slice(10), '', 'report "OOO......"'].join('\n'), ['='], 'It prints `O wins`.'),
    code({ prompt: 'Write **`winningMove board p`**: the first empty cell where player p would win immediately, or -1.', starter: [...TTT.slice(0, 11), '', 'let winningMove (board: string) (p: char) =', '    -1'].join('\n'), harness: 'printfn "%d" (winningMove "XX.OO...." \'X\')\nprintfn "%d" (winningMove "XX.OO...." \'O\')\nprintfn "%d" (winningMove "X........" \'O\')', expected: '2\n5\n-1', solution: [...TTT.slice(0, 11), '', 'let winningMove (board: string) (p: char) =', '    [ 0 .. 8 ]', '    |> List.tryFind (fun i ->', '        board.[i] = \'.\' && winner (board.Substring(0, i) + string p + board.Substring(i + 1)) = Some p)', '    |> Option.defaultValue (-1)'].join('\n'), hint: 'Try each empty cell: build the new board string and ask `winner`.' }),
  ]),

  level('fs-94', 'Project: Text Adventure', 'Rooms, exits and moves', [
    learn('A world as data', 'Rooms live in a Map by id; each room has a Map of exits. Moving is a lookup; an unknown direction leaves you where you are.', L(...ROOMS, '', 'let final = [ "north"; "south"; "east" ] |> List.fold move "hall"', 'printfn "%s" rooms.[final].Name')),
    predict(L(...ROOMS, '', 'let final = [ "north"; "north"; "south"; "east" ] |> List.fold move "hall"', 'printfn "%s" rooms.[final].Name'), 'Kitchen', ['Library', 'Hall', 'error']),
    predict(L(...ROOMS, '', '[ "east"; "west"; "up" ] |> List.scan move "hall" |> List.map (fun r -> rooms.[r].Name) |> printfn "%A"'), '["Hall"; "Kitchen"; "Hall"; "Hall"]', ['["Kitchen"; "Hall"; "Hall"]', '["Hall"; "Kitchen"; "Hall"]', '["Hall"; "Kitchen"; "Hall"; "Up"]']),
    quiz('Why store the exits in a Map?', 'Looking up a direction is direct, and unknown directions give None', ['Maps are mutable', 'Rooms need sorting', 'Lists cannot hold strings'], '`Map.tryFind dir` answers "can I go that way?".'),
    learn('Growing the state', 'A record can hold everything that changes: where you are and what you carry.', L('type State = { Room: string; Bag: string list }', '', 'let take item s = { s with Bag = item :: s.Bag }', 'let s = { Room = "hall"; Bag = [] } |> take "lamp" |> take "key"', 'printfn "%s has %A" s.Room s.Bag')),
    fill('Look up the exit.', [...ROOMS.slice(0, 8), 'let move current dir =', '    match rooms.[current].Exits |> Map.___ dir with', '    | Some next -> next', '    | None -> current', '', 'printfn "%s" (move "hall" "east")'].join('\n'), ['tryFind'], 'It prints `kitchen`.'),
    code({ prompt: 'Write **`describe roomId`**: `"<Name>. Exits: <dirs>"`, with the directions in Map order, joined by `", "`.', starter: [...ROOMS.slice(0, 7), '', 'let describe (roomId: string) =', '    ""'].join('\n'), harness: 'printfn "%s" (describe "hall")\nprintfn "%s" (describe "library")', expected: 'Hall. Exits: east, north\nLibrary. Exits: south', solution: [...ROOMS.slice(0, 7), '', 'let describe (roomId: string) =', '    let r = rooms.[roomId]', '    let exits = r.Exits |> Map.toList |> List.map fst |> String.concat ", "', '    sprintf "%s. Exits: %s" r.Name exits'].join('\n'), hint: '`Map.toList` gives the exits sorted by direction.' }),
  ]),

  level('fs-95', 'Project: Calculator', 'Tokenising and parsing', [
    learn('Tokens', 'First turn the text into tokens: numbers, operators and parentheses.', L(...TOKENS, '', 'printfn "%d" (tokenize "12 + (3*4)" |> List.length)')),
    learn('Recursive descent', 'The grammar has one function per precedence level: `term` handles `*` and `/` before `expr` sees `+` and `-`. Each function returns its value and the tokens it did not use.', L(...CALC, '', 'printfn "%d" (calc "2 * (3 + 4)")')),
    predict(L(...CALC, '', 'printfn "%d" (calc "2 + 3 * 4")'), '14', ['20', '24', '9']),
    predict(L(...CALC, '', 'printfn "%d" (calc "(2 + 3) * 4")'), '20', ['14', '24', '9']),
    predict(L(...CALC, '', 'printfn "%d" (calc "20 - 4 - 3")'), '13', ['19', '-13', '20'], 'The tail functions work left to right.'),
    quiz('Why does `2 + 3 * 4` give 14?', '`*` is handled in `term`, a level below `+`, so it binds tighter', ['The tokenizer sorts operators', 'Operations go right to left', 'By luck'], 'Precedence comes from the grammar\'s layers.'),
    fill('Multiply.', [...TOKENS, '', ...PARSER_HEAD.slice(0, 16), '    | Op \'*\' :: rest -> let v, r = factor rest in termTail (acc ___ v) r', ...PARSER_HEAD.slice(17), ...PARSER_TAIL, '', 'printfn "%d" (calc "6 * 7")'].join('\n'), ['*'], 'It prints `42`.'),
    code({ prompt: 'Add the remainder operator **`%`** at the same precedence as `*` and `/`.', starter: CALC.join('\n'), harness: 'printfn "%d" (calc "17 % 5 + 1")\nprintfn "%d" (calc "2 * 10 % 7")', expected: '3\n6', solution: [...TOKENS, '', ...PARSER_HEAD, '    | Op \'%\' :: rest -> let v, r = factor rest in termTail (acc % v) r', ...PARSER_TAIL].join('\n'), hint: 'One more case in `termTail`, just like `/`.' }),
  ]),

  level('fs-96', 'Project: Maze Solver', 'Breadth-first search on a grid', [
    learn('Layer by layer', 'Breadth-first search expands a whole layer of cells at a time, so the first layer that reaches the exit gives the shortest distance. A Set remembers the cells already seen.', L(...MAZE, '', 'report [|', '    "S.#....."', '    ".##.##.#"', '    "....#..E" |]')),
    predict(L(...MAZE, '', 'report [| "S.E" |]'), '2 steps', ['3 steps', '1 steps', 'no way']),
    predict(L(...MAZE, '', 'report [| "S#E" |]'), 'no way', ['2 steps', '1 steps', 'error']),
    predict(L(...MAZE, '', 'report [| "S.."; ".#."; "..E" |]'), '4 steps', ['2 steps', '6 steps', 'no way']),
    quiz('Why does breadth-first search find the shortest route?', 'It reaches every cell at distance 1 before any at distance 2, and so on', ['It tries the straightest path first', 'It always turns right', 'It does not; it finds any route'], 'The first time the exit appears is the earliest possible.'),
    fill('Skip cells already seen.', [...MAZE.slice(0, 12), '                |> List.filter (fun p -> free p && not (Set.___ p seen))', ...MAZE.slice(13), '', 'report [| "SE" |]'].join('\n'), ['contains'], 'It prints `1 steps`.'),
    code({ prompt: 'Write **`reachable maze`**: how many open cells (including S) can be reached from S.', starter: 'let reachable (maze: string[]) =\n    0', harness: 'printfn "%d" (reachable [| "S.#....."; ".##.##.#"; "....#..E" |])\nprintfn "%d" (reachable [| "S#." |])', expected: '17\n1', solution: 'let reachable (maze: string[]) =\n    let h, w = maze.Length, maze.[0].Length\n    let start = [ for r in 0 .. h - 1 do for c in 0 .. w - 1 -> (r, c) ] |> List.find (fun (r, c) -> maze.[r].[c] = \'S\')\n    let free (r, c) = r >= 0 && r < h && c >= 0 && c < w && maze.[r].[c] <> \'#\'\n    let rec flood frontier seen =\n        if List.isEmpty frontier then Set.count seen\n        else\n            let next =\n                frontier\n                |> List.collect (fun (r, c) -> [ (r - 1, c); (r + 1, c); (r, c - 1); (r, c + 1) ])\n                |> List.filter (fun p -> free p && not (Set.contains p seen))\n                |> List.distinct\n            flood next (Set.union seen (Set.ofList next))\n    flood [ start ] (Set.singleton start)', hint: 'The same layered search, but keep going until no new cells appear, then count the seen set.' }),
  ]),

  level('fs-97', 'Project: Sudoku Checker', 'Rows, columns and boxes', [
    learn('Groups', 'A filled Sudoku is valid when every row, column and box holds each number exactly once. Build all the groups, then check each one. This version works for 4×4 and 9×9 grids.', L(...SUDOKU, '', `printfn "%b" (valid ${GOOD})`)),
    predict(L(...SUDOKU, '', `printfn "%b" (valid ${GOOD})`), 'true', ['false', 'error', '4']),
    predict(L(...SUDOKU, '', `printfn "%b" (valid ${LATIN})`), 'false', ['true', 'error', '2'], 'Rows and columns are fine, but the top-left box has two 2s.'),
    quiz('How many groups does a 9×9 Sudoku have?', '27: 9 rows, 9 columns and 9 boxes', ['9', '18', '81'], 'Each must contain 1 to 9.'),
    predict(L(...SUDOKU, '', `let rows, cols, boxes = groups ${GOOD}`, 'printfn "%A" boxes.[1]'), '[3; 4; 1; 2]', ['[1; 2; 3; 4]', '[2; 1; 4; 3]', '[3; 4; 2; 1]']),
    fill('Every group must be 1..n.', [...SUDOKU.slice(0, 14), '    rows @ cols @ boxes |> List.forall (fun grp -> List.sort grp = [ 1 .. ___ ])', '', `printfn "%b" (valid ${GOOD})`].join('\n'), ['g.Length'], 'It prints `true`.'),
    code({ prompt: 'Write **`firstProblem g`**: `"row i"`, `"col i"` or `"box i"` (0-based) for the first invalid group, checking rows, then columns, then boxes; or `"ok"`.', starter: [...SUDOKU.slice(0, 11), '', 'let firstProblem (g: int[][]) =', '    "ok"'].join('\n'), harness: `printfn "%s" (firstProblem ${LATIN})\nprintfn "%s" (firstProblem [| [| 1; 2; 3; 4 |]; [| 3; 4; 1; 2 |]; [| 2; 1; 4; 3 |]; [| 4; 3; 1; 2 |] |])\nprintfn "%s" (firstProblem ${GOOD})`, expected: 'box 0\ncol 2\nok', solution: [...SUDOKU.slice(0, 11), '', 'let firstProblem (g: int[][]) =', '    let rows, cols, boxes = groups g', '    let bad grp = List.sort grp <> [ 1 .. g.Length ]', '    let check name gs = gs |> List.tryFindIndex bad |> Option.map (fun i -> sprintf "%s %d" name i)', '    check "row" rows', '    |> Option.orElse (check "col" cols)', '    |> Option.orElse (check "box" boxes)', '    |> Option.defaultValue "ok"'].join('\n'), hint: '`List.tryFindIndex` finds the first bad group; `Option.orElse` tries the next kind.' }),
  ]),

  level('fs-98', 'Project: Markdown to HTML', 'A tiny converter', [
    learn('Line types', 'Each kind of Markdown line gets an active pattern, and the converter becomes one readable match.', L(...MD, '', ...MD_LINE, '', 'for l in [ "# Title"; "- item"; "Some text" ] do printfn "%s" (convertLine l)')),
    predict(L(...MD, '', ...MD_LINE, '', 'printfn "%s" (convertLine "## Tools")'), '<h2>Tools</h2>', ['<h1>Tools</h1>', '<p>## Tools</p>', '<h2>## Tools</h2>']),
    predict(L(...MD, '', ...MD_LINE, '', 'printfn "%s" (convertLine "#hashtag")'), '<p>#hashtag</p>', ['<h1>hashtag</h1>', '<h1>#hashtag</h1>', '<li>hashtag</li>'], 'A heading needs a space after the #s.'),
    learn('Inline bold', 'Inline formatting is a job for a regex replacement; `$1` inserts the first group.', L('open System.Text.RegularExpressions', '', 'let bold (s: string) = Regex.Replace(s, @"\\*\\*(.+?)\\*\\*", "<b>$1</b>")', 'printfn "%s" (bold "**hi** there")')),
    predict(L('open System.Text.RegularExpressions', '', 'let bold (s: string) = Regex.Replace(s, @"\\*\\*(.+?)\\*\\*", "<b>$1</b>")', 'printfn "%s" (bold "a **big** deal")'), 'a <b>big</b> deal', ['a **big** deal', 'a <b>**big**</b> deal', '<b>a big deal</b>']),
    quiz('What does the `?` in `(.+?)` do?', 'Makes the match lazy, so it stops at the first closing `**`', ['Makes the group optional', 'Matches a question mark', 'Nothing'], 'Greedy `.+` would swallow everything up to the last `**`.'),
    fill('Bullets become list items.', [...MD, '', 'let convertLine line =', '    match line with', '    | ___ text -> sprintf "<li>%s</li>" text', '    | text -> text', '', 'printfn "%s" (convertLine "- tea")'].join('\n'), ['Bullet'], 'It prints `<li>tea</li>`.'),
    code({ prompt: 'Write **`convert md`**: convert every line, wrap runs of bullet lines in `<ul>` and `</ul>`, and skip empty lines.', starter: [...MD, '', 'let convert (md: string) : string list =', '    []'].join('\n'), harness: 'convert "# Shop\\n- milk\\n- eggs\\nDone" |> List.iter (printfn "%s")', expected: '<h1>Shop</h1>\n<ul>\n<li>milk</li>\n<li>eggs</li>\n</ul>\n<p>Done</p>', solution: [...MD, '', 'let convert (md: string) : string list =', '    let out = ResizeArray<string>()', '    let mutable inList = false', '    for line in md.Split(\'\\n\') do', '        match line with', '        | Bullet text ->', '            if not inList then', '                out.Add "<ul>"', '                inList <- true', '            out.Add(sprintf "<li>%s</li>" text)', '        | _ ->', '            if inList then', '                out.Add "</ul>"', '                inList <- false', '            match line with', '            | Heading (n, text) -> out.Add(sprintf "<h%d>%s</h%d>" n text n)', '            | "" -> ()', '            | text -> out.Add(sprintf "<p>%s</p>" text)', '    if inList then out.Add "</ul>"', '    List.ofSeq out'].join('\n'), hint: 'Track whether you are inside a list; open `<ul>` at the first bullet and close it at the first non-bullet (and at the end).' }),
  ]),

  level('fs-99', 'Project: Bowling Score', 'Patterns over a list of rolls', [
    learn('Scoring rules', 'Ten frames. A strike (10) scores 10 plus the next two rolls; a spare (two rolls making 10) scores 10 plus the next roll. List patterns express this directly.', L(...BOWLING, '', 'printfn "%d" (score (List.replicate 20 1))')),
    predict(L(...BOWLING, '', 'printfn "%d" (score ([10; 3; 4] @ List.replicate 16 0))'), '24', ['17', '14', '10']),
    predict(L(...BOWLING, '', 'printfn "%d" (score (List.replicate 12 10))'), '300', ['120', '100', '360'], 'The perfect game: twelve strikes.'),
    predict(L(...BOWLING, '', 'printfn "%d" (score ([5; 5; 3] @ List.replicate 17 0))'), '16', ['13', '10', '18']),
    quiz('In `10 :: (a :: b :: _ as rest)`, why is `rest` the whole `a :: b :: _`?', 'The bonus rolls a and b still count as the next frame\'s rolls', ['To skip two rolls', 'It is a syntax requirement', 'To end the game'], 'Bonus rolls are counted twice: once as bonus, once in their own frame.'),
    fill('A spare makes ten.', [...BOWLING.slice(0, 5), '        | _, x :: y :: (z :: _ as rest) when x + y = ___ -> 10 + z + go (frame + 1) rest', ...BOWLING.slice(6), '', 'printfn "%d" (score ([4; 6; 5] @ List.replicate 17 0))'].join('\n'), ['10'], 'It prints `20`.'),
    code({ prompt: 'Write **`frameScores rolls`**: the running total after each of the 10 frames.', starter: 'let frameScores (rolls: int list) : int list =\n    []', harness: 'printfn "%A" (frameScores ([10; 3; 4] @ List.replicate 16 0))', expected: '[17; 24; 24; 24; 24; 24; 24; 24; 24; 24]', solution: 'let frameScores (rolls: int list) : int list =\n    let rec go frame rolls =\n        match frame, rolls with\n        | 10, _ -> []\n        | _, 10 :: (a :: b :: _ as rest) -> (10 + a + b) :: go (frame + 1) rest\n        | _, x :: y :: (z :: _ as rest) when x + y = 10 -> (10 + z) :: go (frame + 1) rest\n        | _, x :: y :: rest -> (x + y) :: go (frame + 1) rest\n        | _, [ x ] -> [ x ]\n        | _, [] -> []\n    go 0 rolls |> List.scan (+) 0 |> List.tail', hint: 'Make `go` return each frame\'s score as a list, then a running sum with `List.scan`.' }),
  ]),

  level('fs-100', 'Final Boss: The Kraken King', 'Everything you have learned', [
    predict(L('type Shape = Circle of float | Square of float', '[ Circle 1.0; Square 2.0; Square 3.0 ]', '|> List.choose (function Square s -> Some (s * s) | _ -> None)', '|> List.sum', '|> printfn "%.0f"'), '13', ['16', '9', '5']),
    predict(L('let counter = ref 0', 'let tick () = counter.Value <- counter.Value + 1; counter.Value', '[ tick (); tick (); tick () ] |> List.sum |> printfn "%d"'), '6', ['3', '9', '1']),
    predict('Seq.unfold (fun (a, b) -> if a > 50 then None else Some (a, (b, a + b))) (1, 1) |> Seq.filter (fun x -> x % 2 = 0) |> Seq.toList |> printfn "%A"', '[2; 8; 34]', ['[2; 8; 34; 144]', '[1; 1; 3; 5; 13; 21]', '[2; 8]']),
    quiz('Which F# feature lets the compiler warn when you forget a case of a union?', 'Exhaustive pattern matching', ['Type inference', 'Units of measure', 'Computation expressions'], 'Add a case and every incomplete match is flagged.'),
    code({ prompt: 'Write **`rpn`** evaluating space-separated Reverse Polish notation with `+ - *`, returning `Result<int, string>`: `"stack underflow"`, `"bad token: …"` or `"leftover values"`.', starter: 'let rpn (s: string) : Result<int, string> =\n    Error "todo"', harness: 'for s in [ "3 4 + 2 *"; "1 +"; "1 2"; "2 x +" ] do\n    match rpn s with\n    | Ok v -> printfn "Ok %d" v\n    | Error e -> printfn "Error %s" e', expected: 'Ok 14\nError stack underflow\nError leftover values\nError bad token: x', solution: 'let rpn (s: string) : Result<int, string> =\n    let step acc (tok: string) =\n        acc\n        |> Result.bind (fun stack ->\n            match tok, stack with\n            | "+", y :: x :: rest -> Ok (x + y :: rest)\n            | "-", y :: x :: rest -> Ok (x - y :: rest)\n            | "*", y :: x :: rest -> Ok (x * y :: rest)\n            | ("+" | "-" | "*"), _ -> Error "stack underflow"\n            | t, _ when t <> "" && Seq.forall System.Char.IsDigit t -> Ok (int t :: stack)\n            | t, _ -> Error ("bad token: " + t))\n    match s.Split(\' \') |> Array.fold step (Ok []) with\n    | Ok [ v ] -> Ok v\n    | Ok [] -> Error "stack underflow"\n    | Ok _ -> Error "leftover values"\n    | Error e -> Error e', hint: 'Fold the tokens with a `Result<int list, string>` stack; match on (token, stack).' }),
    code({ prompt: 'Write **`toRoman n`** for 1–3999.', starter: 'let toRoman (n: int) =\n    ""', harness: 'for n in [ 3; 49; 1994; 2024 ] do printfn "%s" (toRoman n)', expected: 'III\nXLIX\nMCMXCIV\nMMXXIV', solution: 'let toRoman (n: int) =\n    let table =\n        [ (1000, "M"); (900, "CM"); (500, "D"); (400, "CD"); (100, "C"); (90, "XC")\n          (50, "L"); (40, "XL"); (10, "X"); (9, "IX"); (5, "V"); (4, "IV"); (1, "I") ]\n    let rec go n acc =\n        if n = 0 then acc\n        else\n            let (v, s) = table |> List.find (fun (v, _) -> v <= n)\n            go (n - v) (acc + s)\n    go n ""', hint: 'Greedy: repeatedly take the largest value that fits, including pairs like 900 = CM.' }),
    code({ prompt: 'Write **`balanced`**: are the brackets `()`, `[]` and `{}` in a string properly nested? Ignore other characters.', starter: 'let balanced (s: string) =\n    true', harness: 'for s in [ "{[()()]}"; "(]"; "(("; "a(b)c" ] do printfn "%b" (balanced s)', expected: 'true\nfalse\nfalse\ntrue', solution: 'let balanced (s: string) =\n    let pairs = Map.ofList [ (\')\', \'(\'); (\']\', \'[\'); (\'}\', \'{\') ]\n    let rec go stack chars =\n        match chars with\n        | [] -> List.isEmpty stack\n        | c :: rest when c = \'(\' || c = \'[\' || c = \'{\' -> go (c :: stack) rest\n        | c :: rest when pairs.ContainsKey c ->\n            match stack with\n            | top :: st when top = pairs.[c] -> go st rest\n            | _ -> false\n        | _ :: rest -> go stack rest\n    go [] (List.ofSeq s)', hint: 'Push openers on a list used as a stack; a closer must match the top.' }),
  ], true),
];
