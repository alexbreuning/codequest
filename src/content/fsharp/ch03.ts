// F# chapter 3: the List, Map, Set and Seq modules.
import { L, code, fill, learn, level, predict, quiz } from '../helpers';

export default [
  level('fs-21', 'List Module I', 'map, mapi, filter, choose, collect', [
    learn('Transforming lists', '`List.map` changes every item, `List.mapi` also passes the index, and `List.filter` keeps the items that pass a test.', L('[10; 20; 30] |> List.mapi (fun i x -> i + x) |> printfn "%A"', '[1..6] |> List.filter (fun x -> x > 3) |> printfn "%A"')),
    predict('[10; 20; 30] |> List.mapi (fun i x -> i + x) |> printfn "%A"', '[10; 21; 32]', ['[11; 22; 33]', '[0; 1; 2]', '[10; 20; 30]'], 'The index starts at 0.'),
    predict('[1..6] |> List.filter (fun x -> x % 2 = 1) |> List.map (fun x -> x * x) |> printfn "%A"', '[1; 9; 25]', ['[4; 16; 36]', '[1; 3; 5]', '35']),
    learn('choose and collect', '`List.choose` maps with a function that returns an option and keeps only the `Some` values. `List.collect` maps each item to a list and joins the lists.', L('[1; 2; 3; 4] |> List.choose (fun x -> if x > 2 then Some (x * 10) else None) |> printfn "%A"', '[1; 2] |> List.collect (fun x -> [x; x * 100]) |> printfn "%A"')),
    predict('[1; 2; 3; 4] |> List.choose (fun x -> if x > 2 then Some (x * 10) else None) |> printfn "%A"', '[30; 40]', ['[3; 4]', '[None; None; 30; 40]', '[10; 20; 30; 40]']),
    predict('[1; 2; 3] |> List.collect (fun x -> [x; x]) |> printfn "%A"', '[1; 1; 2; 2; 3; 3]', ['[1; 2; 3; 1; 2; 3]', '[[1; 1]; [2; 2]; [3; 3]]', '[2; 4; 6]']),
    quiz('`List.collect f xs` is the same as…', '`xs |> List.map f |> List.concat`', ['`List.filter f xs`', '`List.map f xs`', '`List.fold f xs`'], 'Map to lists, then flatten.'),
    fill('Number the items.', '["a"; "b"] |> List.___ (fun i s -> sprintf "%d:%s" i s) |> String.concat " " |> printfn "%s"', ['mapi'], 'It prints `0:a 1:b`.'),
    code({ prompt: 'Write **`doubleEvens`**: keep the even numbers and double them, in one `List.choose`.', starter: 'let doubleEvens (xs: int list) : int list =\n    xs', harness: 'printfn "%A" (doubleEvens [1..6])', expected: '[4; 8; 12]', solution: 'let doubleEvens (xs: int list) : int list =\n    xs |> List.choose (fun x -> if x % 2 = 0 then Some (x * 2) else None)', hint: 'Return `Some (x * 2)` for even x and `None` otherwise.' }),
  ]),

  level('fs-22', 'List Module II', 'Sorting and aggregates', [
    learn('By a key', 'Many functions take a **key** function: `sortBy`, `sumBy`, `maxBy`, `minBy`. `distinct` removes repeats, keeping the first.', L('let words = ["kiwi"; "fig"; "banana"]', 'words |> List.sortBy (fun w -> w.Length) |> printfn "%A"', 'words |> List.sumBy (fun w -> w.Length) |> printfn "%d"', 'words |> List.maxBy (fun w -> w.Length) |> printfn "%s"')),
    predict('["kiwi"; "fig"; "banana"] |> List.sortBy (fun w -> w.Length) |> printfn "%A"', '["fig"; "kiwi"; "banana"]', ['["banana"; "fig"; "kiwi"]', '["banana"; "kiwi"; "fig"]', '[3; 4; 6]']),
    predict('[3; 1; 3; 2; 1] |> List.distinct |> printfn "%A"', '[3; 1; 2]', ['[1; 2; 3]', '[2]', '[3; 1; 2; 1]']),
    predict('["ab"; "cde"; "f"] |> List.sumBy (fun s -> s.Length) |> printfn "%d"', '6', ['3', 'abcdef', '"abcdef"']),
    quiz('What does `List.maxBy (fun w -> w.Length) words` return?', 'The longest word itself', ['The length of the longest word', 'The index of the longest word', 'A sorted list'], 'The key is only used for comparing.'),
    predict('[5; 3; 8] |> List.sortDescending |> printfn "%A"', '[8; 5; 3]', ['[3; 5; 8]', '[8; 3; 5]', '8']),
    fill('Find the shortest string.', '["bb"; "a"; "ccc"] |> List.___ (fun s -> s.Length) |> printfn "%s"', ['minBy'], 'It prints `a`.'),
    code({ prompt: 'Write **`cheapest`**: the name of the cheapest item in a list of (name, price) pairs.', starter: 'let cheapest (items: (string * float) list) =\n    ""', harness: 'printfn "%s" (cheapest [("tea", 2.5); ("cake", 3.0); ("water", 1.0)])', expected: 'water', solution: 'let cheapest (items: (string * float) list) =\n    items |> List.minBy snd |> fst', hint: '`List.minBy snd` finds the pair; `fst` takes its name.' }),
  ]),

  level('fs-23', 'Slicing and Pairing', 'take, skip, pairwise, zip', [
    learn('Pieces of a list', '`take`/`skip` cut a list; `truncate` is a take that does not fail on short lists. `pairwise` gives neighbouring pairs, `chunkBySize` fixed-size pieces and `windowed` sliding windows.', L('[1..10] |> List.skip 3 |> List.take 2 |> printfn "%A"', '[1..7] |> List.chunkBySize 3 |> List.map List.sum |> printfn "%A"')),
    predict('[1..10] |> List.skip 3 |> List.take 2 |> printfn "%A"', '[4; 5]', ['[3; 4]', '[1; 2; 3; 4; 5]', '[4; 5; 6]']),
    predict('[1; 4; 9; 16] |> List.pairwise |> List.map (fun (a, b) -> b - a) |> printfn "%A"', '[3; 5; 7]', ['[1; 4; 9]', '[-3; -5; -7]', '[5; 13; 25]']),
    predict('[1..7] |> List.chunkBySize 3 |> List.map List.sum |> printfn "%A"', '[6; 15; 7]', ['[6; 15]', '[6; 9; 12; 15; 18]', '[3; 3; 1]']),
    quiz('What does `List.take 5 [1; 2]` do?', 'It throws an exception, because the list is too short', ['It returns `[1; 2]`', 'It pads with zeros', 'It returns an empty list'], 'Use `List.truncate` when the list may be short.'),
    learn('zip', '`List.zip` pairs up two lists of the same length; `List.unzip` splits a list of pairs.', L('List.zip [1; 2; 3] ["a"; "b"; "c"]', '|> List.iter (fun (n, s) -> printfn "%d=%s" n s)')),
    predict('List.zip [1; 2; 3] ["a"; "b"; "c"] |> List.map (fun (n, s) -> sprintf "%s%d" s n) |> printfn "%A"', '["a1"; "b2"; "c3"]', ['["1a"; "2b"; "3c"]', '[1; 2; 3]', '["a"; "b"; "c"]']),
    predict('[1..5] |> List.windowed 3 |> List.map List.sum |> printfn "%A"', '[6; 9; 12]', ['[6; 15]', '[1; 3; 6; 10; 15]', '[3; 4; 5]']),
    fill('Take up to 5 items without failing.', '[1; 2; 3] |> List.___ 5 |> printfn "%A"', ['truncate'], 'It prints `[1; 2; 3]`.'),
    code({ prompt: 'Write **`rises`**: how many times a number is bigger than the one before it.', starter: 'let rises (xs: int list) =\n    0', harness: 'printfn "%d" (rises [1; 3; 2; 5; 6])\nprintfn "%d" (rises [5; 4; 3])', expected: '3\n0', solution: 'let rises (xs: int list) =\n    xs |> List.pairwise |> List.filter (fun (a, b) -> b > a) |> List.length', hint: '`List.pairwise`, keep the rising pairs, count them.' }),
  ]),

  level('fs-24', 'Searching', 'find, tryFind, exists, partition', [
    learn('Finding things', '`List.find` returns the first match and throws if there is none. `List.tryFind` returns an option instead. `exists` and `forall` answer yes/no questions.', L('[3; 8; 11; 4] |> List.find (fun x -> x > 5) |> printfn "%d"', 'printfn "%b" (List.exists (fun x -> x > 10) [3; 8; 11])')),
    predict('[3; 8; 11; 4] |> List.find (fun x -> x > 5) |> printfn "%d"', '8', ['11', '[8; 11]', '1']),
    predict(L('match [1; 3; 5] |> List.tryFind (fun x -> x % 2 = 0) with', '| Some x -> printfn "found %d" x', '| None -> printfn "none"'), 'none', ['found 0', 'found 1', 'error']),
    predict('printfn "%b %b" (List.exists (fun x -> x > 4) [1; 5]) (List.forall (fun x -> x > 4) [1; 5])', 'true false', ['false true', 'true true', 'false false']),
    quiz('When should you use `tryFind` instead of `find`?', 'When there might be no match', ['When the list is sorted', 'When you want all the matches', 'Never; they are the same'], '`find` throws an exception if nothing matches.'),
    learn('partition', '`List.partition` splits a list in two: the items that pass and the items that fail.', L('let (small, big) = [1; 9; 2; 8] |> List.partition (fun x -> x < 5)', 'printfn "%A %A" small big')),
    predict(L('let (small, big) = [1; 9; 2; 8] |> List.partition (fun x -> x < 5)', 'printfn "%A" big'), '[9; 8]', ['[1; 2]', '[8; 9]', '[1; 9; 2; 8]']),
    predict('[10; 20; 30] |> List.findIndex (fun x -> x = 20) |> printfn "%d"', '1', ['2', '20', '0']),
    fill('Find safely, with a default.', '[1; 2] |> List.___ (fun x -> x > 100) |> Option.defaultValue 0 |> printfn "%d"', ['tryFind'], 'It prints `0`.'),
    code({ prompt: 'Write **`firstLong minLen words`**: the first word with at least minLen letters, or `"none"`.', starter: 'let firstLong (minLen: int) (words: string list) =\n    "none"', harness: 'printfn "%s" (firstLong 5 ["a"; "house"; "garden"])\nprintfn "%s" (firstLong 10 ["a"; "house"])', expected: 'house\nnone', solution: 'let firstLong (minLen: int) (words: string list) =\n    words\n    |> List.tryFind (fun w -> w.Length >= minLen)\n    |> Option.defaultValue "none"', hint: '`List.tryFind`, then `Option.defaultValue "none"`.' }),
  ]),

  level('fs-25', 'Folding and Scanning', 'fold, reduce, scan, foldBack', [
    learn('Accumulating', '`List.fold f start xs` threads a state through the list. `List.reduce` uses the first item as the start. `List.scan` is a fold that keeps every intermediate state.', L('[1; 2; 3; 4] |> List.fold (fun acc x -> acc + x * x) 0 |> printfn "%d"', '[1; 2; 3] |> List.scan (+) 0 |> printfn "%A"')),
    predict('[1; 2; 3; 4] |> List.fold (fun acc x -> acc * x) 1 |> printfn "%d"', '24', ['10', '0', '[1; 2; 6; 24]']),
    predict('[1; 2; 3] |> List.scan (+) 0 |> printfn "%A"', '[0; 1; 3; 6]', ['[1; 3; 6]', '6', '[0; 1; 2; 3]']),
    predict('["a"; "b"; "c"] |> List.reduce (fun acc s -> acc + s) |> printfn "%s"', 'abc', ['cba', 'a', '["abc"]']),
    quiz('What does `List.reduce` do with an empty list?', 'It throws an exception: there is no first item to start from', ['It returns 0', 'It returns an empty list', 'It returns None'], 'Use `fold` when the list can be empty.'),
    learn('Direction', '`fold` goes left to right, `foldBack` right to left. Consing in a `fold` reverses the list; in a `foldBack` it keeps the order.', L('List.fold (fun acc x -> x :: acc) [] [1; 2; 3] |> printfn "%A"', 'List.foldBack (fun x acc -> x :: acc) [1; 2; 3] [] |> printfn "%A"')),
    predict('List.fold (fun acc x -> x :: acc) [] [1; 2; 3] |> printfn "%A"', '[3; 2; 1]', ['[1; 2; 3]', '[]', '6']),
    fill('A running maximum.', '[3; 1; 4; 1; 5] |> List.___ max 0 |> printfn "%A"', ['scan'], 'It prints `[0; 3; 3; 4; 4; 5]`.'),
    code({ prompt: 'Write **`history start txs`**: the balance after each transaction, starting with the start balance.', starter: 'let history (start: int) (txs: int list) : int list =\n    []', harness: 'printfn "%A" (history 100 [20; -50; 10])', expected: '[100; 120; 70; 80]', solution: 'let history (start: int) (txs: int list) : int list =\n    List.scan (+) start txs', hint: 'That is exactly what `List.scan` produces.' }),
  ]),

  level('fs-26', 'Maps', 'Immutable dictionaries', [
    learn('Map', 'A `Map` links keys to values and keeps the keys sorted. Like lists, maps never change: `Map.add` returns a new map.', L('let ages = Map.ofList [("ann", 31); ("bob", 25)]', 'printfn "%d" (Map.find "ann" ages)', 'let more = ages |> Map.add "cy" 40', 'printfn "%d %d" ages.Count more.Count')),
    predict(L('let m = Map.ofList [("a", 1); ("b", 2)]', 'printfn "%d" (m.["b"] + m.["a"])'), '3', ['12', '"ba"', 'error']),
    predict(L('let m = Map.ofList [("x", 1)] |> Map.add "x" 5', 'printfn "%d" m.["x"]'), '5', ['1', '6', 'error'], 'Adding an existing key replaces its value.'),
    predict(L('let m = Map.ofList [("a", 1)]', 'match Map.tryFind "z" m with', '| Some v -> printfn "%d" v', '| None -> printfn "missing"'), 'missing', ['0', 'error', '1']),
    quiz('What does `Map.add k v m` do to m?', 'Nothing: it returns a new map, and m is unchanged', ['It changes m in place', 'It fails if k exists', 'It returns unit'], 'Maps are immutable.'),
    learn('Walking a map', '`Map.iter` and `Map.toList` visit the entries in key order.', L('Map.ofList [("pear", 3); ("apple", 5)]', '|> Map.iter (fun k v -> printfn "%s %d" k v)')),
    predict('Map.ofList [("pear", 3); ("apple", 5)] |> Map.iter (fun k v -> printfn "%s %d" k v)', 'apple 5\npear 3', ['pear 3\napple 5', 'apple 3\npear 5', '2']),
    fill('Is the key there?', 'let m = Map.ofList [("a", 1)]\nprintfn "%b" (Map.___ "a" m)', ['containsKey'], 'It prints `true`.'),
    code({ prompt: 'Write **`restock inv item n`**: add n to the item\'s count, or add the item with count n.', starter: 'let restock (inv: Map<string, int>) (item: string) (n: int) =\n    inv', harness: 'let inv = Map.ofList [("nut", 3)]\nrestock (restock inv "nut" 2) "bolt" 4 |> Map.iter (fun k v -> printfn "%s %d" k v)', expected: 'bolt 4\nnut 5', solution: 'let restock (inv: Map<string, int>) (item: string) (n: int) =\n    let have = inv |> Map.tryFind item |> Option.defaultValue 0\n    inv |> Map.add item (have + n)', hint: 'Look up the current count with a default of 0, then `Map.add` the new total.' }),
  ]),

  level('fs-27', 'Sets', 'Unique, sorted collections', [
    learn('Set', 'A `Set` holds each value at most once, in sorted order. It answers "is x in here?" quickly and supports union, intersection and difference.', L('let s = Set.ofList [3; 1; 3; 2]', 'printfn "%d %b" s.Count (Set.contains 2 s)', 's |> Set.toList |> printfn "%A"')),
    predict('Set.ofList [3; 1; 3; 2] |> Set.toList |> printfn "%A"', '[1; 2; 3]', ['[3; 1; 3; 2]', '[3; 1; 2]', '3']),
    predict(L('let a = Set.ofList [1; 2; 3]', 'let b = Set.ofList [2; 3; 4]', 'Set.intersect a b |> Set.toList |> printfn "%A"'), '[2; 3]', ['[1; 2; 3; 4]', '[1; 4]', '[1]']),
    predict(L('let a = Set.ofList [1; 2; 3]', 'let b = Set.ofList [2; 3; 4]', 'Set.difference a b |> Set.toList |> printfn "%A"'), '[1]', ['[4]', '[1; 4]', '[2; 3]']),
    predict(L('let a = Set.ofList [1; 2; 3]', 'let b = Set.ofList [2; 3; 4]', 'printfn "%d" (Set.union a b |> Set.count)'), '4', ['6', '2', '7']),
    quiz('Why use a Set instead of a list to track visited places?', 'No duplicates, and checking membership is fast', ['Sets keep insertion order', 'Sets can be changed in place', 'Lists cannot hold strings'], '`Set.contains` does not scan every item.'),
    fill('Membership test.', 'let s = Set.ofList [1; 2; 3]\nprintfn "%b" (Set.___ 2 s)', ['contains'], 'It prints `true`.'),
    code({ prompt: 'Write **`commonLetters a b`**: the letters that appear in both words, sorted, as a string.', starter: 'let commonLetters (a: string) (b: string) =\n    ""', harness: 'printfn "%s" (commonLetters "hello" "world")\nprintfn "%s" (commonLetters "apple" "plum")', expected: 'lo\nlp', solution: 'let commonLetters (a: string) (b: string) =\n    Set.intersect (Set.ofSeq a) (Set.ofSeq b)\n    |> Seq.map string\n    |> String.concat ""', hint: 'A string is a sequence of chars, so `Set.ofSeq` works on it.' }),
  ]),

  level('fs-28', 'Seq and Strings', 'Strings are sequences of chars', [
    learn('Strings as sequences', 'A string is a `seq<char>`, so every Seq function works on it. The `String` module has `String.map` and `String.filter` that return strings.', L('"banana" |> Seq.filter (fun c -> c = \'a\') |> Seq.length |> printfn "%d"', '"abc" |> String.map System.Char.ToUpper |> printfn "%s"')),
    predict('"banana" |> Seq.filter (fun c -> c = \'a\') |> Seq.length |> printfn "%d"', '3', ['2', '6', '"aaa"']),
    predict('"a1b2c3" |> String.filter System.Char.IsDigit |> printfn "%s"', '123', ['abc', '6', 'a1b2c3']),
    quiz('Do Seq functions work on lists and arrays too?', 'Yes: lists, arrays and strings are all sequences', ['No, only on seq values', 'Only on arrays', 'Only after Seq.ofList'], 'That is why `Seq.sum [1; 2]` works.'),
    learn('Back to a string', 'After a Seq operation you get a sequence of chars; turn each into a string and join them.', L('"stressed"', '|> Seq.rev', '|> Seq.map string', '|> String.concat ""', '|> printfn "%s"')),
    predict('"stressed" |> Seq.rev |> Seq.map string |> String.concat "" |> printfn "%s"', 'desserts', ['stressed', 'dessert', 'd e s s e r t s']),
    predict('[1; 2; 3] |> Seq.map (fun x -> x * 2) |> Seq.sum |> printfn "%d"', '12', ['6', '[2; 4; 6]', '246']),
    fill('Count the o\'s.', '"hello world" |> Seq.___ (fun c -> c = \'o\') |> Seq.length |> printfn "%d"', ['filter'], 'It prints `2`.'),
    code({ prompt: 'Write **`vowelCount`**: how many vowels (a, e, i, o, u, any case) a string has.', starter: 'let vowelCount (s: string) =\n    0', harness: 'printfn "%d" (vowelCount "Programming in F#")\nprintfn "%d" (vowelCount "AEIOU xyz")', expected: '4\n5', solution: 'let vowelCount (s: string) =\n    s.ToLower()\n    |> Seq.filter (fun c -> List.contains c [\'a\'; \'e\'; \'i\'; \'o\'; \'u\'])\n    |> Seq.length', hint: 'Lower-case first, then filter with `List.contains c [\'a\'; …]`.' }),
  ]),

  level('fs-29', 'Counting and Grouping', 'countBy and groupBy', [
    learn('countBy and groupBy', '`countBy key` gives (key, count) pairs; `groupBy key` gives (key, items) pairs. Keys appear in the order they are first seen.', L('let words = ["apple"; "avocado"; "banana"; "blueberry"; "cherry"]', 'words |> List.countBy (fun w -> w.[0]) |> List.iter (fun (c, n) -> printfn "%c %d" c n)')),
    predict('["a"; "b"; "a"; "c"; "a"] |> List.countBy id |> List.iter (fun (k, n) -> printfn "%s %d" k n)', 'a 3\nb 1\nc 1', ['a 1\nb 1\na 1\nc 1\na 1', 'a 3', 'c 1\nb 1\na 3']),
    predict('[1..10] |> List.groupBy (fun x -> x % 3) |> List.iter (fun (k, xs) -> printfn "%d: %A" k xs)', '1: [1; 4; 7; 10]\n2: [2; 5; 8]\n0: [3; 6; 9]', ['0: [3; 6; 9]\n1: [1; 4; 7; 10]\n2: [2; 5; 8]', '1: 4\n2: 3\n0: 3', '[1; 4; 7; 10]']),
    quiz('What does `List.countBy` return?', 'A list of (key, count) pairs', ['A Map', 'The number of distinct keys', 'A sorted list'], 'Turn it into a Map with `Map.ofList` if you need lookups.'),
    learn('Most common', 'Count, then pick the pair with the largest count.', L('"the cat the hat the end".Split(\' \')', '|> Array.countBy id', '|> Array.maxBy snd', '|> fun (w, n) -> printfn "%s x%d" w n')),
    predict('"the cat the hat the end".Split(\' \') |> Array.countBy id |> Array.maxBy snd |> fst |> printfn "%s"', 'the', ['cat', '3', 'end']),
    fill('How many different word lengths?', '["hi"; "yo"; "hey"] |> List.___ (fun (w: string) -> w.Length) |> List.length |> printfn "%d"', [['groupBy', 'countBy']], 'It prints `2`.'),
    code({ prompt: 'Write **`topLetter`**: the letter that appears most often in a string (ignore spaces).', starter: 'let topLetter (s: string) =\n    \' \'', harness: 'printfn "%c" (topLetter "banana bread")\nprintfn "%c" (topLetter "hello world")', expected: 'a\nl', solution: 'let topLetter (s: string) =\n    s.Replace(" ", "") |> Seq.countBy id |> Seq.maxBy snd |> fst', hint: 'Remove spaces, `Seq.countBy id`, then `Seq.maxBy snd`.' }),
  ]),

  level('fs-30', 'Boss: The Collection Kraken', 'Lists, maps, sets and sequences', [
    predict('[1..5] |> List.map (fun x -> x * x) |> List.filter (fun x -> x > 5) |> List.sum |> printfn "%d"', '50', ['55', '41', '9']),
    predict('Set.ofList ["b"; "a"; "b"] |> Set.count |> printfn "%d"', '2', ['3', '1', '["a"; "b"]']),
    predict('Map.ofList [(1, "one"); (2, "two")] |> Map.find 2 |> printfn "%s"', 'two', ['one', '2', 'error']),
    quiz('Which collection keeps unique keys, each with a value, in sorted order?', '`Map`', ['`Set`', '`list`', '`seq`'], 'A Set has keys only.'),
    code({ prompt: 'Write **`anagramGroups`**: group words made of the same letters, keeping only groups with more than one word.', starter: 'let anagramGroups (words: string list) : string list list =\n    []', harness: 'anagramGroups ["listen"; "silent"; "enlist"; "google"; "elgoog"; "cat"]\n|> List.iter (fun g -> printfn "%s" (String.concat "," g))', expected: 'listen,silent,enlist\ngoogle,elgoog', solution: 'let anagramGroups (words: string list) : string list list =\n    let key (w: string) = w |> Seq.sort |> Seq.map string |> String.concat ""\n    words\n    |> List.groupBy key\n    |> List.map snd\n    |> List.filter (fun g -> List.length g > 1)', hint: 'Group by the sorted letters of each word.' }),
    code({ prompt: 'Write **`secondLargest`**: the second largest **distinct** number.', starter: 'let secondLargest (xs: int list) =\n    0', harness: 'printfn "%d" (secondLargest [5; 1; 5; 3])\nprintfn "%d" (secondLargest [2; 9])', expected: '3\n2', solution: 'let secondLargest (xs: int list) =\n    xs |> List.distinct |> List.sortDescending |> List.item 1', hint: 'distinct, sortDescending, then the item at index 1.' }),
    code({ prompt: 'Write **`scoreboard`**: total points per player, highest total first.', starter: 'let scoreboard (games: (string * int) list) : (string * int) list =\n    []', harness: 'scoreboard [("ann", 3); ("bob", 5); ("ann", 4); ("cy", 1)]\n|> List.iter (fun (n, t) -> printfn "%s %d" n t)', expected: 'ann 7\nbob 5\ncy 1', solution: 'let scoreboard (games: (string * int) list) : (string * int) list =\n    games\n    |> List.groupBy fst\n    |> List.map (fun (name, gs) -> (name, List.sumBy snd gs))\n    |> List.sortByDescending snd', hint: 'groupBy the name, sum each group with `List.sumBy snd`, sort descending by total.' }),
  ], true),
];
