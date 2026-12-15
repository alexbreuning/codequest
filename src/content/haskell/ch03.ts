// Haskell chapter 3: recursion and the list toolkit.
import { L, code, fill, learn, level, parsons, predict, quiz } from '../helpers';

const P = (e: string) => `main = print (${e})`;

export default [
  level('hs-21', 'Recursion Patterns', 'Base case, recursive case', [
    learn('The recipe', 'A recursive function over a list has an equation for the **empty list** (the base case) and one for `(x:xs)` that handles x and recurses on the rest.', L('mySum :: [Int] -> Int', 'mySum [] = 0', 'mySum (x:xs) = x + mySum xs', '', 'main = print (mySum [1, 2, 3, 4])')),
    predict(L('count :: [a] -> Int', 'count [] = 0', 'count (_:xs) = 1 + count xs', '', 'main = print (count "hello")'), '5', ['4', '0', '"hello"']),
    predict(L('f :: [Int] -> [Int]', 'f [] = []', 'f (x:xs) = x * 2 : f xs', '', 'main = print (f [1, 2, 3])'), '[2,4,6]', ['[1,2,3]', '12', '[2,4,6,0]']),
    learn('Recursion on numbers', 'Numbers work the same way: a base case for 0 (or 1), and a case for n that recurses on n−1.', L('power :: Int -> Int -> Int', 'power _ 0 = 1', 'power b n = b * power b (n - 1)', '', 'main = print (power 2 10)')),
    quiz('What happens if a recursive function has no base case?', 'It never stops (or crashes when memory runs out)', ['It returns 0', 'The compiler adds one', 'It returns the empty list'], 'Every recursion needs a way to end.'),
    predict(L('lastOf :: [a] -> a', 'lastOf [x] = x', 'lastOf (_:xs) = lastOf xs', '', 'main = print (lastOf [4, 5, 6])'), '6', ['4', '[6]', 'error']),
    fill('Complete the recursive maximum.', 'myMax :: [Int] -> Int\nmyMax [x] = x\nmyMax (x:xs) = max x (___ xs)\n\nmain = print (myMax [3, 9, 2])', ['myMax'], 'It prints 9.'),
    code({ prompt: 'Write **`myElem :: Int -> [Int] -> Bool`** recursively: is the number in the list?', starter: 'myElem :: Int -> [Int] -> Bool\nmyElem x ys = undefined', harness: 'main = do\n  print (myElem 3 [1, 2, 3])\n  print (myElem 7 [1, 2, 3])', expected: 'True\nFalse', solution: 'myElem :: Int -> [Int] -> Bool\nmyElem _ [] = False\nmyElem x (y:ys) = x == y || myElem x ys', hint: 'The empty list contains nothing; otherwise compare with the head or look in the tail.' }),
  ]),

  level('hs-22', 'Accumulators', 'Carry the answer along', [
    learn('A helper with an extra argument', 'Instead of building the answer on the way back, pass it along in an **accumulator**. A local helper in `where` keeps the extra argument hidden.', L('total :: [Int] -> Int', 'total xs = go 0 xs', '  where', '    go acc [] = acc', '    go acc (y:ys) = go (acc + y) ys', '', 'main = print (total [1 .. 100])')),
    predict(L('rev :: [a] -> [a]', 'rev = go []', '  where', '    go acc [] = acc', '    go acc (x:xs) = go (x : acc) xs', '', 'main = print (rev [1, 2, 3])'), '[3,2,1]', ['[1,2,3]', '[3]', '6']),
    learn('Why accumulate?', 'The recursive call is the **last** thing the helper does, so nothing waits for it to return. Reversing with an accumulator is also much faster than `rev xs ++ [x]`, because `++` walks the whole left list.'),
    predict(L('fact :: Int -> Int', 'fact n = go 1 n', '  where', '    go acc 0 = acc', '    go acc k = go (acc * k) (k - 1)', '', 'main = print (fact 6)'), '720', ['120', '6', '21']),
    quiz('In `go acc (x:xs) = go (acc + x) xs`, what is `acc` at the end?', 'The total of all items', ['The last item', 'The empty list', 'The first item'], 'Each step adds one item to it.'),
    predict(L('countEven :: [Int] -> Int', 'countEven = go 0', '  where', '    go n [] = n', '    go n (x:xs) = go (if even x then n + 1 else n) xs', '', 'main = print (countEven [1, 2, 4, 7, 8])'), '3', ['2', '5', '22']),
    fill('Start the accumulator at the right value for a product.', 'prod :: [Int] -> Int\nprod = go ___\n  where\n    go acc [] = acc\n    go acc (x:xs) = go (acc * x) xs\n\nmain = print (prod [2, 3, 4])', ['1'], 'Starting at 0 would make every product 0.'),
    code({ prompt: 'Write **`fib :: Int -> Int`** with two accumulators (the current and the next Fibonacci number), where fib 0 = 0 and fib 1 = 1.', starter: 'fib :: Int -> Int\nfib n = undefined', harness: 'main = print (map fib [0 .. 10])', expected: '[0,1,1,2,3,5,8,13,21,34,55]', solution: 'fib :: Int -> Int\nfib n = go 0 1 n\n  where\n    go a _ 0 = a\n    go a b k = go b (a + b) (k - 1)', hint: 'A helper `go a b k`: when k is 0 the answer is a; otherwise shift to `go b (a + b) (k - 1)`.' }),
  ]),

  level('hs-23', 'Slicing Lists', 'take, drop, span and splitAt', [
    learn('Taking apart', '`take n` keeps the first n items and `drop n` removes them. `splitAt n` does both at once.', L('main = do', '  print (take 3 [1 .. 10])', '  print (drop 7 [1 .. 10])', '  print (splitAt 2 "hello")')),
    predict(P('take 2 (drop 1 [5, 6, 7, 8])'), '[6,7]', ['[5,6]', '[7,8]', '[6]']),
    learn('While a condition holds', '`takeWhile p` keeps items while p is true, `dropWhile p` skips them. `span p` returns both parts.', L('main = do', '  print (takeWhile (< 4) [1, 2, 5, 3])', '  print (dropWhile (== \' \') "   hi")', '  print (span even [2, 4, 5, 6])')),
    predict(P('takeWhile (/= \' \') "hello world"'), '"hello"', ['"world"', '"hello world"', '"h"']),
    quiz('What is `takeWhile (< 4) [1, 2, 5, 3]`?', '`[1,2]`', ['`[1,2,3]`', '`[5]`', '`[1,2,5,3]`'], 'It stops at the first item that fails, so the 3 is never reached.'),
    predict(P('span (> 0) [3, 1, -2, 4]'), '([3,1],[-2,4])', ['([3,1,4],[-2])', '([3,1],[4])', '[3,1]']),
    fill('Remove the leading zeros.', 'main = print (___ (== 0) [0, 0, 7, 0, 1])', ['dropWhile'], 'It prints `[7,0,1]`.'),
    code({ prompt: 'Write **`chunks :: Int -> [a] -> [[a]]`**, which cuts a list into pieces of n items (the last may be shorter).', starter: 'chunks :: Int -> [a] -> [[a]]\nchunks n xs = undefined', harness: 'main = print (chunks 2 [1 .. 5])', expected: '[[1,2],[3,4],[5]]', solution: 'chunks :: Int -> [a] -> [[a]]\nchunks _ [] = []\nchunks n xs = take n xs : chunks n (drop n xs)', hint: 'Take one piece with `take n`, then recurse on `drop n xs`. Stop at the empty list.' }),
  ]),

  level('hs-24', 'Zipping With', 'Combine two lists item by item', [
    learn('zipWith', '`zipWith f xs ys` applies f to matching items. It is `map` for two lists.', L('main = do', '  print (zipWith (+) [1, 2, 3] [10, 20, 30])', '  print (zipWith max [1, 5, 2] [4, 3, 6])')),
    predict(P('zipWith (*) [1, 2, 3] [4, 5, 6]'), '[4,10,18]', ['32', '[1,2,3,4,5,6]', '[(1,4),(2,5),(3,6)]']),
    predict(P('zipWith (\\a b -> a - b) [10, 20] [1, 2, 3]'), '[9,18]', ['[9,18,-3]', '[-9,-18]', '27']),
    learn('Neighbours', 'Zipping a list with its own tail pairs every item with the next one.', L('diffs :: [Int] -> [Int]', 'diffs xs = zipWith (-) (tail xs) xs', '', 'main = print (diffs [1, 4, 9, 16])')),
    quiz('What does `zip xs (tail xs)` give?', 'Each item paired with the one after it', ['The list doubled', 'The last item', 'An error for every list'], 'For `[1,2,3]`: `[(1,2),(2,3)]`.'),
    predict(P('and (zipWith (<=) [1, 2, 2, 5] (tail [1, 2, 2, 5]))'), 'True', ['False', '[True,True,True]', 'error'], 'Every item is at most its successor: the list is sorted.'),
    fill('Add the matching numbers.', 'main = print (zipWith ___ [1, 2] [3, 4])', ['(+)'], 'It prints `[4,6]`.'),
    code({ prompt: 'Write **`hamming :: String -> String -> Int`**: the number of positions where two strings differ.', starter: 'hamming :: String -> String -> Int\nhamming a b = undefined', harness: 'main = print (hamming "karolin" "kathrin")', expected: '3', solution: 'hamming :: String -> String -> Int\nhamming a b = length (filter id (zipWith (/=) a b))', hint: '`zipWith (/=)` gives Bools; count the `True`s.' }),
  ]),

  level('hs-25', 'Infinite Lists', 'Laziness lets lists go on forever', [
    learn('Endless but safe', 'Haskell only computes what is needed, so a list can be **infinite** as long as you only use a finite part of it. `[1 ..]`, `repeat`, `cycle` and `iterate` all produce endless lists.', L('main = do', '  print (take 5 [10 ..])', '  print (take 4 (cycle [1, 2]))', '  print (take 5 (iterate (* 2) 1))')),
    predict(P('take 3 (repeat \'x\')'), '"xxx"', ["['x','x','x']", '"x"', 'error'], 'A list of Char is shown as a String.'),
    predict(P('take 5 (iterate (+ 3) 0)'), '[0,3,6,9,12]', ['[3,6,9,12,15]', '[0,3]', '15']),
    predict(P('takeWhile (< 30) (map (^ 2) [1 ..])'), '[1,4,9,16,25]', ['[1,4,9,16,25,36]', '[1,2,3,4,5]', 'it never stops']),
    quiz('Why does `length [1 ..]` never finish?', 'It has to count every item of an infinite list', ['It is an error at compile time', 'It returns infinity', 'It returns 0'], 'Laziness only helps when you need a finite part.'),
    predict(P('head (filter (> 100) (map (* 7) [1 ..]))'), '105', ['100', '7', '107']),
    fill('The first 6 even numbers from an infinite list.', 'main = print (take 6 (filter even [1 ___]))', ['..'], 'It prints `[2,4,6,8,10,12]`.'),
    code({ prompt: 'Print the **first 10 powers of 3** (starting with 1) using `iterate`.', starter: 'main = print []', expected: '[1,3,9,27,81,243,729,2187,6561,19683]', solution: 'main = print (take 10 (iterate (* 3) 1))', hint: '`iterate (* 3) 1` is endless; `take 10` of it.' }),
  ]),

  level('hs-26', 'Ranges', 'Counting up, down and in steps', [
    learn('Range syntax', '`[a .. b]` counts from a to b. Give a second element to set the **step**: `[1, 3 .. 11]`. Counting down also needs a step: `[10, 9 .. 1]`. Ranges work for characters too.', L('main = do', '  print [1, 3 .. 11]', '  print [10, 8 .. 0]', "  print ['a' .. 'e']")),
    predict(P('[5, 10 .. 30]'), '[5,10,15,20,25,30]', ['[5,10]', '[5,10,15,20,25]', '[5,15,25]']),
    predict(P('[10 .. 1]'), '[]', ['[10,9,8,7,6,5,4,3,2,1]', '[10]', 'error'], 'Without a step, a range only counts up, and 10 is already past 1.'),
    predict(P("['x' .. 'z']"), '"xyz"', ["['x','y','z']", '"x z"', '"xz"']),
    quiz('How do you write the odd numbers from 1 to 99?', '`[1, 3 .. 99]`', ['`[1 .. 99, 2]`', '`[1, 2 .. 99]`', '`odd [1 .. 99]`'], 'The first two elements set the step.'),
    predict(P('sum [3, 6 .. 30]'), '165', ['30', '10', '150']),
    fill('Count down from 5 to 1.', 'main = print [5, ___ .. 1]', ['4'], 'It prints `[5,4,3,2,1]`.'),
    code({ prompt: 'Print the sum of all multiples of 3 or 5 below 100 (`2318`).', starter: 'main = print 0', expected: '2318', solution: 'main = print (sum [n | n <- [1 .. 99], n `mod` 3 == 0 || n `mod` 5 == 0])', hint: 'A comprehension over `[1 .. 99]` with the condition.' }),
  ]),

  level('hs-27', 'Data.List', 'sort, nub, group and friends', [
    learn('The list library', '`Data.List` has many ready-made helpers: `sort`, `nub` (remove duplicates), `group` (runs of equal items), `sortOn`, `partition`, `isPrefixOf`, `intercalate` and more.', L('import Data.List (sort, nub, group)', '', 'main = do', '  print (sort [3, 1, 2])', '  print (nub [1, 1, 2, 3, 2])', '  print (group "aabccc")')),
    predict(L('import Data.List (sort)', '', 'main = putStrLn (sort "haskell")'), 'aehklls', ['haskell', 'llkhsea', 'aehkls']),
    predict(L('import Data.List (group, sort)', '', 'main = print (map length (group (sort "banana")))'), '[3,1,2]', ['[1,3,2]', '[6]', '[3,2,1]'], 'Sorted: aaabnn.'),
    predict(L('import Data.List (intercalate)', '', 'main = putStrLn (intercalate ", " ["a", "b", "c"])'), 'a, b, c', ['abc', '["a","b","c"]', 'a, b, c, ']),
    quiz('What does `group` need to count every occurrence of each item?', 'A sorted list, so equal items sit next to each other', ['Nothing', 'A list of numbers', 'nub first'], '`group` only joins neighbours.'),
    predict(L('import Data.List (partition)', '', 'main = print (partition even [1 .. 6])'), '([2,4,6],[1,3,5])', ['([1,3,5],[2,4,6])', '[2,4,6]', '(3,3)']),
    fill('Sort by length, shortest first.', 'import Data.List (sortOn)\n\nmain = print (___ length ["ccc", "a", "bb"])', ['sortOn'], 'It prints `["a","bb","ccc"]`.'),
    code({ prompt: 'Write **`freq :: String -> [(Char, Int)]`**: each distinct character with its count, in alphabetical order.', starter: 'import Data.List (group, sort)\n\nfreq :: String -> [(Char, Int)]\nfreq s = undefined', harness: 'main = print (freq "hello")', expected: "[('e',1),('h',1),('l',2),('o',1)]", solution: 'import Data.List (group, sort)\n\nfreq :: String -> [(Char, Int)]\nfreq s = [(head g, length g) | g <- group (sort s)]', hint: 'Sort, group, then turn each group into (its first character, its length).' }),
  ]),

  level('hs-28', 'Sorting by Hand', 'Quicksort and mergesort', [
    learn('Quicksort', 'The famous short version: everything smaller than the pivot, the pivot, everything else.', L('qsort :: [Int] -> [Int]', 'qsort [] = []', 'qsort (p:xs) = qsort [x | x <- xs, x < p] ++ [p] ++ qsort [x | x <- xs, x >= p]', '', 'main = print (qsort [3, 1, 4, 1, 5, 9, 2, 6])')),
    predict(L('qsort :: [Int] -> [Int]', 'qsort [] = []', 'qsort (p:xs) = qsort [x | x <- xs, x > p] ++ [p] ++ qsort [x | x <- xs, x <= p]', '', 'main = print (qsort [2, 7, 1])'), '[7,2,1]', ['[1,2,7]', '[2,7,1]', '[7,1,2]'], 'The comparisons are flipped, so it sorts downward.'),
    learn('Merging', 'Merging two **sorted** lists looks at both heads and takes the smaller one.', L('merge :: [Int] -> [Int] -> [Int]', 'merge [] ys = ys', 'merge xs [] = xs', 'merge (x:xs) (y:ys)', '  | x <= y = x : merge xs (y:ys)', '  | otherwise = y : merge (x:xs) ys', '', 'main = print (merge [1, 4, 9] [2, 3, 10])')),
    quiz('Why does quicksort use `>=` on one side?', 'So duplicates of the pivot are not lost', ['To sort downward', 'It is faster', 'Because `>` does not exist'], 'Items equal to the pivot must land somewhere.'),
    parsons('Arrange mergesort.', ['msort :: [Int] -> [Int]', 'msort [] = []', 'msort [x] = [x]', 'msort xs = merge (msort a) (msort b)', '  where (a, b) = splitAt (length xs `div` 2) xs'], ['msort xs = merge a b'], undefined, 'merge :: [Int] -> [Int] -> [Int]\nmerge [] ys = ys\nmerge xs [] = xs\nmerge (x:xs) (y:ys)\n  | x <= y = x : merge xs (y:ys)\n  | otherwise = y : merge (x:xs) ys\n\nmain = print (msort [5, 2, 8, 1, 9, 3])'),
    predict(P('splitAt (length [1 .. 5] `div` 2) [1 .. 5]'), '([1,2],[3,4,5])', ['([1,2,3],[4,5])', '[1,2]', '([1,2],[4,5])']),
    fill('Base case for a single item.', 'msort [___] = [x]', ['x'], 'A one-item list is already sorted.'),
    code({ prompt: 'Write **`msort :: [Int] -> [Int]`** including its `merge` helper.', starter: 'msort :: [Int] -> [Int]\nmsort xs = xs', harness: 'main = print (msort [5, 2, 8, 1, 9, 3])', expected: '[1,2,3,5,8,9]', solution: 'merge :: [Int] -> [Int] -> [Int]\nmerge [] ys = ys\nmerge xs [] = xs\nmerge (x:xs) (y:ys)\n  | x <= y = x : merge xs (y:ys)\n  | otherwise = y : merge (x:xs) ys\n\nmsort :: [Int] -> [Int]\nmsort [] = []\nmsort [x] = [x]\nmsort xs = merge (msort a) (msort b)\n  where (a, b) = splitAt (length xs `div` 2) xs', hint: 'Split in half with `splitAt`, sort both halves, merge them.' }),
  ]),

  level('hs-29', 'String Practice', 'Putting the toolkit to work', [
    learn('Palindromes', 'Clean the text, then compare it with its reverse.', L('import Data.Char (toLower, isAlpha)', '', 'isPal :: String -> Bool', 'isPal s = t == reverse t', '  where t = map toLower (filter isAlpha s)', '', 'main = print (isPal "A man, a plan, a canal: Panama")')),
    predict(L('import Data.Char (isSpace)', '', 'trim :: String -> String', 'trim = reverse . dropWhile isSpace . reverse . dropWhile isSpace', '', 'main = print (trim "   hi there  ")'), '"hi there"', ['"hithere"', '"   hi there  "', '"hi there  "']),
    predict(P('length (filter (`elem` "aeiou") "functional programming")'), '7', ['6', '8', '22']),
    learn('Run-length encoding', '`group` makes RLE short.', L('import Data.List (group)', '', 'rle :: String -> String', 'rle s = concat [show (length g) ++ [head g] | g <- group s]', '', 'main = putStrLn (rle "aaabccdddd")')),
    quiz('What does `concat` do?', 'Joins a list of lists into one list', ['Adds two numbers', 'Splits a string', 'Removes duplicates'], '`concat ["ab", "cd"]` is `"abcd"`.'),
    predict(L('import Data.List (group)', '', 'main = putStrLn (concat [show (length g) ++ [head g] | g <- group "xxyz"])'), '2x1y1z', ['xxyz', '2xyz', 'x2y1z1']),
    fill('Count the words.', 'main = print (length (___ "count these three"))', ['words'], 'It prints 3.'),
    code({ prompt: 'Write **`caesar :: Int -> String -> String`** that shifts lowercase letters by n (wrapping around) and leaves other characters alone.', starter: 'import Data.Char (chr, ord, isLower)\n\ncaesar :: Int -> String -> String\ncaesar n s = undefined', harness: 'main = putStrLn (caesar 3 "hello, world")', expected: 'khoor, zruog', solution: "import Data.Char (chr, ord, isLower)\n\ncaesar :: Int -> String -> String\ncaesar n s = map shift s\n  where\n    shift c\n      | isLower c = chr (ord 'a' + (ord c - ord 'a' + n) `mod` 26)\n      | otherwise = c", hint: "Convert to 0–25 with `ord c - ord 'a'`, add n, wrap with `mod` 26, and convert back." }),
  ]),

  level('hs-30', 'Boss: The Root Warden', 'Recursion and the list toolkit', [
    predict(P('drop 2 (take 4 [1 ..])'), '[3,4]', ['[1,2]', '[3,4,5,6]', '[2,3]']),
    predict(P('zipWith3 (\\a b c -> a + b + c) [1, 2] [10, 20] [100, 200]'), '[111,222]', ['333', '[111]', '[(1,10,100),(2,20,200)]']),
    predict(L('import Data.List (nub)', '', 'main = print (length (nub "mississippi"))'), '4', ['11', '3', '5']),
    quiz('Which function splits a list where a condition first fails?', '`span`', ['`splitAt`', '`partition`', '`filter`'], '`span p xs` is `(takeWhile p xs, dropWhile p xs)`.'),
    code({ prompt: 'Write **`compress :: Eq a => [a] -> [a]`**, which removes **consecutive** duplicates, recursively.', starter: 'compress :: Eq a => [a] -> [a]\ncompress xs = undefined', harness: 'main = putStrLn (compress "aaabccaad")', expected: 'abcad', solution: 'compress :: Eq a => [a] -> [a]\ncompress (x:y:rest)\n  | x == y = compress (y:rest)\n  | otherwise = x : compress (y:rest)\ncompress xs = xs', hint: 'Look at the first two items: drop the first if they are equal. Lists with fewer than two items stay as they are.' }),
    code({ prompt: 'Write **`collatz :: Int -> [Int]`**, the Collatz sequence from n down to 1.', starter: 'collatz :: Int -> [Int]\ncollatz n = undefined', harness: 'main = print (collatz 6)', expected: '[6,3,10,5,16,8,4,2,1]', solution: 'collatz :: Int -> [Int]\ncollatz 1 = [1]\ncollatz n\n  | even n = n : collatz (n `div` 2)\n  | otherwise = n : collatz (3 * n + 1)', hint: 'Base case 1; otherwise put n in front of the sequence of the next number.' }),
    code({ prompt: 'Write **`primes :: Int -> [Int]`**: all primes up to n, using a recursive sieve.', starter: 'primes :: Int -> [Int]\nprimes n = undefined', harness: 'main = print (primes 30)', expected: '[2,3,5,7,11,13,17,19,23,29]', solution: 'primes :: Int -> [Int]\nprimes n = sieve [2 .. n]\n  where\n    sieve [] = []\n    sieve (p:xs) = p : sieve [x | x <- xs, x `mod` p /= 0]', hint: 'Sieve: keep the first number, remove its multiples from the rest, and repeat.' }),
  ], true),
];
