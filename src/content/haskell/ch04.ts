// Haskell chapter 4: functions as values.
import { L, code, fill, learn, level, predict, quiz } from '../helpers';

const P = (e: string) => `main = print (${e})`;

export default [
  level('hs-31', 'Sections', 'Operators with one side filled in', [
    learn('Partial operators', 'Wrap an operator and **one** argument in parentheses to get a function waiting for the other: `(+ 1)`, `(* 2)`, `(2 ^)`. Which side you fill matters for operators like `-`, `/` and `^`.', L('main = do', '  print (map (* 2) [1, 2, 3])', '  print (map (2 ^) [1, 2, 3])', '  print (map (^ 2) [1, 2, 3])')),
    predict(P('map (10 -) [1, 2, 3]'), '[9,8,7]', ['[-9,-8,-7]', '[11,12,13]', 'error']),
    predict(P('filter (> 3) [1, 5, 2, 7]'), '[5,7]', ['[1,2]', '[5,2,7]', '2']),
    learn('Backtick sections', 'Functions written with backticks can be sectioned too: `(`div` 2)` halves, `(`elem` "aeiou")` tests for a vowel.', L('main = do', '  print (map (`div` 2) [10, 7])', '  print (filter (`elem` "aeiou") "education")')),
    quiz('Why is `(- 1)` not "subtract one"?', 'It is read as the number minus one; use `subtract 1`', ['It is: it subtracts one', 'It is a syntax error', 'It means 1 minus x'], 'A minus sign directly after a parenthesis is negation.'),
    predict(P('map (subtract 1) [5, 6]'), '[4,5]', ['[-4,-5]', '[6,7]', 'error']),
    fill('Keep the numbers below 10.', 'main = print (filter (___ 10) [3, 12, 9, 15])', ['<'], 'It prints `[3,9]`.'),
    code({ prompt: 'Print the **cubes** of 1 to 5 using `map` and a section.', starter: 'main = print []', expected: '[1,8,27,64,125]', solution: 'main = print (map (^ 3) [1 .. 5])', hint: '`(^ 3)` raises its argument to the power 3.' }),
  ]),

  level('hs-32', 'Lambdas', 'Functions without names', [
    learn('Anonymous functions', 'A **lambda** `\\x -> expression` is a function written in place. The backslash stands for λ.', L('main = do', '  print (map (\\x -> x * x + 1) [1, 2, 3])', '  print (zipWith (\\a b -> a * 10 + b) [1, 2] [3, 4])')),
    predict(P('(\\x -> x * 3) 7'), '21', ['7', '10', 'error']),
    predict(P('map (\\(a, b) -> a + b) [(1, 2), (3, 4)]'), '[3,7]', ['[1,2,3,4]', '10', '[(3),(7)]'], 'A lambda can pattern-match on a tuple.'),
    learn('When to use them', 'Lambdas are handy for small one-off functions. If it gets long, give it a name with `where`.'),
    quiz('Which is equivalent to `(\\x -> x + 1)`?', '`(+ 1)`', ['`(1 -)`', '`succ 1`', '`(x + 1)`'], 'Sections are often shorter than lambdas.'),
    predict(P('filter (\\w -> length w > 2) ["a", "abc", "de", "fghi"]'), '["abc","fghi"]', ['["a","de"]', '2', '["abc","de","fghi"]']),
    fill('A lambda that doubles.', 'main = print (map (___ -> x * 2) [1, 2])', ['\\x'], 'It prints `[2,4]`.'),
    code({ prompt: 'Using `map` and a lambda, turn `[(1, "one"), (2, "two")]` into `["1=one","2=two"]`.', starter: 'main = print [(1, "one"), (2, "two")]', expected: '["1=one","2=two"]', solution: 'main = print (map (\\(n, w) -> show n ++ "=" ++ w) [(1, "one"), (2, "two")])', hint: 'Pattern-match the pair in the lambda: `\\(n, w) -> …`.' }),
  ]),

  level('hs-33', 'Currying', 'Every function takes one argument', [
    learn('One at a time', '`add :: Int -> Int -> Int` really means `Int -> (Int -> Int)`: give it one number and you get back a function waiting for the second. This is **currying**, and it makes partial application free.', L('add :: Int -> Int -> Int', 'add x y = x + y', '', 'addTen :: Int -> Int', 'addTen = add 10', '', 'main = print (addTen 5)')),
    predict(L('mul :: Int -> Int -> Int', 'mul a b = a * b', '', 'main = print (map (mul 3) [1, 2, 3])'), '[3,6,9]', ['[1,2,3]', '6', 'error']),
    quiz('What is the type of `take 3`?', '`[a] -> [a]`', ['`Int -> [a]`', '`[a]`', '`Int`'], 'One argument given, one still missing.'),
    learn('Reading arrows', 'Arrows associate to the **right**: `a -> b -> c` is `a -> (b -> c)`. Function application associates to the **left**: `f x y` is `(f x) y`.'),
    predict(L('greet :: String -> String -> String', 'greet g name = g ++ ", " ++ name', '', 'main = mapM_ (putStrLn . greet "Hi") ["Ann", "Bo"]'), 'Hi, Ann\nHi, Bo', ['Ann, Hi\nBo, Hi', 'Hi, Ann, Bo', 'error']),
    predict(P('zipWith ($) [(+ 1), (* 2)] [10, 20]'), '[11,40]', ['[21,30]', '[11,21]', 'error'], 'Each function is applied to the matching number.'),
    fill('Partially apply `max` so it clamps up to 0.', 'main = print (map (max ___) [-3, 5, -1])', ['0'], 'It prints `[0,5,0]`.'),
    code({ prompt: 'Define **`between :: Int -> Int -> Int -> Bool`** (is x between lo and hi, inclusive?), then use it partially applied to print the numbers in `[1, 15, 7, 22, 10]` between 5 and 12: `[7,10]`.', starter: 'between :: Int -> Int -> Int -> Bool\nbetween lo hi x = undefined\n\nmain = print []', expected: '[7,10]', solution: 'between :: Int -> Int -> Int -> Bool\nbetween lo hi x = lo <= x && x <= hi\n\nmain = print (filter (between 5 12) [1, 15, 7, 22, 10])', hint: '`between 5 12` is a function `Int -> Bool`, perfect for `filter`.' }),
  ]),

  level('hs-34', 'foldr and foldl', 'Two directions of folding', [
    learn('Folding', '`foldr f z [a, b, c]` is `f a (f b (f c z))`: it combines from the **right**. `foldl f z [a, b, c]` is `f (f (f z a) b) c`: from the **left**.', L('main = do', '  print (foldr (-) 0 [1, 2, 3])', '  print (foldl (-) 0 [1, 2, 3])')),
    predict(P('foldr (:) [] [1, 2, 3]'), '[1,2,3]', ['[3,2,1]', '6', '[]'], 'Rebuilding the list with `:` gives it back unchanged.'),
    predict(P('foldl (flip (:)) [] [1, 2, 3]'), '[3,2,1]', ['[1,2,3]', '6', '[]'], 'From the left, each item goes to the front: a reverse.'),
    learn('Which one?', 'Use `foldr` to build lists or when the combining function is lazy in its second argument. Use `foldl\'` (from Data.List) for strict totals like sums over long lists.', L("import Data.List (foldl')", '', "main = print (foldl' (+) 0 [1 .. 100000])")),
    quiz('What is `foldr (\\x acc -> x + 2 * acc) 0 [1, 2]`?', '5', ['4', '6', '3'], '1 + 2 × (2 + 2 × 0) = 5.'),
    predict(P('foldr max 0 [3, 8, 2]'), '8', ['13', '3', '0']),
    fill('Count the items with a fold.', 'main = print (foldr (\\_ n -> n + 1) ___ "hello")', ['0'], 'It prints 5.'),
    code({ prompt: 'Write **`toNumber :: [Int] -> Int`** with `foldl`, turning digits into a number: `[4, 0, 9, 6]` becomes `4096`.', starter: 'toNumber :: [Int] -> Int\ntoNumber ds = undefined', harness: 'main = print (toNumber [4, 0, 9, 6])', expected: '4096', solution: 'toNumber :: [Int] -> Int\ntoNumber ds = foldl (\\acc d -> acc * 10 + d) 0 ds', hint: 'Each step shifts the number one place left: `acc * 10 + d`.' }),
  ]),

  level('hs-35', 'Scans', 'Folds that keep every step', [
    learn('scanl and scanr', '`scanl` is like `foldl` but returns **every** intermediate result, starting with the initial value. `scanl1` uses the first item as the start.', L('main = do', '  print (scanl (+) 0 [1, 2, 3, 4])', '  print (scanl1 max [3, 1, 4, 1, 5])')),
    predict(P('scanl (*) 1 [1 .. 5]'), '[1,1,2,6,24,120]', ['[1,2,6,24,120]', '120', '[1,1,2,6,24]']),
    predict(P('scanl1 (+) [5, 5, 5]'), '[5,10,15]', ['[0,5,10,15]', '15', '[5,5,5]']),
    learn('Running balance', 'Scans are perfect for running totals.', L('main = print (scanl (+) 100 [-30, 50, -20])')),
    quiz('How many items does `scanl f z xs` have?', 'One more than xs', ['The same as xs', 'One', 'One fewer than xs'], 'It includes the starting value.'),
    predict(P('last (scanl (+) 0 [1 .. 10])'), '55', ['10', '[55]', '0']),
    fill('Running minimum.', 'main = print (scanl1 ___ [5, 3, 4, 1, 2])', ['min'], 'It prints `[5,3,3,1,1]`.'),
    code({ prompt: 'Print the first 10 **triangular numbers** (1, 3, 6, …) with a scan.', starter: 'main = print []', expected: '[1,3,6,10,15,21,28,36,45,55]', solution: 'main = print (scanl1 (+) [1 .. 10])', hint: 'Running sums of 1 to 10.' }),
  ]),

  level('hs-36', 'Composition', 'Glue functions together with (.)', [
    learn('The dot', '`(f . g) x` is `f (g x)`: first g, then f. It builds a new function out of two.', L('import Data.Char (toUpper)', '', 'shout :: String -> String', 'shout = map toUpper . reverse', '', 'main = putStrLn (shout "olleh")')),
    predict(P('(length . words) "a b c d"'), '4', ['7', '1', '"abcd"']),
    predict(P('(negate . abs) 5'), '-5', ['5', '0', 'error']),
    learn('$ to save parentheses', '`f $ x` is `f x` with the lowest priority, so everything to its right is computed first. It often replaces a pair of parentheses.', L('main = print $ sum $ map (* 2) [1, 2, 3]')),
    quiz('In `(f . g . h) x`, which function runs first?', '`h`', ['`f`', '`g`', 'All at once'], 'Composition reads right to left.'),
    predict(P('(sum . map (* 2) . filter odd) [1 .. 5]'), '18', ['30', '9', '15'], 'Odd numbers 1 3 5, doubled 2 6 10, summed 18.'),
    fill('Compose to count the vowels.', 'main = print ((length ___ filter (`elem` "aeiou")) "programming")', ['.'], 'It prints 3.'),
    code({ prompt: 'Define **`countWords :: String -> Int`** using composition only (no argument named).', starter: 'countWords :: String -> Int\ncountWords s = undefined', harness: 'main = print (countWords "compose all the things")', expected: '4', solution: 'countWords :: String -> Int\ncountWords = length . words', hint: '`length . words`' }),
  ]),

  level('hs-37', 'Point-Free Style', 'Definitions without arguments', [
    learn('Dropping the argument', 'If a definition ends with its argument on both sides, the argument can be dropped: `f xs = sum (map g xs)` becomes `f = sum . map g`. This is **point-free** style.', L('sumSquares :: [Int] -> Int', 'sumSquares = sum . map (^ 2)', '', 'main = print (sumSquares [1, 2, 3])')),
    predict(L('evens :: [Int] -> [Int]', 'evens = filter even', '', 'main = print (evens [1 .. 8])'), '[2,4,6,8]', ['[1,3,5,7]', '4', 'error']),
    predict(L('lastTwo :: [a] -> [a]', 'lastTwo = reverse . take 2 . reverse', '', 'main = print (lastTwo [1 .. 5])'), '[4,5]', ['[5,4]', '[1,2]', '[2,1]']),
    quiz('Which is the point-free version of `f x = show (x + 1)`?', '`f = show . (+ 1)`', ['`f = show + 1`', '`f = (+ 1) . show`', '`f = show $ + 1`'], 'First add one, then show.'),
    learn('Do not overdo it', 'Point-free code is elegant for pipelines, but hard to read when arguments are used several times. Use it where it helps.'),
    predict(L('import Data.List (sort)', '', 'median :: [Int] -> Int', 'median = (\\xs -> xs !! (length xs `div` 2)) . sort', '', 'main = print (median [7, 1, 5])'), '5', ['7', '1', '4']),
    fill('Point-free product of the odd numbers.', 'oddProduct :: [Int] -> Int\noddProduct = product ___ filter odd\n\nmain = print (oddProduct [1 .. 6])', ['.'], 'It prints 15.'),
    code({ prompt: 'Write **`shoutWords :: String -> [String]`** point-free: uppercase the text and split it into words.', starter: 'import Data.Char (toUpper)\n\nshoutWords :: String -> [String]\nshoutWords s = undefined', harness: 'main = print (shoutWords "point free")', expected: '["POINT","FREE"]', solution: 'import Data.Char (toUpper)\n\nshoutWords :: String -> [String]\nshoutWords = words . map toUpper', hint: '`words . map toUpper`' }),
  ]),

  level('hs-38', 'any, all, concatMap', 'More list combinators', [
    learn('Questions about lists', '`any p` asks whether **some** item satisfies p, `all p` whether **every** item does. `concatMap f` maps and then joins the resulting lists.', L('main = do', '  print (any even [1, 3, 4])', '  print (all (> 0) [1, -2, 3])', '  print (concatMap (replicate 2) "abc")')),
    predict(P('all odd [1, 3, 5]'), 'True', ['False', '[True,True,True]', '3']),
    predict(P('concatMap show [1, 22, 333]'), '"122333"', ['["1","22","333"]', '[1,22,333]', '356']),
    predict(P('any null [[1], [], [2, 3]]'), 'True', ['False', '[]', '1']),
    quiz('What does `all p []` return?', '`True`', ['`False`', 'An error', 'Nothing'], 'There is no item that fails, so "all" holds.'),
    predict(P('concatMap (\\x -> [x, x * 10]) [1, 2]'), '[1,10,2,20]', ['[[1,10],[2,20]]', '[11,22]', '[1,2,10,20]']),
    fill('Is there any word longer than 5 letters?', 'main = print (___ ((> 5) . length) (words "a short sentence"))', ['any'], 'It prints True ("sentence").'),
    code({ prompt: 'Write **`isPangram :: String -> Bool`**: does the text contain every letter a–z?', starter: 'import Data.Char (toLower)\n\nisPangram :: String -> Bool\nisPangram s = undefined', harness: 'main = do\n  print (isPangram "The quick brown fox jumps over the lazy dog")\n  print (isPangram "hello")', expected: 'True\nFalse', solution: "import Data.Char (toLower)\n\nisPangram :: String -> Bool\nisPangram s = all (`elem` map toLower s) ['a' .. 'z']", hint: "Check `all` letters `['a' .. 'z']` with `elem` against the lowercased text." }),
  ]),

  level('hs-39', 'Everything Is a Fold', 'map and filter from foldr', [
    learn('map with foldr', 'Many list functions are folds in disguise. `map f` puts `f x` in front of the rest for every x.', L('myMap :: (a -> b) -> [a] -> [b]', 'myMap f = foldr (\\x acc -> f x : acc) []', '', 'main = print (myMap (* 3) [1, 2, 3])')),
    predict(L('myFilter :: (a -> Bool) -> [a] -> [a]', 'myFilter p = foldr (\\x acc -> if p x then x : acc else acc) []', '', 'main = print (myFilter even [1 .. 6])'), '[2,4,6]', ['[1,3,5]', '[6,4,2]', '3']),
    predict(L('myLength :: [a] -> Int', 'myLength = foldr (\\_ n -> n + 1) 0', '', 'main = print (myLength "folds")'), '5', ['0', '"folds"', '1']),
    learn('And more', '`sum`, `product`, `and`, `or`, `maximum`, `concat`, `reverse`… all can be written as folds.', L('myAnd :: [Bool] -> Bool', 'myAnd = foldr (&&) True', '', 'main = print (myAnd [True, False, True])')),
    quiz('What is the starting value for `myOr = foldr (||) ?`', '`False`', ['`True`', '`0`', '`[]`'], 'An empty list contains no True.'),
    predict(L('myConcat :: [[a]] -> [a]', 'myConcat = foldr (++) []', '', 'main = print (myConcat [[1], [2, 3], []])'), '[1,2,3]', ['[[1],[2,3],[]]', '3', '[1,[2,3]]']),
    fill('`maximum` as a fold for non-empty lists.', 'myMax :: [Int] -> Int\nmyMax = foldr1 ___\n\nmain = print (myMax [4, 9, 2])', ['max'], 'It prints 9.'),
    code({ prompt: 'Write **`myReverse :: [a] -> [a]`** using `foldl`.', starter: 'myReverse :: [a] -> [a]\nmyReverse xs = undefined', harness: 'main = print (myReverse [1, 2, 3, 4])', expected: '[4,3,2,1]', solution: 'myReverse :: [a] -> [a]\nmyReverse = foldl (\\acc x -> x : acc) []', hint: 'Put each item in front of the accumulator.' }),
  ]),

  level('hs-40', 'Boss: The Higher-Order Hydra', 'Sections, folds, scans and composition', [
    predict(P('map (`mod` 3) [3, 4, 5]'), '[0,1,2]', ['[3,1,3]', '[1,1,1]', '[0,0,0]']),
    predict(P('foldr (\\x acc -> acc ++ [x]) [] [1, 2, 3]'), '[3,2,1]', ['[1,2,3]', '6', '[]']),
    predict(P('(take 3 . scanl1 (+)) [1 ..]'), '[1,3,6]', ['[1,2,3]', '6', '[0,1,3]']),
    quiz('Which is the same as `\\xs -> length (filter even xs)`?', '`length . filter even`', ['`filter even . length`', '`length $ even`', '`(length . filter) even`'], 'Filter first, then count.'),
    code({ prompt: 'Write **`compose :: [a -> a] -> a -> a`**, which applies a list of functions from right to left (like chaining them with `.`).', starter: 'compose :: [a -> a] -> a -> a\ncompose fs = undefined', harness: 'main = print (compose [(+ 1), (* 2), subtract 3] 10)', expected: '15', solution: 'compose :: [a -> a] -> a -> a\ncompose = foldr (.) id', hint: 'Fold the list with `(.)`; the empty composition is `id`.' }),
    code({ prompt: 'Write **`runLengths :: String -> [Int]`**: the lengths of the runs of equal characters, using `group` and composition.', starter: 'import Data.List (group)\n\nrunLengths :: String -> [Int]\nrunLengths s = undefined', harness: 'main = print (runLengths "aaabccdddd")', expected: '[3,1,2,4]', solution: 'import Data.List (group)\n\nrunLengths :: String -> [Int]\nrunLengths = map length . group', hint: '`map length . group`' }),
    code({ prompt: 'Write **`maxDrawdown :: [Int] -> Int`**: the biggest drop from a running peak to a later value. Use `scanl1 max` for the running peak.', starter: 'maxDrawdown :: [Int] -> Int\nmaxDrawdown xs = undefined', harness: 'main = print (maxDrawdown [5, 8, 3, 9, 4, 10])', expected: '5', solution: 'maxDrawdown :: [Int] -> Int\nmaxDrawdown xs = maximum (zipWith (-) (scanl1 max xs) xs)', hint: 'Subtract each value from the running peak at that point, then take the maximum.' }),
  ], true),
];
