// Haskell chapter 10: small projects that combine everything.
import { L, code, fill, learn, level, parsons, predict, quiz } from '../helpers';

const FIZZ = [
  'fizz :: Int -> String',
  'fizz n',
  '  | n `mod` 15 == 0 = "FizzBuzz"',
  '  | n `mod` 3 == 0 = "Fizz"',
  '  | n `mod` 5 == 0 = "Buzz"',
  '  | otherwise = show n',
];

const ROMAN = [
  'numerals :: [(Int, String)]',
  'numerals =',
  '  [ (1000, "M"), (900, "CM"), (500, "D"), (400, "CD"), (100, "C"), (90, "XC")',
  '  , (50, "L"), (40, "XL"), (10, "X"), (9, "IX"), (5, "V"), (4, "IV"), (1, "I") ]',
  '',
  'toRoman :: Int -> String',
  'toRoman 0 = ""',
  'toRoman n = s ++ toRoman (n - v)',
  '  where',
  '    (v, s) = head (filter ((<= n) . fst) numerals)',
];

const BRACKETS = [
  'balanced :: String -> Bool',
  'balanced = go []',
  '  where',
  '    go stack [] = null stack',
  '    go stack (c : cs)',
  '      | c `elem` "([{" = go (c : stack) cs',
  '      | c `elem` ")]}" = case stack of',
  '          (o : rest) | matches o c -> go rest cs',
  '          _ -> False',
  '      | otherwise = go stack cs',
  '    matches \'(\' \')\' = True',
  '    matches \'[\' \']\' = True',
  '    matches \'{\' \'}\' = True',
  '    matches _ _ = False',
];

const QUEENS = [
  'queens :: Int -> [[Int]]',
  'queens n = go n',
  '  where',
  '    go 0 = [[]]',
  '    go k = [q : qs | qs <- go (k - 1), q <- [1 .. n], safe q qs]',
  '    safe q qs = and [q /= c && abs (q - c) /= d | (d, c) <- zip [1 ..] qs]',
];

const RPN = [
  'rpn :: String -> Int',
  'rpn = head . foldl step [] . words',
  '  where',
  '    step (y : x : st) "+" = x + y : st',
  '    step (y : x : st) "-" = x - y : st',
  '    step (y : x : st) "*" = x * y : st',
  '    step st tok = read tok : st',
];

const WRAP = [
  'wrap :: Int -> String -> [String]',
  'wrap width = go . words',
  '  where',
  '    go [] = []',
  '    go (w : ws) = let (line, rest) = takeLine [w] (length w) ws in unwords line : go rest',
  '    takeLine acc _ [] = (reverse acc, [])',
  '    takeLine acc len (x : xs)',
  '      | len + 1 + length x <= width = takeLine (x : acc) (len + 1 + length x) xs',
  '      | otherwise = (reverse acc, x : xs)',
];

const INVENTORY = [
  'data Cmd = Add String Int | Remove String Int',
  '',
  'bump :: String -> Int -> [(String, Int)] -> [(String, Int)]',
  'bump k n [] = [(k, n)]',
  'bump k n ((k\', m) : rest)',
  '  | k == k\' = (k\', m + n) : rest',
  '  | otherwise = (k\', m) : bump k n rest',
];

const APPLY = [
  'apply :: [(String, Int)] -> Cmd -> Either String [(String, Int)]',
  'apply inv (Add k n) = Right (bump k n inv)',
  'apply inv (Remove k n) = case lookup k inv of',
  '  Just have | have >= n -> Right (bump k (negate n) inv)',
  '  _ -> Left ("not enough " ++ k)',
];

export default [
  level('hs-91', 'Project: FizzBuzz', 'The classic, three ways', [
    learn('Guards', 'Count from 1; multiples of 3 say Fizz, of 5 say Buzz, of both say FizzBuzz. Guards read like the rules.', L(...FIZZ, '', 'main = mapM_ (putStrLn . fizz) [1 .. 15]')),
    predict(L(...FIZZ, '', 'main = print (map fizz [9, 10, 11])'), '["Fizz","Buzz","11"]', ['["Fizz","Buzz",11]', '["9","10","11"]', '["Buzz","Fizz","11"]']),
    quiz('Why must the `mod` 15 test come first?', 'Guards are tried in order, and 15 would otherwise match the `mod` 3 rule first', ['15 is the largest', 'For speed', 'It does not matter'], 'The first guard that is True wins.'),
    predict(L('fizz :: Int -> String', 'fizz n', '  | n `mod` 3 == 0 = "Fizz"', '  | n `mod` 15 == 0 = "FizzBuzz"', '  | otherwise = show n', '', 'main = print (fizz 30)'), '"Fizz"', ['"FizzBuzz"', '"30"', 'FizzBuzz']),
    learn('Without any mod', 'Two endless cycles of words, zipped together, also play FizzBuzz.', L('fizzes, buzzes :: [String]', 'fizzes = cycle ["", "", "Fizz"]', 'buzzes = cycle ["", "", "", "", "Buzz"]', '', 'main = mapM_ putStrLn (take 15 (zipWith pick [1 ..] (zipWith (++) fizzes buzzes)))', '  where', '    pick n w = if null w then show n else w')),
    predict('main = print (take 6 (zipWith (++) (cycle ["", "", "Fizz"]) (cycle ["", "", "", "", "Buzz"])))', '["","","Fizz","","Buzz","Fizz"]', ['["Fizz","Buzz"]', '["1","2","Fizz","4","Buzz","Fizz"]', '["","","Fizz","","Buzz",""]']),
    fill('Numbers become text.', 'fizz :: Int -> String\nfizz n\n  | n `mod` 3 == 0 = "Fizz"\n  | otherwise = ___ n\n\nmain = putStrLn (fizz 7)', ['show'], 'It prints `7`.'),
    code({ prompt: 'Generalise it: **`fizzWith :: [(Int, String)] -> Int -> String`** joins the word of every rule whose number divides n (in rule order), or shows n if none do.', starter: 'fizzWith :: [(Int, String)] -> Int -> String\nfizzWith rules n = undefined', harness: 'main = print (map (fizzWith [(3, "Fizz"), (5, "Buzz"), (7, "Bazz")]) [3, 5, 7, 15, 21, 105, 8])', expected: '["Fizz","Buzz","Bazz","FizzBuzz","FizzBazz","FizzBuzzBazz","8"]', solution: 'fizzWith :: [(Int, String)] -> Int -> String\nfizzWith rules n = if null w then show n else w\n  where\n    w = concat [s | (d, s) <- rules, n `mod` d == 0]', hint: 'Collect the matching words with a comprehension and `concat` them.' }),
  ]),

  level('hs-92', 'Project: Run-Length Encoding', 'Squeeze repeated letters', [
    learn('Encoding', 'Run-length encoding replaces a run of equal items by a count and the item. `group` finds the runs.', L('import Data.List (group)', '', 'encode :: String -> [(Int, Char)]', 'encode = map (\\g -> (length g, head g)) . group', '', 'main = print (encode "aaabcc")')),
    predict(L('import Data.List (group)', '', 'main = print (map (\\g -> (length g, head g)) (group "aaabcc"))'), "[(3,'a'),(1,'b'),(2,'c')]", ["[('a',3),('b',1),('c',2)]", '[3,1,2]', '"3a1b2c"']),
    learn('Decoding', 'Going back is `replicate` for every pair, joined with `concatMap`.', L('decode :: [(Int, Char)] -> String', 'decode = concatMap (\\(n, c) -> replicate n c)', '', 'main = putStrLn (decode [(3, \'z\'), (2, \'!\')])')),
    predict("main = putStrLn (concatMap (\\(n, c) -> replicate n c) [(2, 'x'), (1, 'y')])", 'xxy', ['2x1y', 'xy', '"xxy"']),
    quiz('When does run-length encoding make the text longer?', 'When there are few repeated letters', ['Never', 'When the text is long', 'When there are digits only at the end'], '"abc" becomes "1a1b1c".'),
    fill('Repeat each character.', 'decode :: [(Int, Char)] -> String\ndecode = concatMap (\\(n, c) -> ___ n c)\n\nmain = putStrLn (decode [(2, \'a\')])', ['replicate'], 'It prints `aa`.'),
    code({ prompt: 'Write **`compress :: String -> String`**: each run becomes its count followed by the letter, but a count of 1 is left out.', starter: 'import Data.List (group)\n\ncompress :: String -> String\ncompress s = undefined', harness: 'main = do\n  putStrLn (compress "aaabccdddd")\n  putStrLn (compress "xyz")', expected: '3ab2c4d\nxyz', solution: 'import Data.List (group)\n\ncompress :: String -> String\ncompress = concatMap run . group\n  where\n    run [c] = [c]\n    run g = show (length g) ++ [head g]', hint: 'Group, then turn each group into text: a single letter stays as it is.' }),
    code({ prompt: 'Write **`expand :: String -> String`**, the reverse of compress. Counts can have several digits.', starter: 'import Data.Char (isDigit)\n\nexpand :: String -> String\nexpand s = undefined', harness: 'main = do\n  putStrLn (expand "3ab2c")\n  putStrLn (expand "12x")', expected: 'aaabcc\nxxxxxxxxxxxx', solution: 'import Data.Char (isDigit)\n\nexpand :: String -> String\nexpand s = case span isDigit s of\n  (_, []) -> []\n  ("", c : rest) -> c : expand rest\n  (ds, c : rest) -> replicate (read ds) c ++ expand rest', hint: '`span isDigit s` splits off the leading digits (maybe none) from the rest.' }),
  ]),

  level('hs-93', 'Project: Pascal\'s Triangle', 'Rows from rows', [
    learn('Next row', 'Each number is the sum of the two above it. Pad the row with a 0 on each side and add the two shifted copies.', L('next :: [Integer] -> [Integer]', 'next row = zipWith (+) (0 : row) (row ++ [0])', '', 'pascal :: [[Integer]]', 'pascal = iterate next [1]', '', 'main = mapM_ print (take 5 pascal)')),
    predict(L('next :: [Integer] -> [Integer]', 'next row = zipWith (+) (0 : row) (row ++ [0])', '', 'main = print (next [1, 3, 3, 1])'), '[1,4,6,4,1]', ['[4,6,4]', '[1,3,3,1,0]', '[1,6,6,1]']),
    predict(L('pascal :: [[Integer]]', 'pascal = iterate (\\row -> zipWith (+) (0 : row) (row ++ [0])) [1]', '', 'main = print (pascal !! 6 !! 3)'), '20', ['15', '6', '35']),
    quiz('What is the sum of row n (counting from 0)?', '2ⁿ', ['n²', 'n!', 'n + 1'], 'Each row doubles the sum of the one before.'),
    predict(L('pascal :: [[Integer]]', 'pascal = iterate (\\row -> zipWith (+) (0 : row) (row ++ [0])) [1]', '', 'main = print (map sum (take 5 pascal))'), '[1,2,4,8,16]', ['[1,2,3,4,5]', '[1,3,6,10,15]', '31']),
    fill('Pad on the right.', 'next :: [Integer] -> [Integer]\nnext row = zipWith (+) (0 : row) (row ___ [0])\n\nmain = print (next [1, 1])', ['++'], 'It prints `[1,2,1]`.'),
    code({ prompt: 'Write **`choose :: Int -> Int -> Integer`** (ways to pick k of n) by reading Pascal\'s triangle.', starter: 'choose :: Int -> Int -> Integer\nchoose n k = undefined', harness: 'main = do\n  print (choose 10 3)\n  print (choose 52 5)', expected: '120\n2598960', solution: 'pascal :: [[Integer]]\npascal = iterate (\\row -> zipWith (+) (0 : row) (row ++ [0])) [1]\n\nchoose :: Int -> Int -> Integer\nchoose n k = pascal !! n !! k', hint: 'Build `pascal` as in the lesson; the answer is row n, position k.' }),
  ]),

  level('hs-94', 'Project: Roman Numerals', 'Greedy conversion and back', [
    learn('Greedy', 'List the values from large to small, including the subtractive pairs like 900 = CM. Repeatedly take the largest value that still fits.', L(...ROMAN, '', 'main = mapM_ (putStrLn . toRoman) [3, 14, 2024]')),
    predict(L(...ROMAN, '', 'main = putStrLn (toRoman 1994)'), 'MCMXCIV', ['MDCCCCLXXXXIIII', 'MCMXCIIII', 'MXMIV']),
    predict(L(...ROMAN, '', 'main = putStrLn (toRoman 49)'), 'XLIX', ['IL', 'XXXXVIIII', 'XLVIIII']),
    quiz('Why is (900, "CM") in the table?', 'So the greedy method writes CM instead of DCCCC', ['900 is a prime', 'M cannot be used twice', 'To sort the table'], 'All six subtractive pairs are listed.'),
    learn('Reading numerals', 'To read a numeral, look at each letter\'s value: if it is smaller than the next one, subtract it, otherwise add it.', L('value :: Char -> Int', 'value c = maybe 0 id (lookup c (zip "IVXLCDM" [1, 5, 10, 50, 100, 500, 1000]))', '', 'main = print (map value "XIV")')),
    predict(L('value :: Char -> Int', 'value c = maybe 0 id (lookup c (zip "IVXLCDM" [1, 5, 10, 50, 100, 500, 1000]))', '', 'main = print (map value "MCM")'), '[1000,100,1000]', ['[1000,900]', '1900', '[1000,100,100]']),
    fill('Glue the numeral together.', 'toRoman :: Int -> String\ntoRoman 0 = ""\ntoRoman n = if n >= 10 then "X" ___ toRoman (n - 10) else replicate n \'I\'\n\nmain = putStrLn (toRoman 23)', ['++'], 'It prints `XXIII`.'),
    code({ prompt: 'Write **`fromRoman :: String -> Int`**.', starter: 'fromRoman :: String -> Int\nfromRoman s = undefined', harness: 'main = do\n  print (fromRoman "MCMXCIV")\n  print (fromRoman "LVIII")\n  print (fromRoman "IX")', expected: '1994\n58\n9', solution: 'fromRoman :: String -> Int\nfromRoman s = go (map value s)\n  where\n    value c = maybe 0 id (lookup c (zip "IVXLCDM" [1, 5, 10, 50, 100, 500, 1000]))\n    go (a : b : rest)\n      | a < b = go (b : rest) - a\n      | otherwise = a + go (b : rest)\n    go [a] = a\n    go [] = 0', hint: 'Turn letters into values, then walk the list comparing each value with the next.' }),
  ]),

  level('hs-95', 'Project: Balanced Brackets', 'A stack in action', [
    learn('Matching pairs', 'Push every opening bracket. A closing bracket must match the top of the stack, which is then popped. At the end the stack must be empty.', L(...BRACKETS, '', 'main = print (balanced "{[()()]}")')),
    predict(L(...BRACKETS, '', 'main = print (map balanced ["([])", "(]", "((", "a(b)c"])'), '[True,False,False,True]', ['[True,False,True,True]', '[True,True,False,True]', '[True,False,False,False]']),
    quiz('Why does this problem need a stack?', 'The most recent unclosed bracket must be closed first', ['To count the brackets', 'To sort the brackets', 'It does not; a counter is enough for all kinds'], 'A counter works for one kind of bracket, but not for `([)]`.'),
    learn('One kind of bracket', 'With only `(` and `)` a running depth is enough: it must never go below 0 and must end at 0.', L('depths :: String -> [Int]', 'depths s = scanl (+) 0 [if c == \'(\' then 1 else -1 | c <- s, c `elem` "()"]', '', 'main = print (depths "(()())")')),
    predict('main = print (scanl (+) 0 (map (\\c -> if c == \'(\' then 1 else -1) "(()"))', '[0,1,2,1]', ['[1,2,1]', '[0,1,0,1]', '1']),
    fill('At the end, nothing may be left open.', 'check :: String -> String -> Bool\ncheck stack [] = ___ stack\ncheck stack (\'(\' : cs) = check (\'(\' : stack) cs\ncheck (_ : stack) (\')\' : cs) = check stack cs\ncheck _ _ = False\n\nmain = print (check [] "(())")', ['null'], 'It prints `True`.'),
    code({ prompt: 'Write **`maxDepth :: String -> Int`**: the deepest nesting of parentheses (other characters are ignored).', starter: 'maxDepth :: String -> Int\nmaxDepth s = undefined', harness: 'main = do\n  print (maxDepth "(a(b)(c(d)))")\n  print (maxDepth "abc")', expected: '3\n0', solution: 'maxDepth :: String -> Int\nmaxDepth s = maximum (scanl (+) 0 [if c == \'(\' then 1 else -1 | c <- s, c `elem` "()"])', hint: 'The running depth from `scanl`, then its maximum.' }),
  ]),

  level('hs-96', 'Project: N-Queens', 'Search with comprehensions', [
    learn('One queen per row', 'Place queens row by row. A solution is a list of columns; a new queen is safe if no earlier queen shares its column or a diagonal (the column gap equals the row gap).', L(...QUEENS, '', 'main = print (queens 4)')),
    predict(L(...QUEENS, '', 'main = print (length (queens 6))'), '4', ['6', '0', '1']),
    predict(L(...QUEENS, '', 'main = print (head (queens 4))'), '[3,1,4,2]', ['[2,4,1,3]', '[1,2,3,4]', '[1,3,2,4]']),
    quiz('Why is "one queen per row" built in?', 'Two queens in one row attack each other, so each row has exactly one', ['To save memory', 'Because the board has only rows', 'It is not needed'], 'This shrinks the search a lot.'),
    quiz('In `safe`, what does `abs (q - c) /= d` check?', 'That the two queens are not on the same diagonal', ['That they are in different rows', 'That they are in different columns', 'That q is positive'], 'On a diagonal, the column gap equals the row gap d.'),
    fill('There is exactly one way to place zero queens.', [...QUEENS.slice(0, 3), '    go 0 = ___', ...QUEENS.slice(4), '', 'main = print (length (queens 5))'].join('\n'), ['[[]]'], 'It prints `10`.'),
    code({ prompt: 'Write **`showBoard :: Int -> [Int] -> [String]`**: draw a solution, one string per row, with `Q` for a queen and `.` elsewhere.', starter: 'showBoard :: Int -> [Int] -> [String]\nshowBoard n qs = undefined', harness: 'main = mapM_ putStrLn (showBoard 4 [2, 4, 1, 3])', expected: '.Q..\n...Q\nQ...\n..Q.', solution: 'showBoard :: Int -> [Int] -> [String]\nshowBoard n qs = [[if c == q then \'Q\' else \'.\' | c <- [1 .. n]] | q <- qs]', hint: 'For every queen column q, build a row of n cells.' }),
  ]),

  level('hs-97', 'Project: RPN Calculator', 'A stack machine', [
    learn('Reverse Polish notation', 'In RPN the operator comes after its operands: `3 4 +` means 3 + 4. Fold over the tokens with a stack: numbers are pushed, operators pop two values and push the result.', L(...RPN, '', 'main = print (rpn "3 4 + 2 *")')),
    predict(L(...RPN, '', 'main = print (rpn "3 4 + 2 *")'), '14', ['11', '24', '10']),
    predict(L(...RPN, '', 'main = print (rpn "10 2 -")'), '8', ['-8', '12', '5']),
    quiz('Why is the pattern `y : x : st` and not `x : y : st`?', 'The top of the stack is the second operand, which was pushed last', ['It makes no difference', 'It is alphabetical', 'To reverse the list'], 'For `10 2 -`, the stack is `[2, 10]`.'),
    predict(L(...RPN, '', 'main = print (rpn "2 3 4 * +")'), '14', ['20', '24', '9']),
    fill('Multiplication.', ['rpn :: String -> Int', 'rpn = head . foldl step [] . words', '  where', '    step (y : x : st) "*" = x ___ y : st', '    step st tok = read tok : st', '', 'main = print (rpn "6 7 *")'].join('\n'), ['*'], 'It prints `42`.'),
    code({ prompt: 'Write a safe version, **`rpnSafe :: String -> Either String Int`** with `+ - * /` (integer division). Errors: `"stack underflow"`, `"division by zero"`, `"bad token: …"`, and `"leftover values"` when more than one value remains.', starter: 'import Control.Monad (foldM)\nimport Data.Char (isDigit)\n\nrpnSafe :: String -> Either String Int\nrpnSafe s = undefined', harness: 'main = mapM_ (print . rpnSafe) ["3 4 + 2 *", "1 +", "1 2", "4 0 /", "2 x +"]', expected: 'Right 14\nLeft "stack underflow"\nLeft "leftover values"\nLeft "division by zero"\nLeft "bad token: x"', solution: 'import Control.Monad (foldM)\nimport Data.Char (isDigit)\n\nrpnSafe :: String -> Either String Int\nrpnSafe s = do\n  st <- foldM step [] (words s)\n  case st of\n    [v] -> Right v\n    [] -> Left "stack underflow"\n    _ -> Left "leftover values"\n  where\n    step (y : x : st) "+" = Right (x + y : st)\n    step (y : x : st) "-" = Right (x - y : st)\n    step (y : x : st) "*" = Right (x * y : st)\n    step (0 : _ : _) "/" = Left "division by zero"\n    step (y : x : st) "/" = Right (x `div` y : st)\n    step st tok\n      | tok `elem` ["+", "-", "*", "/"] = Left "stack underflow"\n      | all isDigit tok = Right (read tok : st)\n      | otherwise = Left ("bad token: " ++ tok)', hint: 'Use `foldM` in Either; each step returns `Right newStack` or `Left message`.' }),
  ]),

  level('hs-98', 'Project: Text Layout', 'Wrapping and aligning', [
    learn('Greedy wrapping', 'Fill each line with as many words as fit in the width, then start a new line.', L(...WRAP, '', 'main = mapM_ putStrLn (wrap 12 "the quick brown fox jumps over the lazy dog")')),
    predict(L(...WRAP, '', 'main = mapM_ putStrLn (wrap 10 "the quick brown fox jumps")'), 'the quick\nbrown fox\njumps', ['the quick brown\nfox jumps', 'the\nquick\nbrown\nfox\njumps', 'the quick b\nrown fox j\numps']),
    quiz('Why add 1 in `len + 1 + length x`?', 'For the space between words', ['For the newline', 'Because lists start at 1', 'To round up'], 'Words on a line are joined by single spaces.'),
    learn('Padding', '`replicate` with a count of 0 or less gives an empty list, which makes padding easy.', L('padRight :: Int -> String -> String', 'padRight n s = s ++ replicate (n - length s) \'.\'', '', 'main = do', '  putStrLn (padRight 6 "ab")', '  putStrLn (padRight 2 "long")')),
    predict('main = print (replicate (-2) \'x\')', '""', ['error', '"xx"', '"-2"']),
    fill('Pad on the left.', 'padLeft :: Int -> String -> String\npadLeft n s = replicate (n - length s) \'.\' ___ s\n\nmain = putStrLn (padLeft 5 "42")', ['++'], 'It prints `...42`.'),
    code({ prompt: 'Write **`table :: [(String, Int)] -> [String]`**: names padded on the right to the longest name, a space, then numbers padded on the left to the widest number.', starter: 'table :: [(String, Int)] -> [String]\ntable rows = undefined', harness: 'main = mapM_ (putStrLn . map (\\c -> if c == \' \' then \'_\' else c)) (table [("apple", 3), ("kiwi", 12), ("banana", 100)])', expected: 'apple____3\nkiwi____12\nbanana_100', solution: 'table :: [(String, Int)] -> [String]\ntable rows = [padR nw n ++ " " ++ padL vw (show v) | (n, v) <- rows]\n  where\n    nw = maximum (map (length . fst) rows)\n    vw = maximum (map (length . show . snd) rows)\n    padR w s = s ++ replicate (w - length s) \' \'\n    padL w s = replicate (w - length s) \' \' ++ s', hint: 'Find both widths with `maximum`, then pad each part. (The test shows spaces as `_`.)' }),
  ]),

  level('hs-99', 'Project: Inventory', 'Commands, Either and foldM', [
    learn('Commands as data', 'Describe each change as a value of a data type, then apply the commands one by one. A command can fail, so `apply` returns Either, and `foldM` stops at the first failure.', L('import Control.Monad (foldM)', '', ...INVENTORY, '', ...APPLY, '', 'main = print (foldM apply [] [Add "apple" 3, Remove "apple" 1])')),
    predict(L('import Control.Monad (foldM)', '', ...INVENTORY, '', ...APPLY, '', 'main = print (foldM apply [] [Add "pear" 2, Remove "pear" 5, Add "fig" 1])'), 'Left "not enough pear"', ['Right [("pear",-3),("fig",1)]', 'Right [("fig",1)]', 'Left "not enough fig"']),
    predict(L('import Control.Monad (foldM)', '', ...INVENTORY, '', ...APPLY, '', 'main = print (foldM apply [] [Add "a" 1, Add "b" 2, Add "a" 4])'), 'Right [("a",5),("b",2)]', ['Right [("a",1),("b",2),("a",4)]', 'Right [("b",2),("a",5)]', 'Right [("a",4),("b",2)]']),
    quiz('Why use `foldM` rather than `foldl` here?', 'Each step returns an Either, and foldM chains those steps, stopping at the first Left', ['foldl cannot handle strings', 'foldM is faster', 'foldM sorts the commands'], 'It is a fold inside the Either monad.'),
    quiz('What is the benefit of making commands a data type?', 'They can be stored, inspected, replayed or tested before they are applied', ['They run faster', 'They cannot fail', 'Haskell requires it'], 'A list of commands is just data.'),
    parsons('Apply a list of commands.', ['run :: [Cmd] -> Either String [(String, Int)]', 'run cmds = foldM apply [] cmds'], ['run cmds = foldl apply [] cmds']),
    code({ prompt: 'Write **`apply`** for the inventory: `Add` adds to the count; `Remove` fails with `"not enough <item>"` if there are too few (or the item is missing). Use the `bump` helper.', starter: ['import Control.Monad (foldM)', '', ...INVENTORY, '', 'apply :: [(String, Int)] -> Cmd -> Either String [(String, Int)]', 'apply inv cmd = undefined'].join('\n'), harness: 'main = do\n  print (foldM apply [] [Add "nut" 5, Remove "nut" 2])\n  print (foldM apply [] [Remove "bolt" 1])', expected: 'Right [("nut",3)]\nLeft "not enough bolt"', solution: ['import Control.Monad (foldM)', '', ...INVENTORY, '', ...APPLY].join('\n'), hint: 'For Remove, `lookup` the item and compare its count with n.' }),
  ]),

  level('hs-100', 'Final Boss: The Lambda Throne', 'Everything you have learned', [
    predict(L('import Data.List (partition)', '', 'main = print (let (evens, odds) = partition even [1 .. 6] in sum evens - sum odds)'), '3', ['-3', '21', '0']),
    predict('main = print (mapM (\\x -> if x > 0 then Just x else Nothing) [3, 0])', 'Nothing', ['Just [3]', 'Just [3,0]', '[Just 3,Nothing]']),
    predict('main = print (zip [1, 2] (zip "ab" [True, False]))', "[(1,('a',True)),(2,('b',False))]", ["[(1,'a',True),(2,'b',False)]", "[((1,'a'),True),((2,'b'),False)]", 'error']),
    quiz('Which feature lets `take 5 [1 ..]` finish?', 'Lazy evaluation', ['Type classes', 'Pattern matching', 'The IO monad'], 'Only the five needed items are ever built.'),
    code({ prompt: 'Write **`spiral :: [[Int]] -> [Int]`**: read a matrix clockwise from the outside in. Hint: take the first row, then rotate what is left.', starter: 'import Data.List (transpose)\n\nspiral :: [[Int]] -> [Int]\nspiral m = undefined', harness: 'main = do\n  print (spiral [[1, 2, 3], [4, 5, 6], [7, 8, 9]])\n  print (spiral [[1, 2], [3, 4], [5, 6]])', expected: '[1,2,3,6,9,8,7,4,5]\n[1,2,4,6,5,3]', solution: 'import Data.List (transpose)\n\nspiral :: [[Int]] -> [Int]\nspiral [] = []\nspiral (r : rs) = r ++ spiral (reverse (transpose rs))', hint: '`reverse (transpose rs)` turns the rest of the matrix a quarter turn anticlockwise.' }),
    code({ prompt: 'Write **`change :: Int -> [Int] -> Integer`**: how many ways to make an amount from the coin values (each coin can be used any number of times; order does not matter).', starter: 'change :: Int -> [Int] -> Integer\nchange amount coins = undefined', harness: 'main = do\n  print (change 10 [1, 2, 5])\n  print (change 30 [25, 10, 5, 1])', expected: '10\n18', solution: 'change :: Int -> [Int] -> Integer\nchange 0 _ = 1\nchange _ [] = 0\nchange n (c : cs)\n  | n < 0 = 0\n  | otherwise = change (n - c) (c : cs) + change n cs', hint: 'Either use the first coin (and keep it available) or skip it for good.' }),
    code({ prompt: 'Write **`msort :: [Int] -> [Int]`**, merge sort: split in half, sort both halves, merge them.', starter: 'msort :: [Int] -> [Int]\nmsort xs = undefined', harness: 'main = do\n  print (msort [5, 2, 9, 1, 5, 6])\n  print (msort [])', expected: '[1,2,5,5,6,9]\n[]', solution: 'msort :: [Int] -> [Int]\nmsort [] = []\nmsort [x] = [x]\nmsort xs = merge (msort a) (msort b)\n  where\n    (a, b) = splitAt (length xs `div` 2) xs\n    merge [] ys = ys\n    merge xs\' [] = xs\'\n    merge (x : xt) (y : yt)\n      | x <= y = x : merge xt (y : yt)\n      | otherwise = y : merge (x : xt) yt', hint: '`splitAt (length xs `div` 2)`, recursion, then a `merge` of two sorted lists.' }),
  ], true),
];
