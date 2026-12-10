// Haskell chapter 9: laziness and performance.
import { L, code, fill, learn, level, predict, quiz } from '../helpers';

const PRIMES = [
  'primes :: [Int]',
  'primes = 2 : filter isPrime [3, 5 ..]',
  '',
  'isPrime :: Int -> Bool',
  'isPrime n = all (\\p -> n `mod` p /= 0) (takeWhile (\\p -> p * p <= n) primes)',
];

export default [
  level('hs-81', 'Lazy Evaluation', 'Nothing happens until it is needed', [
    learn('Call by need', 'Haskell evaluates an expression only when its value is **needed**. An unused argument is never computed, so it can even be `undefined`.', L('main = do', '  print (fst (1, undefined))', '  print (length [undefined, undefined])', '  print (take 3 [1 ..])')),
    predict('main = print (fst (1, undefined))', '1', ['error', '(1,undefined)', 'undefined']),
    predict('main = print (length [undefined, undefined])', '2', ['error', '0', 'undefined'], '`length` counts the items without looking at them.'),
    predict('main = print (take 3 (map (* 2) [1 ..]))', '[2,4,6]', ['it loops forever', '[1,2,3]', '[2,4,6,8]']),
    quiz('When is an expression evaluated in Haskell?', 'When its value is needed', ['As soon as it is defined', 'At compile time', 'Only inside IO'], 'This is called lazy (call-by-need) evaluation.'),
    predict('main = print (False && undefined)', 'False', ['error', 'True', 'undefined'], '`&&` does not look at its right side when the left is False.'),
    fill('An endless list of ones.', 'main = print (take 4 (___ 1))', ['repeat'], 'It prints `[1,1,1,1]`.'),
    code({ prompt: 'Write **`firstOver :: Integer -> Integer`**: the first power of 2 that is greater than n. Use the infinite list `iterate (* 2) 1`.', starter: 'firstOver :: Integer -> Integer\nfirstOver n = undefined', harness: 'main = do\n  print (firstOver 100)\n  print (firstOver 1)', expected: '128\n2', solution: 'firstOver :: Integer -> Integer\nfirstOver n = head (dropWhile (<= n) (iterate (* 2) 1))', hint: 'Drop the powers that are too small, then take the head.' }),
  ]),

  level('hs-82', 'Infinite Lists', 'Primes forever', [
    learn('Infinite primes', 'A list of all primes: test each odd number against the primes up to its square root. The list uses itself, and laziness makes that fine.', L(...PRIMES, '', 'main = print (take 10 primes)')),
    predict(L(...PRIMES, '', 'main = print (takeWhile (< 20) primes)'), '[2,3,5,7,11,13,17,19]', ['[2,3,5,7,11,13,17]', 'it loops forever', '[3,5,7,11,13,17,19]']),
    predict(L(...PRIMES, '', 'main = print (primes !! 99)'), '541', ['523', '547', '100']),
    quiz('Why use `takeWhile (< 20)` instead of `filter (< 20)` on an infinite list?', '`filter` never knows it can stop, so it runs forever', ['`filter` is slower but works', 'They are the same', '`takeWhile` sorts first'], '`filter` would keep looking for more small primes.'),
    learn('Endless helpers', '`repeat x` repeats x, `cycle xs` repeats a list, and `iterate f x` gives x, f x, f (f x), …', L('main = do', '  print (take 5 (cycle "ab"))', '  print (take 4 (iterate (* 10) 1))')),
    predict('main = print (take 5 (cycle [1, 2]))', '[1,2,1,2,1]', ['[1,2,1,2]', '[1,2]', '[1,1,1,1,1]']),
    fill('Powers of three below 10.', 'main = print (takeWhile (< 10) (___ (* 3) 1))', ['iterate'], 'It prints `[1,3,9]`.'),
    code({ prompt: 'Using the `primes` list in the starter, define **`twinPrimes :: [(Int, Int)]`**: all pairs of consecutive primes that differ by 2.', starter: [...PRIMES, '', 'twinPrimes :: [(Int, Int)]', 'twinPrimes = undefined'].join('\n'), harness: 'main = print (take 5 twinPrimes)', expected: '[(3,5),(5,7),(11,13),(17,19),(29,31)]', solution: [...PRIMES, '', 'twinPrimes :: [(Int, Int)]', 'twinPrimes = [(p, q) | (p, q) <- zip primes (tail primes), q - p == 2]'].join('\n'), hint: '`zip primes (tail primes)` gives neighbouring pairs.' }),
  ]),

  level('hs-83', 'Strictness', 'seq and foldl\'', [
    learn('Thunks', 'Laziness has a cost: an unevaluated expression (a *thunk*) takes memory. `foldl (+) 0 xs` builds a long chain `((0 + 1) + 2) + …` before adding anything. `foldl\'` from Data.List adds as it goes.', L('import Data.List (foldl\')', '', 'main = print (foldl\' (+) 0 [1 .. 1000000])')),
    predict(L('import Data.List (foldl\')', '', 'main = print (foldl\' (+) 0 [1 .. 100])'), '5050', ['100', '4950', 'error']),
    learn('seq', '`a `seq` b` evaluates a first, then returns b. It is how you force a value early.', L('main = do', '  let x = 2 + 3', '  x `seq` print "x is ready"')),
    predict('main = print (seq (1 + 1) "ok")', '"ok"', ['2', '("ok",2)', 'ok']),
    predict('main = print (snd (undefined `seq` 1, 2))', '2', ['error', '1', '(1,2)'], 'The first part of the pair is never needed.'),
    quiz('Why prefer `foldl\'` to `foldl` for summing a long list?', 'It adds as it goes instead of building a chain of postponed additions', ['It gives a different answer', 'It works on infinite lists', 'It sorts the list first'], 'Same result, far less memory.'),
    fill('Multiply strictly.', 'import Data.List (foldl\')\n\nmain = print (___ (*) 1 [1 .. 5])', ['foldl\''], 'It prints `120`.'),
    code({ prompt: 'Write **`sumSquares :: Int -> Int`**, the sum of k² for k from 1 to n, using `foldl\'`.', starter: 'import Data.List (foldl\')\n\nsumSquares :: Int -> Int\nsumSquares n = undefined', harness: 'main = do\n  print (sumSquares 10)\n  print (sumSquares 1000)', expected: '385\n333833500', solution: 'import Data.List (foldl\')\n\nsumSquares :: Int -> Int\nsumSquares n = foldl\' (\\acc k -> acc + k * k) 0 [1 .. n]', hint: 'The step is `\\acc k -> acc + k * k`.' }),
  ]),

  level('hs-84', 'Sharing and iterate', 'Name it once, use it twice', [
    learn('Sharing', 'A name bound with `let` or `where` is computed **at most once**, no matter how often it is used. Use this to avoid repeating work.', L('stats :: [Int] -> (Int, Int)', 'stats xs = (total, total `div` length xs)', '  where', '    total = sum xs', '', 'main = print (stats [2, 4, 6])')),
    predict(L('stats :: [Int] -> (Int, Int)', 'stats xs = (total, total `div` length xs)', '  where', '    total = sum xs', '', 'main = print (stats [2, 4, 6])'), '(12,4)', ['(4,12)', '(12,3)', '12']),
    quiz('In `let y = slow 5 in y + y`, how often is `slow 5` computed?', 'Once', ['Twice', 'Never', 'Once per use of +'], 'Both uses of y share one result.'),
    learn('Repeating a step', '`iterate f x` lists every step; `until p f x` applies f until p holds and returns that value.', L('main = do', '  print (take 4 (iterate (`div` 2) 100))', '  print (until (> 100) (* 2) 1)')),
    predict('main = print (until (> 100) (* 2) 1)', '128', ['64', '100', '[1,2,4,8,16,32,64,128]']),
    predict('main = print (take 4 (iterate (`div` 2) 100))', '[100,50,25,12]', ['[50,25,12,6]', '[100,50,25,12.5]', '[100,200,400,800]']),
    predict('main = print (length (takeWhile (/= 1) (iterate (\\n -> if even n then n `div` 2 else 3 * n + 1) 6)))', '8', ['9', '6', 'it loops forever'], '6 3 10 5 16 8 4 2, then 1.'),
    fill('Triple until over 50.', 'main = print (___ (> 50) (* 3) 1)', ['until'], 'It prints `81`.'),
    code({ prompt: 'Write **`digitalRoot :: Int -> Int`**: keep replacing the number by the sum of its digits until it has one digit. Use `until`.', starter: 'digitalRoot :: Int -> Int\ndigitalRoot n = undefined', harness: 'main = do\n  print (digitalRoot 9875)\n  print (digitalRoot 5)', expected: '2\n5', solution: 'digitalRoot :: Int -> Int\ndigitalRoot n = until (< 10) digitSum n\n  where\n    digitSum 0 = 0\n    digitSum k = k `mod` 10 + digitSum (k `div` 10)', hint: '9875 → 29 → 11 → 2. Write a `digitSum` helper first.' }),
  ]),

  level('hs-85', 'unfoldr', 'Folding in reverse', [
    learn('Building lists from a seed', '`unfoldr step seed` builds a list. The step returns `Nothing` to stop, or `Just (item, nextSeed)` to emit an item and keep going.', L('import Data.List (unfoldr)', '', 'digits :: Int -> [Int]', 'digits = unfoldr (\\n -> if n == 0 then Nothing else Just (n `mod` 10, n `div` 10))', '', 'main = print (digits 1234)')),
    predict(L('import Data.List (unfoldr)', '', 'main = print (unfoldr (\\n -> if n == 0 then Nothing else Just (n `mod` 10, n `div` 10)) 1234)'), '[4,3,2,1]', ['[1,2,3,4]', '1234', '[1234,123,12,1]'], 'The last digit comes out first.'),
    predict(L('import Data.List (unfoldr)', '', 'main = print (unfoldr (\\n -> if n > 5 then Nothing else Just (n, n + 2)) 1)'), '[1,3,5]', ['[1,3,5,7]', '[3,5,7]', '[1,2,3,4,5]']),
    quiz('`unfoldr` is the opposite of which function?', '`foldr`: it builds a list instead of consuming one', ['`map`', '`filter`', '`zip`'], 'A fold turns a list into a value; an unfold turns a value into a list.'),
    learn('Chunks', 'The seed can be anything, even the rest of a list.', L('import Data.List (unfoldr)', '', 'chunks :: Int -> [a] -> [[a]]', 'chunks n = unfoldr (\\xs -> if null xs then Nothing else Just (splitAt n xs))', '', 'main = print (chunks 3 "abcdefgh")')),
    predict(L('import Data.List (unfoldr)', '', 'chunks :: Int -> [a] -> [[a]]', 'chunks n = unfoldr (\\xs -> if null xs then Nothing else Just (splitAt n xs))', '', 'main = print (chunks 2 [1 .. 5])'), '[[1,2],[3,4],[5]]', ['[[1,2],[3,4]]', '[[1,2],[3,4],[5,0]]', '[1,2,3,4,5]']),
    fill('Count down with an unfold.', 'import Data.List (unfoldr)\n\nmain = print (___ (\\n -> if n == 0 then Nothing else Just (n, n - 1)) 3)', ['unfoldr'], 'It prints `[3,2,1]`.'),
    code({ prompt: 'Write **`toBinary :: Int -> String`** with `unfoldr`. `toBinary 0` is `"0"`.', starter: 'import Data.List (unfoldr)\n\ntoBinary :: Int -> String\ntoBinary n = undefined', harness: 'main = do\n  putStrLn (toBinary 10)\n  putStrLn (toBinary 1)\n  putStrLn (toBinary 0)', expected: '1010\n1\n0', solution: 'import Data.List (unfoldr)\n\ntoBinary :: Int -> String\ntoBinary 0 = "0"\ntoBinary n = reverse (unfoldr step n)\n  where\n    step 0 = Nothing\n    step k = Just (if odd k then \'1\' else \'0\', k `div` 2)', hint: 'Emit the lowest bit, continue with `k `div` 2`, and reverse at the end.' }),
  ]),

  level('hs-86', 'Self-Reference', 'Lists defined by themselves', [
    learn('Tying the knot', 'A lazy list can be defined in terms of itself, as long as each item only needs items before it.', L('powers :: [Integer]', 'powers = 1 : map (* 2) powers', '', 'main = print (take 5 powers)')),
    predict(L('powers :: [Integer]', 'powers = 1 : map (* 2) powers', '', 'main = print (take 5 powers)'), '[1,2,4,8,16]', ['[2,4,8,16,32]', '[1,2,3,4,5]', 'it loops forever']),
    predict(L('main = print (take 3 xs)', '  where', '    xs = 1 : xs'), '[1,1,1]', ['[1]', 'it loops forever', '[1,2,3]']),
    learn('Hamming numbers', 'Numbers whose only prime factors are 2, 3 and 5, in order: merge the list multiplied by 2, 3 and 5.', L('hamming :: [Integer]', 'hamming = 1 : merge (map (* 2) hamming) (merge (map (* 3) hamming) (map (* 5) hamming))', '  where', '    merge xx@(x : xs) yy@(y : ys)', '      | x < y = x : merge xs yy', '      | x > y = y : merge xx ys', '      | otherwise = x : merge xs ys', '', 'main = print (take 15 hamming)')),
    predict(L('hamming :: [Integer]', 'hamming = 1 : merge (map (* 2) hamming) (merge (map (* 3) hamming) (map (* 5) hamming))', '  where', '    merge xx@(x : xs) yy@(y : ys)', '      | x < y = x : merge xs yy', '      | x > y = y : merge xx ys', '      | otherwise = x : merge xs ys', '', 'main = print (take 10 hamming)'), '[1,2,3,4,5,6,8,9,10,12]', ['[1,2,3,4,5,6,7,8,9,10]', '[2,3,5,7,11,13,17,19,23,29]', '[1,2,3,5,8,13,21,34,55,89]'], '7 and 11 have other prime factors.'),
    quiz('What does `xx@(x : xs)` mean in a pattern?', 'Match `x : xs` and also name the whole list `xx`', ['Two separate lists', 'An email address', 'A strict pattern'], 'It is called an as-pattern.'),
    fill('Powers of three.', 'powers :: [Integer]\npowers = 1 : map (* 3) ___\n\nmain = print (take 4 powers)', ['powers'], 'It prints `[1,3,9,27]`.'),
    code({ prompt: 'Define **`pell :: [Integer]`**: it starts `0, 1`, and each next number is the previous one doubled plus the one before that.', starter: 'pell :: [Integer]\npell = undefined', harness: 'main = print (take 8 pell)', expected: '[0,1,2,5,12,29,70,169]', solution: 'pell :: [Integer]\npell = 0 : 1 : zipWith (\\a b -> a + 2 * b) pell (tail pell)', hint: 'Like fibs: `zipWith (\\a b -> a + 2 * b) pell (tail pell)`.' }),
  ]),

  level('hs-87', 'Numbers', 'Int, Integer and conversions', [
    learn('Two integer types', '`Int` has a fixed size and wraps around when it overflows. `Integer` grows as needed, so it never overflows (but it is slower).', L('main = do', '  print (2 ^ 64 :: Integer)', '  print (product [1 .. 25] :: Integer)')),
    predict('main = print (2 ^ 64 :: Integer)', '18446744073709551616', ['0', 'error', '1.8446744073709552e19']),
    quiz('Which type should hold the factorial of 30?', '`Integer`', ['`Int`', '`Double`', '`Char`'], '30! has 33 digits, far too many for Int.'),
    learn('Converting', '`length` returns an Int and `/` needs a fractional type, so convert with `fromIntegral` before dividing.', L('average :: [Int] -> Double', 'average xs = fromIntegral (sum xs) / fromIntegral (length xs)', '', 'main = print (average [1, 2, 3, 4])')),
    predict('main = print (7 `div` 2, 7 `mod` 2, 7 / 2)', '(3,1,3.5)', ['(3.5,1,3.5)', '(3,1,3)', '(4,1,3.5)']),
    predict('main = print ((-7) `div` 2, (-7) `quot` 2)', '(-4,-3)', ['(-3,-3)', '(-4,-4)', '(-3,-4)'], '`div` rounds down, `quot` rounds toward zero.'),
    fill('Convert before dividing.', 'average :: [Int] -> Double\naverage xs = fromIntegral (sum xs) / ___ (length xs)\n\nmain = print (average [1, 2])', ['fromIntegral'], 'It prints `1.5`.'),
    code({ prompt: 'Write **`digitsOfPow2 :: Int -> Int`**: how many decimal digits 2ⁿ has. Use Integer so nothing overflows.', starter: 'digitsOfPow2 :: Int -> Int\ndigitsOfPow2 n = undefined', harness: 'main = do\n  print (digitsOfPow2 10)\n  print (digitsOfPow2 100)', expected: '4\n31', solution: 'digitsOfPow2 :: Int -> Int\ndigitsOfPow2 n = length (show (2 ^ n :: Integer))', hint: '`show` the Integer and count the characters.' }),
  ]),

  level('hs-88', 'Efficient Lists', 'Mind the ++', [
    learn('The cost of ++', '`xs ++ ys` walks all of xs, so it costs the length of the left side. Appending one item at a time with `xs ++ [x]` makes a loop quadratic. Build with `:` and reverse once instead.', L('rev :: [a] -> [a]', 'rev xs = go xs []', '  where', '    go [] acc = acc', '    go (y : ys) acc = go ys (y : acc)', '', 'main = print (rev [1, 2, 3])')),
    quiz('How much work is `xs ++ [x]`?', 'Proportional to the length of xs', ['Constant', 'Proportional to x', 'None until printed, then constant'], 'Prepending with `:` is the cheap operation.'),
    predict(L('rev :: [a] -> [a]', 'rev xs = go xs []', '  where', '    go [] acc = acc', '    go (y : ys) acc = go ys (y : acc)', '', 'main = print (rev "abc")'), '"cba"', ['"abc"', "['c','b','a']", 'cba']),
    learn('Difference lists', 'Represent a list as a function that prepends it, `(xs ++)`. Appending becomes function composition, which is cheap; apply it to `[]` at the end.', L('main = print (((1 :) . (2 :) . (3 :)) [])')),
    predict('main = print (((1 :) . (2 :) . (3 :)) [])', '[1,2,3]', ['[3,2,1]', 'error', '[]']),
    predict('main = print (concat [[1], [2, 3], []])', '[1,2,3]', ['[[1],[2,3],[]]', '[1,2,3,0]', '6']),
    fill('Reverse with an accumulator.', 'rev :: [a] -> [a] -> [a]\nrev [] acc = acc\nrev (x : xs) acc = rev xs (x ___ acc)\n\nmain = print (rev [1, 2, 3] [])', [':'], 'It prints `[3,2,1]`.'),
    code({ prompt: 'Write **`toList :: Tree -> [Int]`** (in-order) without `++`: pass an accumulator holding everything that comes after.', starter: 'data Tree = Leaf | Node Tree Int Tree\n\ntoList :: Tree -> [Int]\ntoList t = undefined', harness: 'main = print (toList (Node (Node Leaf 1 Leaf) 2 (Node (Node Leaf 3 Leaf) 4 Leaf)))', expected: '[1,2,3,4]', solution: 'data Tree = Leaf | Node Tree Int Tree\n\ntoList :: Tree -> [Int]\ntoList t = go t []\n  where\n    go Leaf acc = acc\n    go (Node l x r) acc = go l (x : go r acc)', hint: '`go (Node l x r) acc = go l (x : go r acc)`.' }),
  ]),

  level('hs-89', 'Lazy Folds', 'foldr that stops early', [
    learn('Short-circuiting', 'If the function given to `foldr` does not need its second argument, the rest of the list is never touched. That makes `foldr` work even on infinite lists.', L('main = print (foldr (\\x acc -> x > 10 || acc) False [1 ..])')),
    predict('main = print (foldr (\\x acc -> x > 10 || acc) False [1 ..])', 'True', ['it loops forever', 'False', '11']),
    predict('main = print (or (map (> 3) [1 ..]))', 'True', ['it loops forever', 'False', '[False,False,False,True]']),
    learn('takeWhile as a fold', 'Many list functions are foldr in disguise.', L('myTakeWhile :: (a -> Bool) -> [a] -> [a]', 'myTakeWhile p = foldr (\\x acc -> if p x then x : acc else []) []', '', 'main = print (myTakeWhile (< 4) [1 ..])')),
    predict(L('myTakeWhile :: (a -> Bool) -> [a] -> [a]', 'myTakeWhile p = foldr (\\x acc -> if p x then x : acc else []) []', '', 'main = print (myTakeWhile odd [1, 3, 4, 5])'), '[1,3]', ['[1,3,5]', '[4]', '[1]']),
    quiz('Why can `foldr` stop early but `foldl` cannot?', '`foldr` hands the rest of the work to the function, which may ignore it; `foldl` must reach the end first', ['`foldl` is strict', '`foldr` reads right to left', 'Neither can'], 'With foldl the final result is only available after the last item.'),
    predict('main = print (foldr (\\x _ -> x) 0 [5 ..])', '5', ['0', 'it loops forever', '[5]']),
    fill('`any`, written with foldr.', 'myAny :: (a -> Bool) -> [a] -> Bool\nmyAny p = foldr (\\x acc -> p x ___ acc) False\n\nmain = print (myAny even [1 ..])', ['||'], 'It prints `True`.'),
    code({ prompt: 'Write **`firstJust :: [Maybe a] -> Maybe a`** with `foldr`: the first Just in the list. It must work on infinite lists.', starter: 'firstJust :: [Maybe a] -> Maybe a\nfirstJust ms = undefined', harness: 'main = do\n  print (firstJust (Nothing : Just 3 : repeat Nothing))\n  print (firstJust [Nothing, Nothing :: Maybe Int])', expected: 'Just 3\nNothing', solution: 'firstJust :: [Maybe a] -> Maybe a\nfirstJust = foldr pick Nothing\n  where\n    pick (Just x) _ = Just x\n    pick Nothing acc = acc', hint: 'A Just ignores the accumulator; Nothing passes it on.' }),
  ]),

  level('hs-90', 'Boss: The Endless Library', 'Laziness, strictness and infinite lists', [
    predict('main = print (take 5 (filter odd (map (^ 2) [1 ..])))', '[1,9,25,49,81]', ['[1,4,9,16,25]', 'it loops forever', '[1,3,5,7,9]']),
    predict('main = print (fst (5, length [1 ..]))', '5', ['it loops forever', 'error', '(5,∞)'], 'The length is never needed.'),
    predict(L('import Data.List (unfoldr)', '', 'main = print (unfoldr (\\(a, b) -> if a > 20 then Nothing else Just (a, (b, a + b))) (0, 1))'), '[0,1,1,2,3,5,8,13]', ['[0,1,1,2,3,5,8,13,21]', '[1,1,2,3,5,8,13]', '[0,1,2,3,5,8,13,21]']),
    quiz('Which of these is safe on an infinite list?', '`takeWhile (< 100)`', ['`length`', '`sum`', '`reverse`'], 'The others must reach the end.'),
    code({ prompt: 'Write **`longestCollatz :: Int -> Int`**: the starting number below n whose Collatz sequence (halve if even, else 3n+1) takes the most steps to reach 1.', starter: 'longestCollatz :: Int -> Int\nlongestCollatz n = undefined', harness: 'main = do\n  print (longestCollatz 10)\n  print (longestCollatz 30)', expected: '9\n27', solution: 'longestCollatz :: Int -> Int\nlongestCollatz n = snd (maximum [(steps k, k) | k <- [1 .. n - 1]])\n  where\n    steps k = length (takeWhile (/= 1) (iterate next k))\n    next m = if even m then m `div` 2 else 3 * m + 1', hint: 'Count steps with `takeWhile (/= 1) (iterate next k)`; the maximum of `(steps, k)` pairs gives the winner.' }),
    code({ prompt: 'Write **`primeFactors :: Int -> [Int]`** in increasing order (with repeats).', starter: 'primeFactors :: Int -> [Int]\nprimeFactors n = undefined', harness: 'main = do\n  print (primeFactors 360)\n  print (primeFactors 97)', expected: '[2,2,2,3,3,5]\n[97]', solution: 'primeFactors :: Int -> [Int]\nprimeFactors n = go n 2\n  where\n    go 1 _ = []\n    go m d\n      | d * d > m = [m]\n      | m `mod` d == 0 = d : go (m `div` d) d\n      | otherwise = go m (d + 1)', hint: 'Try divisors from 2 up; divide out each one as often as it fits.' }),
    code({ prompt: 'Define the infinite list **`lookAndSay :: [String]`** starting at `"1"`, where each term describes the previous one ("one 1" → `"11"`, "two 1s" → `"21"`, …).', starter: 'import Data.List (group)\n\nlookAndSay :: [String]\nlookAndSay = undefined', harness: 'main = print (take 6 lookAndSay)', expected: '["1","11","21","1211","111221","312211"]', solution: 'import Data.List (group)\n\nlookAndSay :: [String]\nlookAndSay = iterate step "1"\n  where\n    step = concatMap (\\g -> show (length g) ++ [head g]) . group', hint: '`iterate step "1"`, where step groups equal digits and says each group\'s length and digit.' }),
  ], true),
];
