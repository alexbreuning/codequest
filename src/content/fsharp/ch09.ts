// F# chapter 9: text processing and data wrangling.
import { L, code, fill, learn, level, predict, quiz } from '../helpers';

const RX = 'open System.Text.RegularExpressions';

const ITEM = [
  'type Item = { Name: string; Qty: int }',
  '',
  'let parseLine (line: string) =',
  '    match line.Split(\',\') with',
  '    | [| name; qty |] when qty.Trim() <> "" && Seq.forall System.Char.IsDigit (qty.Trim()) ->',
  '        Some { Name = name.Trim(); Qty = int (qty.Trim()) }',
  '    | _ -> None',
];

const SALES = [
  'type Sale = { Region: string; Product: string; Amount: int }',
  '',
  'let sales = [',
  '    { Region = "north"; Product = "tea"; Amount = 30 }',
  '    { Region = "south"; Product = "tea"; Amount = 20 }',
  '    { Region = "north"; Product = "cake"; Amount = 50 }',
  '    { Region = "south"; Product = "cake"; Amount = 10 } ]',
];

const SHOP = [
  'let customers = Map.ofList [ (1, "Ann"); (2, "Bob") ]',
  'let orders = [ (101, 1, 30); (102, 2, 15); (103, 1, 5); (104, 3, 9) ]',
];

const INI = [
  'let (|Section|_|) (line: string) =',
  '    if line.StartsWith "[" && line.EndsWith "]" then Some (line.Substring(1, line.Length - 2)) else None',
  '',
  'let (|Setting|_|) (line: string) =',
  '    match line.Split(\'=\') with',
  '    | [| k; v |] -> Some (k.Trim(), v.Trim())',
  '    | _ -> None',
];

const PLAYER = [
  'type Player = { Name: string; Level: int; Alive: bool }',
  '',
  'let toText p = sprintf "name=%s;level=%d;alive=%b" p.Name p.Level p.Alive',
  '',
  'let fromText (s: string) =',
  '    let fields =',
  '        s.Split(\';\')',
  '        |> Array.map (fun kv -> let parts = kv.Split(\'=\') in parts.[0], parts.[1])',
  '        |> Map.ofArray',
  '    { Name = fields.["name"]; Level = int fields.["level"]; Alive = fields.["alive"] = "true" }',
];

const SCORE = 'let parseScore (s: string) = match s.Trim() with "" | "n/a" -> None | t -> Some (int t)';

export default [
  level('fs-81', 'Parsing Text', 'From lines to data', [
    learn('Split and convert', 'Text data usually arrives as lines of fields. Split the lines, split the fields, trim, and convert.', L('let data = "ann,31\\nbob,25\\ncy,40"', 'let people =', '    data.Split(\'\\n\')', '    |> Array.map (fun line ->', '        let parts = line.Split(\',\')', '        (parts.[0], int parts.[1]))', 'for (name, age) in people do printfn "%s is %d" name age')),
    predict(L('let data = "ann,31\\nbob,25\\ncy,40"', 'data.Split(\'\\n\')', '|> Array.sumBy (fun line -> int (line.Split(\',\').[1]))', '|> printfn "%d"'), '96', ['3', '312540', '40']),
    predict('"  a , b ,c ".Split(\',\') |> Array.map (fun s -> s.Trim()) |> String.concat "|" |> printfn "%s"', 'a|b|c', ['  a | b |c ', 'a , b ,c', 'abc']),
    quiz('Why trim fields after splitting?', 'Spaces around the separators would otherwise stay in the values', ['Split fails without it', 'To convert to numbers', 'It removes empty lines'], '" b " is not equal to "b".'),
    learn('Skipping bad lines', 'Return an option from the line parser and keep the good ones with `List.choose`.', L(...ITEM, '', '["pen, 3"; "bad"; "pad,10"] |> List.choose parseLine |> List.iter (fun i -> printfn "%s %d" i.Name i.Qty)')),
    predict(L(...ITEM, '', '["pen, 3"; "bad"; "ink,x"; "pad,10"] |> List.choose parseLine |> List.sumBy (fun i -> i.Qty) |> printfn "%d"'), '13', ['3', '10', 'error']),
    predict('printfn "%d" ("a;b;;c".Split(\';\').Length)', '4', ['3', '5', '1'], 'The empty field between `;;` still counts.'),
    fill('Break the line at commas.', 'let line = "x,y,z"\nprintfn "%d" (line.___(\',\').Length)', ['Split'], 'It prints `3`.'),
    code({ prompt: 'Write **`parseScores`**: lines like `name:score` become (name, score) pairs, highest score first.', starter: 'let parseScores (text: string) : (string * int) list =\n    []', harness: 'parseScores "ann:7\\nbob:12\\ncy:9" |> List.iter (fun (n, s) -> printfn "%s %d" n s)', expected: 'bob 12\ncy 9\nann 7', solution: 'let parseScores (text: string) : (string * int) list =\n    text.Split(\'\\n\')\n    |> Array.map (fun line ->\n        let parts = line.Split(\':\')\n        (parts.[0], int parts.[1]))\n    |> List.ofArray\n    |> List.sortByDescending snd', hint: 'Split lines, split on `:`, convert, then `List.sortByDescending snd`.' }),
  ]),

  level('fs-82', 'Regular Expressions', 'Patterns in text', [
    learn('Regex', '`Regex` finds patterns in text. Write patterns in verbatim strings `@"…"` so backslashes stay as they are. Groups in parentheses capture parts of a match.', L(RX, '', 'printfn "%b" (Regex.IsMatch("order-123", @"\\d+"))', 'let m = Regex.Match("order-123", @"(\\w+)-(\\d+)")', 'printfn "%s %s" m.Groups.[1].Value m.Groups.[2].Value')),
    predict(L(RX, '', 'Regex.Matches("a1b22c333", @"\\d+") |> Seq.map (fun m -> m.Value) |> String.concat "," |> printfn "%s"'), '1,22,333', ['1,2,2,3,3,3', '123', 'a,b,c']),
    predict(L(RX, '', 'printfn "%s" (Regex.Replace("hello   world", @"\\s+", " "))'), 'hello world', ['hello   world', 'helloworld', 'hello_world']),
    quiz('What does the `@` in `@"\\d+"` do?', 'Makes a verbatim string, so the backslash is not an escape character', ['Marks a regex', 'Makes the string mutable', 'Nothing'], 'Without it you would write `"\\\\d+"`.'),
    predict(L(RX, '', 'printfn "%b %b" (Regex.IsMatch("abc", "^[a-z]+$")) (Regex.IsMatch("ab1", "^[a-z]+$"))'), 'true false', ['true true', 'false false', 'false true']),
    learn('Named groups', '`(?<name>…)` names a group, which reads better than numbers.', L(RX, '', 'let m = Regex.Match("Due 2024-07-15", @"(?<y>\\d{4})-(?<m>\\d\\d)-(?<d>\\d\\d)")', 'printfn "%s" m.Groups.["y"].Value')),
    predict(L(RX, '', 'let m = Regex.Match("Due 2024-07-15", @"(?<y>\\d{4})-(?<m>\\d\\d)-(?<d>\\d\\d)")', 'printfn "%s/%s" m.Groups.["d"].Value m.Groups.["m"].Value'), '15/07', ['07/15', '2024/07', '15/7']),
    fill('Does it contain a digit?', `${RX}\n\nprintfn "%b" (Regex.___("x9", @"\\d"))`, ['IsMatch'], 'It prints `true`.'),
    code({ prompt: 'Write **`hashtags`**: all the hashtags in a text, without the `#`.', starter: `${RX}\n\nlet hashtags (s: string) : string list =\n    []`, harness: 'hashtags "Loving #fsharp and #fable today #fp" |> printfn "%A"', expected: '["fsharp"; "fable"; "fp"]', solution: `${RX}\n\nlet hashtags (s: string) : string list =\n    Regex.Matches(s, @"#(\\w+)")\n    |> Seq.map (fun m -> m.Groups.[1].Value)\n    |> List.ofSeq`, hint: 'The pattern `#(\\w+)` captures the word after `#` in group 1.' }),
  ]),

  level('fs-83', 'Building Strings', 'StringBuilder and padding', [
    learn('StringBuilder', 'Joining strings with `+` in a loop creates a new string every time. A `StringBuilder` collects the pieces and builds the result once.', L('let sb = System.Text.StringBuilder()', 'for i in 1 .. 3 do', '    sb.Append(string i).Append(",") |> ignore', 'printfn "%s" (sb.ToString())')),
    predict(L('let sb = System.Text.StringBuilder()', 'for w in ["x"; "y"] do', '    sb.Append(w).Append(w) |> ignore', 'printfn "%s" (sb.ToString())'), 'xxyy', ['xy', 'xyxy', 'x\ny']),
    learn('Padding', '`PadLeft` and `PadRight` fill a string up to a width; `String.replicate` repeats a string.', L('printfn "[%s]" ("7".PadLeft(3, \'0\'))', 'printfn "[%s]" ("ab".PadRight(4, \'.\'))', 'printfn "%s" (String.replicate 3 "=")')),
    predict('printfn "[%s][%s]" ("7".PadLeft(3, \'0\')) ("ab".PadRight(4, \'.\'))', '[007][ab..]', ['[700][..ab]', '[7][ab]', '[007][..ab]']),
    predict('printfn "%s" (String.replicate 3 "ab")', 'ababab', ['ab3', 'aaabbb', 'ab ab ab']),
    quiz('Why use a StringBuilder in a long loop?', 'It avoids making a new string for every piece added', ['Strings cannot be joined otherwise', 'It sorts the pieces', 'It is required for printfn'], 'Strings are immutable, so `+` copies.'),
    predict('printfn "%s" (System.String.Join("-", ["a"; "b"; "c"]))', 'a-b-c', ['abc', 'a-b-c-', '["a"; "b"; "c"]']),
    fill('Pad with zeros.', 'printfn "%s" ("5".PadLeft(3, \'___\'))', ['0'], 'It prints `005`.'),
    code({ prompt: 'Write **`box text`**: put a frame around one line of text (see the expected output).', starter: 'let box (text: string) =\n    text', harness: 'printfn "%s" (box "hello")', expected: '+-------+\n| hello |\n+-------+', solution: 'let box (text: string) =\n    let line = "+" + String.replicate (text.Length + 2) "-" + "+"\n    String.concat "\\n" [ line; "| " + text + " |"; line ]', hint: 'The border has text length + 2 dashes between the plus signs.' }),
  ]),

  level('fs-84', 'Formatted Reports', 'Widths and alignment', [
    learn('Widths', 'A number in a format specifier sets a width: `%6s` right-aligns, `%-6s` left-aligns, `%6.2f` pads a float. (Below, spaces are shown as `.` so you can count them.)', L('let row name qty = (sprintf "%-6s|%4d|" name qty).Replace(\' \', \'.\')', 'printfn "%s" (row "tea" 3)', 'printfn "%s" (row "cake" 12)')),
    predict('printfn "%s" ((sprintf "%-6s|%4d|" "ab" 42).Replace(\' \', \'.\'))', 'ab....|..42|', ['....ab|42..|', 'ab|42|', 'ab..|..42|']),
    predict('printfn "%s" ((sprintf "%6.2f" 3.14159).Replace(\' \', \'.\'))', '..3.14', ['3.14..', '3.14159', '...3.1']),
    quiz('What does the `-` in `%-8s` do?', 'Left-aligns the text within the width', ['Makes the number negative', 'Removes spaces', 'Truncates the text'], 'Without it, text is right-aligned.'),
    learn('Widths from the data', 'Compute a column\'s width from its longest entry, then pad each value.', L('let names = ["a"; "bbb"; "cc"]', 'let w = names |> List.map String.length |> List.max', 'names |> List.iter (fun n -> printfn "%s|" (n.PadRight(w, \'.\')))')),
    predict('["a"; "bbb"] |> List.map (fun s -> s.PadRight(3, \'.\') + "|") |> String.concat " " |> printfn "%s"', 'a..| bbb|', ['..a| bbb|', 'a| bbb|', 'a..|bbb|']),
    fill('Zero-pad to three digits.', 'printfn "%s" (sprintf "%___d" 7)', ['03'], 'It prints `007`.'),
    code({ prompt: 'Write **`receipt`**: one line per item with the name left-aligned in 10 characters and the price right-aligned in 7 with 2 decimals, then a `TOTAL` line in the same format. (The test shows spaces as dots.)', starter: 'let receipt (items: (string * float) list) : string list =\n    []', harness: 'receipt [ ("tea", 2.5); ("cake", 3.75) ] |> List.iter (fun l -> printfn "%s" (l.Replace(\' \', \'.\')))', expected: 'tea..........2.50\ncake.........3.75\nTOTAL........6.25', solution: 'let receipt (items: (string * float) list) : string list =\n    let line (name: string) (price: float) = sprintf "%-10s%7.2f" name price\n    let total = items |> List.sumBy snd\n    (items |> List.map (fun (n, p) -> line n p)) @ [ line "TOTAL" total ]', hint: 'One helper using `sprintf "%-10s%7.2f"` for both the items and the total.' }),
  ]),

  level('fs-85', 'Aggregation', 'Grouping and summarising data', [
    learn('Totals by group', 'Group the rows by a key, then summarise each group: the same idea as SQL\'s GROUP BY.', L(...SALES, '', 'sales', '|> List.groupBy (fun s -> s.Region)', '|> List.map (fun (r, ss) -> r, List.sumBy (fun s -> s.Amount) ss)', '|> List.iter (fun (r, total) -> printfn "%s %d" r total)')),
    predict(L(...SALES, '', 'sales', '|> List.groupBy (fun s -> s.Product)', '|> List.map (fun (p, ss) -> p, List.sumBy (fun s -> s.Amount) ss)', '|> List.iter (fun (p, total) -> printfn "%s %d" p total)'), 'tea 50\ncake 60', ['cake 60\ntea 50', 'tea 30\ncake 50', 'north 80\nsouth 30']),
    predict(L(...SALES, '', 'sales |> List.averageBy (fun s -> float s.Amount) |> printfn "%.1f"'), '27.5', ['27', '110.0', '30.0']),
    predict(L(...SALES, '', 'let top = sales |> List.maxBy (fun s -> s.Amount)', 'printfn "%s %s" top.Region top.Product'), 'north cake', ['north tea', 'south cake', '50']),
    quiz('Why does `List.averageBy` need `float s.Amount`?', 'An average needs a fractional type, and F# never converts int to float on its own', ['Amounts are strings', 'Floats are faster', 'It does not'], 'Use `float` to convert.'),
    predict(L(...SALES, '', 'sales |> List.filter (fun s -> s.Amount >= 20) |> List.length |> printfn "%d"'), '3', ['2', '4', '100']),
    fill('Total of all amounts.', [...SALES, '', 'sales |> List.___ (fun s -> s.Amount) |> printfn "%d"'].join('\n'), ['sumBy'], 'It prints `110`.'),
    code({ prompt: 'Write **`bestRegion`**: the region with the highest total amount.', starter: 'type Sale = { Region: string; Product: string; Amount: int }\n\nlet bestRegion (sales: Sale list) =\n    ""', harness: 'printfn "%s" (bestRegion [\n    { Region = "east"; Product = "tea"; Amount = 30 }\n    { Region = "west"; Product = "tea"; Amount = 25 }\n    { Region = "west"; Product = "pie"; Amount = 10 } ])', expected: 'west', solution: 'type Sale = { Region: string; Product: string; Amount: int }\n\nlet bestRegion (sales: Sale list) =\n    sales\n    |> List.groupBy (fun s -> s.Region)\n    |> List.maxBy (fun (_, ss) -> List.sumBy (fun s -> s.Amount) ss)\n    |> fst', hint: 'groupBy region, then maxBy the sum of each group.' }),
  ]),

  level('fs-86', 'Joining Data', 'Combining tables by key', [
    learn('Lookups', 'To combine two tables, put one in a Map keyed by id and look the other one\'s keys up. Missing keys become a default.', L(...SHOP, '', 'for (id, cust, amount) in orders do', '    let name = customers |> Map.tryFind cust |> Option.defaultValue "?"', '    printfn "%d %s %d" id name amount')),
    predict(L(...SHOP, '', 'for (id, cust, amount) in orders do', '    let name = customers |> Map.tryFind cust |> Option.defaultValue "?"', '    printfn "%d %s %d" id name amount'), '101 Ann 30\n102 Bob 15\n103 Ann 5\n104 ? 9', ['101 Ann 30\n102 Bob 15\n103 Ann 5', '101 1 30\n102 2 15\n103 1 5\n104 3 9', '101 Ann 30\n102 Bob 15\n103 Ann 5\n104 Ann 9']),
    predict(L(...SHOP, '', 'orders', '|> List.choose (fun (_, c, _) -> Map.tryFind c customers)', '|> List.distinct', '|> printfn "%A"'), '["Ann"; "Bob"]', ['["Ann"; "Bob"; "Ann"]', '["Ann"; "Bob"; "?"]', '[1; 2]']),
    quiz('Why turn the customers into a Map first?', 'Looking up by key is fast, instead of searching the whole list for every order', ['Lists cannot hold tuples', 'Maps keep insertion order', 'To remove duplicates'], 'With many rows, a list search per row gets slow.'),
    learn('Totals per customer', 'Group, sum, then join in the names.', L(...SHOP, '', 'orders', '|> List.groupBy (fun (_, c, _) -> c)', '|> List.map (fun (c, os) -> (Map.tryFind c customers |> Option.defaultValue "?"), List.sumBy (fun (_, _, a) -> a) os)', '|> List.iter (fun (n, t) -> printfn "%s %d" n t)')),
    predict(L(...SHOP, '', 'orders', '|> List.groupBy (fun (_, c, _) -> c)', '|> List.map (fun (c, os) -> (Map.tryFind c customers |> Option.defaultValue "?"), List.sumBy (fun (_, _, a) -> a) os)', '|> List.iter (fun (n, t) -> printfn "%s %d" n t)'), 'Ann 35\nBob 15\n? 9', ['Ann 30\nBob 15\nAnn 5\n? 9', 'Ann 35\nBob 15', 'Bob 15\nAnn 35\n? 9']),
    fill('A default for unknown customers.', [...SHOP, '', 'customers |> Map.tryFind 9 |> Option.___ "?" |> printfn "%s"'].join('\n'), ['defaultValue'], 'It prints `?`.'),
    code({ prompt: 'Write **`ordersFor name`**: the ids of all orders placed by the customer with that name.', starter: [...SHOP, '', 'let ordersFor (name: string) : int list =', '    []'].join('\n'), harness: 'printfn "%A" (ordersFor "Ann")\nprintfn "%A" (ordersFor "Zed")', expected: '[101; 103]\n[]', solution: [...SHOP, '', 'let ordersFor (name: string) : int list =', '    orders', '    |> List.filter (fun (_, c, _) -> Map.tryFind c customers = Some name)', '    |> List.map (fun (id, _, _) -> id)'].join('\n'), hint: 'Keep the orders whose customer id maps to `Some name`.' }),
  ]),

  level('fs-87', 'A Config Parser', 'Active patterns for line formats', [
    learn('One pattern per line type', 'An INI file has `[section]` lines and `key = value` lines. A partial active pattern for each makes the parser read like the format.', L(...INI, '', 'let ini = "[server]\\nport = 8080\\nhost = local\\n[client]\\nretries = 3"', 'let mutable section = ""', 'for line in ini.Split(\'\\n\') do', '    match line.Trim() with', '    | "" -> ()', '    | Section s -> section <- s', '    | Setting (k, v) -> printfn "%s.%s=%s" section k v', '    | other -> printfn "?? %s" other')),
    predict(L(...INI, '', 'let ini = "[server]\\nport = 8080\\nhost = local\\n[client]\\nretries = 3"', 'let mutable section = ""', 'for line in ini.Split(\'\\n\') do', '    match line.Trim() with', '    | "" -> ()', '    | Section s -> section <- s', '    | Setting (k, v) -> printfn "%s.%s=%s" section k v', '    | other -> printfn "?? %s" other'), 'server.port=8080\nserver.host=local\nclient.retries=3', ['port=8080\nhost=local\nretries=3', 'server.port=8080\nclient.host=local\nclient.retries=3', 'server\nport\nhost\nclient\nretries']),
    predict(L(...INI, '', 'match "a = b = c" with', '| Setting (k, v) -> printfn "%s:%s" k v', '| _ -> printfn "bad"'), 'bad', ['a:b = c', 'a:b', 'a:c']),
    quiz('How would you add support for `; comment` lines?', 'Add a pattern for lines starting with `;` before the others', ['Change Split', 'Use a while loop', 'It cannot be done'], 'Each line format gets its own case.'),
    predict(L(...INI, '', 'match "[ x ]" with', '| Section s -> printfn "[%s]" (s.Trim())', '| _ -> ()'), '[x]', ['[ x ]', 'x', '']),
    fill('Switch section.', [...INI, '', 'let mutable section = "none"', 'match "[db]" with', '| ___ s -> section <- s', '| _ -> ()', 'printfn "%s" section'].join('\n'), ['Section'], 'It prints `db`.'),
    code({ prompt: 'Write **`parseIni`** returning a Map from `"section.key"` to value. Use a fold instead of a mutable variable.', starter: [...INI, '', 'let parseIni (text: string) : Map<string, string> =', '    Map.empty'].join('\n'), harness: 'let m = parseIni "[db]\\nuser = admin\\nport = 5432\\n\\n[app]\\nname = quest"\nprintfn "%s %s %s %d" m.["db.user"] m.["db.port"] m.["app.name"] m.Count', expected: 'admin 5432 quest 3', solution: [...INI, '', 'let parseIni (text: string) : Map<string, string> =', '    text.Split(\'\\n\')', '    |> Array.fold (fun (section, acc: Map<string, string>) line ->', '        match line.Trim() with', '        | Section s -> (s, acc)', '        | Setting (k, v) -> (section, acc |> Map.add (section + "." + k) v)', '        | _ -> (section, acc)) ("", Map.empty)', '    |> snd'].join('\n'), hint: 'The fold state is (current section, map so far).' }),
  ]),

  level('fs-88', 'Saving and Loading', 'Data to text and back', [
    learn('A simple format', 'To save a record, write each field as `key=value`; to load it, split the text back into a Map of fields.', L(...PLAYER, '', 'let p = { Name = "Zed"; Level = 3; Alive = true }', 'printfn "%s" (toText p)')),
    predict(L(...PLAYER, '', 'printfn "%s" (toText { Name = "Zed"; Level = 3; Alive = true })'), 'name=Zed;level=3;alive=true', ['Zed;3;true', 'name=Zed level=3 alive=true', '{ Name = "Zed"; Level = 3; Alive = true }']),
    predict(L(...PLAYER, '', 'let p = { Name = "Ivy"; Level = 7; Alive = false }', 'printfn "%b" (fromText (toText p) = p)'), 'true', ['false', 'error', 'Ivy']),
    quiz('What breaks this format?', 'A name that itself contains `;` or `=`', ['Long names', 'Numbers above 9', 'Nothing can break it'], 'Real formats escape or quote special characters.'),
    learn('Lists', 'A list can be stored as comma-separated values and read back with Split.', L('let xs = [3; 1; 2]', 'let text = xs |> List.map string |> String.concat ","', 'printfn "%s" text', 'let back = text.Split(\',\') |> Array.map int |> List.ofArray', 'printfn "%A" back')),
    predict('"3,1,2".Split(\',\') |> Array.map int |> Array.sum |> printfn "%d"', '6', ['312', '3', 'error']),
    fill('Compare the text with "true".', 'let fields = Map.ofList [ ("alive", "true") ]\nlet alive = fields.["alive"] ___ "true"\nprintfn "%b" alive', ['='], 'It prints `true`.'),
    code({ prompt: 'Write **`toCsvLine`**: join fields with commas, putting double quotes around any field that contains a comma.', starter: 'let toCsvLine (fields: string list) =\n    String.concat "," fields', harness: 'printfn "%s" (toCsvLine ["a"; "b,c"; "d"])\nprintfn "%s" (toCsvLine ["x"])', expected: 'a,"b,c",d\nx', solution: 'let toCsvLine (fields: string list) =\n    fields\n    |> List.map (fun f -> if f.Contains(",") then "\\"" + f + "\\"" else f)\n    |> String.concat ","', hint: 'Map each field first; `"\\""` is a string holding one double quote.' }),
  ]),

  level('fs-89', 'Cleaning Data', 'Messy input, tidy output', [
    learn('Normalise', 'Real data is messy: stray spaces, mixed case, duplicates and missing values. Clean it step by step.', L('let clean (s: string) =', '    s.Trim().ToLower().Split(\' \')', '    |> Array.filter (fun w -> w <> "")', '    |> String.concat " "', '', 'printfn "[%s]" (clean "  Hello   WORLD ")')),
    predict(L('let clean (s: string) =', '    s.Trim().ToLower().Split(\' \')', '    |> Array.filter (fun w -> w <> "")', '    |> String.concat " "', '', 'printfn "[%s]" (clean "  Big   Data  ")'), '[big data]', ['[Big Data]', '[big   data]', '[  big data  ]']),
    predict('["Tea"; "tea"; "Cake"; "TEA"] |> List.map (fun s -> s.ToLower()) |> List.distinct |> printfn "%A"', '["tea"; "cake"]', ['["Tea"; "Cake"]', '["tea"; "tea"; "cake"; "tea"]', '["cake"; "tea"]']),
    learn('Missing values', 'Parse blanks and placeholders like `n/a` as None, then keep only the real values.', L(SCORE, '', '["10"; ""; "n/a"; "20"] |> List.choose parseScore |> List.averageBy float |> printfn "%.1f"')),
    predict(L(SCORE, '', '["4"; "n/a"; "8"; "9"] |> List.choose parseScore |> List.averageBy float |> printfn "%.1f"'), '7.0', ['5.3', '21.0', '7']),
    quiz('Why skip missing scores instead of counting them as 0?', 'Zeros would drag the average down with values that were never measured', ['0 cannot be averaged', 'It is faster', 'Options cannot hold 0'], 'Missing is not the same as zero.'),
    predict('[5; 200; -3; 50] |> List.map (max 0 >> min 100) |> printfn "%A"', '[5; 100; 0; 50]', ['[5; 200; -3; 50]', '[0; 100; 0; 50]', '[5; 100; -3; 50]']),
    fill('Keep only the parsed values.', `${SCORE}\n\n["1"; ""; "3"] |> List.___ parseScore |> printfn "%A"`, ['choose'], 'It prints `[1; 3]`.'),
    code({ prompt: 'Write **`cleanNames`**: trim, drop empty entries, capitalise (first letter upper, rest lower), remove duplicates and sort.', starter: 'let cleanNames (raw: string list) : string list =\n    raw', harness: 'cleanNames ["  alice"; "BOB "; "Alice"; ""; "carol"] |> printfn "%A"', expected: '["Alice"; "Bob"; "Carol"]', solution: 'let cleanNames (raw: string list) : string list =\n    raw\n    |> List.map (fun s -> s.Trim())\n    |> List.filter (fun s -> s <> "")\n    |> List.map (fun s -> s.Substring(0, 1).ToUpper() + s.Substring(1).ToLower())\n    |> List.distinct\n    |> List.sort', hint: 'A pipeline of five steps: map, filter, map, distinct, sort.' }),
  ]),

  level('fs-90', 'Boss: The Data Hold', 'Parse, clean, group and report', [
    predict(L(RX, '', 'Regex.Matches("x=1, y=22", @"\\d+") |> Seq.sumBy (fun m -> int m.Value) |> printfn "%d"'), '23', ['122', '2', '3']),
    predict('printfn "%s" ((sprintf "%-4s|%3d" "ab" 5).Replace(\' \', \'.\'))', 'ab..|..5', ['..ab|5..', 'ab|5', 'ab..|5..']),
    predict('["b,2"; "a,1"; "b,3"] |> List.map (fun l -> let p = l.Split(\',\') in p.[0], int p.[1]) |> List.groupBy fst |> List.map (fun (k, xs) -> sprintf "%s%d" k (List.sumBy snd xs)) |> String.concat " " |> printfn "%s"', 'b5 a1', ['a1 b5', 'b2 a1 b3', 'b6']),
    quiz('Which tool fits "find every 5-digit postcode in a document"?', 'A regular expression', ['String.replicate', 'A StringBuilder', 'PadLeft'], '`\\d{5}` matches five digits.'),
    code({ prompt: 'Write **`levelCounts`**: count log lines by their first word and print them in the order ERROR, WARN, INFO as `LEVEL n` (0 if absent).', starter: 'let levelCounts (log: string) : string list =\n    []', harness: 'levelCounts "INFO start\\nWARN disk\\nERROR crash\\nINFO done\\nERROR again" |> List.iter (printfn "%s")', expected: 'ERROR 2\nWARN 1\nINFO 2', solution: 'let levelCounts (log: string) : string list =\n    let counts =\n        log.Split(\'\\n\')\n        |> Array.map (fun l -> l.Split(\' \').[0])\n        |> Array.countBy id\n        |> Map.ofArray\n    [ "ERROR"; "WARN"; "INFO" ]\n    |> List.map (fun lvl -> sprintf "%s %d" lvl (counts |> Map.tryFind lvl |> Option.defaultValue 0))', hint: 'countBy the first word into a Map, then look up the three levels in order.' }),
    code({ prompt: 'Write **`csvSum csv column`**: the sum of a named numeric column in CSV text with a header line.', starter: 'let csvSum (csv: string) (column: string) =\n    0', harness: 'let csv = "name,qty,price\\npen,3,2\\npad,10,5\\nink,2,7"\nprintfn "%d %d" (csvSum csv "qty") (csvSum csv "price")', expected: '15 14', solution: 'let csvSum (csv: string) (column: string) =\n    let lines = csv.Split(\'\\n\')\n    let idx = lines.[0].Split(\',\') |> Array.findIndex ((=) column)\n    lines.[1..] |> Array.sumBy (fun l -> int (l.Split(\',\').[idx]))', hint: 'Find the column index in the header, then sum that field of every other line.' }),
    code({ prompt: 'Write **`topWords n text`**: the n most frequent words (lower-cased, letters only, found with a regex), most frequent first, ties in alphabetical order, as `"word count"`.', starter: `${RX}\n\nlet topWords (n: int) (text: string) : string list =\n    []`, harness: 'topWords 2 "The cat and the hat. The END and the start" |> List.iter (printfn "%s")', expected: 'the 4\nand 2', solution: `${RX}\n\nlet topWords (n: int) (text: string) : string list =\n    Regex.Matches(text.ToLower(), @"[a-z]+")\n    |> Seq.map (fun m -> m.Value)\n    |> Seq.countBy id\n    |> Seq.sortBy (fun (w, c) -> (-c, w))\n    |> Seq.truncate n\n    |> Seq.map (fun (w, c) -> sprintf "%s %d" w c)\n    |> List.ofSeq`, hint: 'countBy, then sort by `(-count, word)` and take n.' }),
  ], true),
];
