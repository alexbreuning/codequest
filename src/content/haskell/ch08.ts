// Haskell chapter 8: practical data structures and algorithms.
import { L, code, fill, learn, level, predict, quiz } from '../helpers';

const QUEUE = [
  'data Queue a = Queue [a] [a]',
  '',
  'empty :: Queue a',
  'empty = Queue [] []',
  '',
  'enqueue :: a -> Queue a -> Queue a',
  'enqueue x (Queue front back) = Queue front (x : back)',
  '',
  'dequeue :: Queue a -> Maybe (a, Queue a)',
  'dequeue (Queue [] []) = Nothing',
  'dequeue (Queue [] back) = dequeue (Queue (reverse back) [])',
  'dequeue (Queue (x : front) back) = Just (x, Queue front back)',
];

const GRAPH = [
  'graph :: [(Int, [Int])]',
  'graph = [(1, [2, 3]), (2, [4]), (3, [4]), (4, [5]), (5, [])]',
  '',
  'neighbours :: Int -> [Int]',
  'neighbours x = maybe [] id (lookup x graph)',
];

const NEIGHBOURS = [
  'neighbours :: [String] -> Int -> Int -> [Char]',
  'neighbours g r c =',
  '  [ g !! r\' !! c\'',
  '  | (dr, dc) <- [(-1, 0), (1, 0), (0, -1), (0, 1)]',
  '  , let r\' = r + dr',
  '  , let c\' = c + dc',
  '  , r\' >= 0, r\' < length g, c\' >= 0, c\' < length (head g)',
  '  ]',
];

export default [
  level('hs-71', 'Association Lists', 'Key-value pairs in a plain list', [
    learn('Lookup tables', 'A list of pairs is the simplest dictionary. `lookup key table` finds the first pair with that key and returns its value in a Maybe.', L('phone :: [(String, String)]', 'phone = [("ann", "555-1234"), ("bob", "555-9876")]', '', 'main = do', '  print (lookup "bob" phone)', '  print (lookup "cy" phone)')),
    predict('main = print (lookup 2 [(1, "a"), (2, "b"), (2, "c")])', 'Just "b"', ['Just "c"', 'Just ["b","c"]', 'Nothing'], 'lookup stops at the first match.'),
    learn('Updating', 'Lists cannot change, so "updating" builds a new table: remove the old pair and add the new one.', L('set :: Eq k => k -> v -> [(k, v)] -> [(k, v)]', 'set k v kvs = (k, v) : filter ((/= k) . fst) kvs', '', 'main = print (set "x" 1 [("y", 2), ("x", 0)])')),
    predict(L('set :: Eq k => k -> v -> [(k, v)] -> [(k, v)]', 'set k v kvs = (k, v) : filter ((/= k) . fst) kvs', '', 'main = print (set "a" 9 [("a", 1), ("b", 2)])'), '[("a",9),("b",2)]', ['[("a",1),("b",2),("a",9)]', '[("a",9),("a",1),("b",2)]', '[("b",2)]']),
    quiz('Why does `lookup` return a Maybe?', 'The key might not be in the table', ['Tables are lazy', 'Keys can be numbers', 'It returns every match'], 'Nothing means "not found", without crashing.'),
    predict("main = print (map fst [(1, 'x'), (2, 'y')], map snd [(1, 'x'), (2, 'y')])", '([1,2],"xy")', ["([1,2],['x','y'])", '([1,2],[x,y])', '(1,\'x\')'], 'A list of Char is shown as a string.'),
    fill('Find the value for "k".', 'main = print (___ "k" [("k", True)])', ['lookup'], 'It prints `Just True`.'),
    code({ prompt: 'Write **`addCount :: String -> [(String, Int)] -> [(String, Int)]`**: add 1 to the count for the key, or append `(key, 1)` at the end if it is missing. Keep the order.', starter: 'addCount :: String -> [(String, Int)] -> [(String, Int)]\naddCount k table = undefined', harness: 'main = do\n  print (addCount "b" [("a", 1), ("b", 2)])\n  print (addCount "c" [("a", 1)])', expected: '[("a",1),("b",3)]\n[("a",1),("c",1)]', solution: 'addCount :: String -> [(String, Int)] -> [(String, Int)]\naddCount k [] = [(k, 1)]\naddCount k ((k\', n) : rest)\n  | k == k\' = (k\', n + 1) : rest\n  | otherwise = (k\', n) : addCount k rest', hint: 'Recurse through the list; the empty list means the key was missing.' }),
  ]),

  level('hs-72', 'Sorting and Grouping', 'sort, sortOn, group', [
    learn('Data.List', '`sort` orders a list, `sortOn f` orders by a key, and `group` collects **adjacent** equal items into sublists.', L('import Data.List (group, sort, sortOn)', '', 'main = do', '  print (sort [3, 1, 2])', '  print (sortOn negate [3, 1, 2])', '  print (group "aabccc")')),
    predict(L('import Data.List (group)', '', 'main = print (group [1, 1, 2, 1])'), '[[1,1],[2],[1]]', ['[[1,1,1],[2]]', '[1,2,1]', '[[1],[2]]'], 'Only neighbours are grouped.'),
    predict(L('import Data.List (group, sort)', '', 'main = print (map (\\g -> (head g, length g)) (group (sort "banana")))'), "[('a',3),('b',1),('n',2)]", ["[('b',1),('a',3),('n',2)]", '[3,1,2]', "[('a',1),('n',1),('a',1)]"], 'Sorting first puts equal letters next to each other.'),
    learn('Custom orders', '`sortBy (comparing f)` is like `sortOn f`. Wrap a key in `Down` to sort in reverse.', L('import Data.List (sortBy, sortOn)', 'import Data.Ord (comparing, Down (..))', '', 'main = do', '  print (sortBy (comparing snd) [(1, \'c\'), (2, \'a\')])', '  print (sortOn Down [2, 9, 4])')),
    quiz('Why sort before `group` when counting?', '`group` only joins equal items that are next to each other', ['`group` needs numbers', 'It is faster but not needed', 'To remove duplicates'], 'Without sorting, "aba" gives three groups.'),
    predict(L('import Data.List (sortOn)', '', 'main = print (sortOn length ["ccc", "a", "bb"])'), '["a","bb","ccc"]', ['["ccc","bb","a"]', '["a","ccc","bb"]', '[1,2,3]']),
    fill('Sort the pairs by their second part.', 'import Data.List (sortOn)\n\nmain = print (___ snd [(1, \'b\'), (2, \'a\')])', ['sortOn'], "It prints `[(2,'a'),(1,'b')]`."),
    code({ prompt: 'Write **`mostCommon :: String -> Char`** returning the letter that appears most often.', starter: 'import Data.List (group, sort, maximumBy)\nimport Data.Ord (comparing)\n\nmostCommon :: String -> Char\nmostCommon s = undefined', harness: 'main = do\n  print (mostCommon "abracadabra")\n  print (mostCommon "hello")', expected: "'a'\n'l'", solution: 'import Data.List (group, sort, maximumBy)\nimport Data.Ord (comparing)\n\nmostCommon :: String -> Char\nmostCommon s = head (maximumBy (comparing length) (group (sort s)))', hint: 'Sort, group, then pick the longest group with `maximumBy (comparing length)`.' }),
  ]),

  level('hs-73', 'Characters', 'Data.Char helpers', [
    learn('Data.Char', 'Data.Char has tests like `isDigit`, `isAlpha`, `isUpper` and `isSpace`, conversions like `toUpper`, and `ord`/`chr` to go between a character and its code.', L('import Data.Char (chr, isDigit, ord, toUpper)', '', 'main = do', '  putStrLn (map toUpper "shout")', '  print (filter isDigit "r2d2")', '  print (ord \'a\', chr 65)')),
    predict(L('import Data.Char (toUpper)', '', 'main = print (map toUpper "hi!")'), '"HI!"', ['"Hi!"', 'HI!', '"HI"']),
    predict(L('import Data.Char (chr, ord)', '', "main = print (ord 'A', chr 98)"), "(65,'b')", ["(65,'B')", '(97,\'b\')', "('A',98)"]),
    predict(L('import Data.Char (isDigit)', '', 'main = print (filter isDigit "a1b22c")'), '"122"', ['122', '"abc"', '[1,2,2]']),
    quiz('What does `digitToInt \'7\'` give?', 'The number 7', ["The character '7'", '55, the character code', 'An error'], '`ord \'7\'` would be 55.'),
    predict(L('import Data.Char (digitToInt)', '', 'main = print (sum (map digitToInt "1234"))'), '10', ['1234', '"10"', '202']),
    fill('Capitalise the first letter.', 'import Data.Char (toUpper)\n\ncap :: String -> String\ncap (c : cs) = ___ c : cs\ncap [] = []\n\nmain = putStrLn (cap "hello")', ['toUpper'], 'It prints `Hello`.'),
    code({ prompt: 'Write **`rot13 :: String -> String`**: shift every letter 13 places along the alphabet (wrapping around), keeping case; other characters stay.', starter: 'import Data.Char (chr, isLower, isUpper, ord)\n\nrot13 :: String -> String\nrot13 s = undefined', harness: 'main = putStrLn (rot13 "Hello, World!")', expected: 'Uryyb, Jbeyq!', solution: 'import Data.Char (chr, isLower, isUpper, ord)\n\nrot13 :: String -> String\nrot13 = map rot\n  where\n    rot c\n      | isUpper c = shift \'A\' c\n      | isLower c = shift \'a\' c\n      | otherwise = c\n    shift base c = chr (ord base + (ord c - ord base + 13) `mod` 26)', hint: 'Turn a letter into 0–25 with `ord c - ord base`, add 13, take `mod` 26, and turn it back.' }),
  ]),

  level('hs-74', 'Text Processing', 'lines, words and pipelines', [
    learn('Splitting and joining', '`words` splits on any run of spaces, `lines` on newlines. `unwords` and `unlines` join them back.', L('main = do', '  print (words "split  these words")', '  print (lines "one\\ntwo")', '  putStrLn (unwords ["a", "b"])')),
    predict('main = print (words "  two   spaces ")', '["two","spaces"]', ['["","two","","","spaces",""]', '["two spaces"]', '2']),
    predict('main = print (length (lines "a\\nb\\nc"))', '3', ['5', '2', '1']),
    learn('Pipelines', 'Text tasks become a chain of small functions: normalise, split, sort, group, count.', L('import Data.Char (toLower)', 'import Data.List (group, sort)', '', 'wordFreq :: String -> [(String, Int)]', 'wordFreq = map (\\ws -> (head ws, length ws)) . group . sort . words . map toLower', '', 'main = print (wordFreq "To be or not to be")')),
    quiz('What does `unwords . words` do to a string?', 'Collapses runs of spaces into single spaces and trims the ends', ['Nothing at all', 'Reverses the words', 'Removes every space'], 'Splitting throws the spacing away; joining uses one space.'),
    predict('main = putStrLn (unwords (reverse (words "one two three")))', 'three two one', ['eerht owt eno', 'one two three', '["three","two","one"]']),
    fill('Count the words.', 'main = print (length (___ "count these words"))', ['words'], 'It prints `3`.'),
    code({ prompt: 'Write **`longestWord :: String -> String`**: the longest word (the first one if there is a tie).', starter: 'longestWord :: String -> String\nlongestWord s = undefined', harness: 'main = do\n  putStrLn (longestWord "the quick brown fox")\n  putStrLn (longestWord "a bb cc d")', expected: 'quick\nbb', solution: 'longestWord :: String -> String\nlongestWord s = foldl pick "" (words s)\n  where\n    pick best w = if length w > length best then w else best', hint: 'Fold over `words s`, keeping a word only if it is strictly longer.' }),
  ]),

  level('hs-75', 'Stacks and Queues', 'Lists as data structures', [
    learn('A stack', 'A list is already a stack: push with `:`, pop by matching `x : rest`. Both are O(1).', L('push :: a -> [a] -> [a]', 'push = (:)', '', 'pop :: [a] -> Maybe (a, [a])', 'pop [] = Nothing', 'pop (x : xs) = Just (x, xs)', '', 'main = print (pop (push 3 (push 2 [])))')),
    predict(L('push :: a -> [a] -> [a]', 'push = (:)', '', 'main = print (push 3 (push 2 (push 1 [])))'), '[3,2,1]', ['[1,2,3]', '3', '[3]']),
    learn('A queue', 'A queue takes from the front and adds at the back. Two lists make both cheap: add to `back`, take from `front`, and reverse `back` only when `front` runs out.', L(...QUEUE, '', 'main = print (fmap fst (dequeue (enqueue 2 (enqueue 1 empty))))')),
    quiz('Why does the queue use two lists?', 'Adding at the end of one list is slow; reversing only now and then keeps both ends cheap', ['Haskell needs pairs', 'To store keys and values', 'For thread safety'], 'Each item is reversed at most once.'),
    predict(L(...QUEUE, '', 'main = print (fmap fst (dequeue (enqueue 3 (enqueue 2 (enqueue 1 empty)))))'), 'Just 1', ['Just 3', 'Nothing', '1'], 'First in, first out.'),
    predict('main = print (foldl (flip (:)) [] [1, 2, 3])', '[3,2,1]', ['[1,2,3]', '6', '[[3],[2],[1]]'], 'Pushing every item onto a stack reverses the list.'),
    fill('Pop the top of the stack.', 'pop :: [a] -> Maybe (a, [a])\npop [] = Nothing\npop (x : xs) = Just (x, ___)\n\nmain = print (pop [1, 2])', ['xs'], 'It prints `Just (1,[2])`.'),
    code({ prompt: 'An editor gets commands. Write **`process :: [String] -> [String]`**: `"undo"` removes the latest kept word (if any), every other word is kept. Return the kept words in order.', starter: 'process :: [String] -> [String]\nprocess cmds = undefined', harness: 'main = do\n  print (process ["a", "b", "undo", "c"])\n  print (process ["undo", "x", "undo", "undo"])', expected: '["a","c"]\n[]', solution: 'process :: [String] -> [String]\nprocess cmds = reverse (foldl step [] cmds)\n  where\n    step (_ : st) "undo" = st\n    step [] "undo" = []\n    step st w = w : st', hint: 'Keep a stack: push words, pop on "undo", reverse at the end.' }),
  ]),

  level('hs-76', 'Lazy Memoization', 'Lists that remember', [
    learn('Self-referencing lists', 'Because lists are lazy, a list can be defined using itself. Each element is computed once and then remembered.', L('fibs :: [Integer]', 'fibs = 0 : 1 : zipWith (+) fibs (tail fibs)', '', 'main = print (take 10 fibs)')),
    predict(L('fibs :: [Integer]', 'fibs = 0 : 1 : zipWith (+) fibs (tail fibs)', '', 'main = print (take 8 fibs)'), '[0,1,1,2,3,5,8,13]', ['[1,1,2,3,5,8,13,21]', '[0,1,2,3,4,5,6,7]', 'it loops forever']),
    predict(L('fibs :: [Integer]', 'fibs = 0 : 1 : zipWith (+) fibs (tail fibs)', '', 'main = print (fibs !! 30)'), '832040', ['514229', '1346269', 'it takes forever'], 'Fast, because each value is reused.'),
    learn('Memo tables', 'For any recursive function on 0, 1, 2, …, store the answers in a lazy list and look earlier answers up instead of recomputing them.', L('ways :: [Integer]', 'ways = map w [0 ..]', '  where', '    w 0 = 1', '    w 1 = 1', '    w n = ways !! (n - 1) + ways !! (n - 2)', '', 'main = print (ways !! 40)')),
    quiz('Why is the naive `fib n = fib (n - 1) + fib (n - 2)` slow?', 'It recomputes the same values exponentially many times', ['Integers are slow', 'Recursion is not allowed', 'It is not lazy enough'], 'fib 30 calls fib 2 hundreds of thousands of times.'),
    predict(L('ways :: [Integer]', 'ways = map w [0 ..]', '  where', '    w 0 = 1', '    w 1 = 1', '    w n = ways !! (n - 1) + ways !! (n - 2)', '', 'main = print (ways !! 10)'), '89', ['55', '144', '10']),
    fill('Finish the Fibonacci list.', 'fibs :: [Integer]\nfibs = 0 : 1 : zipWith (+) fibs (___ fibs)\n\nmain = print (take 5 fibs)', ['tail'], 'It prints `[0,1,1,2,3]`.'),
    code({ prompt: 'Define the infinite list **`tribs :: [Integer]`**: it starts `0, 0, 1`, and each next number is the sum of the previous three.', starter: 'tribs :: [Integer]\ntribs = undefined', harness: 'main = print (take 10 tribs)', expected: '[0,0,1,1,2,4,7,13,24,44]', solution: 'tribs :: [Integer]\ntribs = 0 : 0 : 1 : zipWith (+) (zipWith (+) tribs (tail tribs)) (drop 2 tribs)', hint: 'Like fibs, but add three shifted copies: `tribs`, `tail tribs` and `drop 2 tribs`.' }),
  ]),

  level('hs-77', 'Matrices', 'Lists of lists', [
    learn('Rows and columns', 'A matrix is a list of rows. `transpose` turns rows into columns; `zipWith (zipWith f)` combines two matrices cell by cell.', L('import Data.List (transpose)', '', 'main = do', '  print (transpose [[1, 2], [3, 4]])', '  print (zipWith (zipWith (+)) [[1, 2]] [[10, 20]])')),
    predict(L('import Data.List (transpose)', '', 'main = print (transpose [[1, 2, 3], [4, 5, 6]])'), '[[1,4],[2,5],[3,6]]', ['[[1,2,3],[4,5,6]]', '[[4,5,6],[1,2,3]]', '[[1,4,2,5,3,6]]']),
    predict('main = print (zipWith (zipWith (+)) [[1, 2], [3, 4]] [[10, 20], [30, 40]])', '[[11,22],[33,44]]', ['[11,22,33,44]', '[[10,40],[90,160]]', '100']),
    learn('Multiplication', 'Each cell of a product is a row of the first matrix dotted with a column of the second, and `transpose` gives the columns.', L('import Data.List (transpose)', '', 'mmul :: [[Int]] -> [[Int]] -> [[Int]]', 'mmul a b = [[sum (zipWith (*) row col) | col <- transpose b] | row <- a]', '', 'main = print (mmul [[1, 2], [3, 4]] [[5, 6], [7, 8]])')),
    predict(L('import Data.List (transpose)', '', 'mmul :: [[Int]] -> [[Int]] -> [[Int]]', 'mmul a b = [[sum (zipWith (*) row col) | col <- transpose b] | row <- a]', '', 'main = print (mmul [[1, 2], [3, 4]] [[0, 1], [1, 0]])'), '[[2,1],[4,3]]', ['[[1,2],[3,4]]', '[[3,4],[1,2]]', '[[0,2],[3,0]]'], 'Multiplying by this matrix swaps the columns.'),
    quiz('What happens to the first row of a matrix under `transpose`?', 'It becomes the first column', ['It becomes the last row', 'It is reversed', 'It is removed'], 'Rows and columns trade places.'),
    predict(L('import Data.List (transpose)', '', 'main = print (map sum (transpose [[1, 2], [3, 4], [5, 6]]))'), '[9,12]', ['[3,7,11]', '21', '[1,3,5]'], 'Column sums.'),
    code({ prompt: 'Write **`identity :: Int -> [[Int]]`**, the n×n matrix with 1s on the diagonal and 0s elsewhere.', starter: 'identity :: Int -> [[Int]]\nidentity n = undefined', harness: 'main = do\n  print (identity 3)\n  print (identity 1)', expected: '[[1,0,0],[0,1,0],[0,0,1]]\n[[1]]', solution: 'identity :: Int -> [[Int]]\nidentity n = [[if i == j then 1 else 0 | j <- [1 .. n]] | i <- [1 .. n]]', hint: 'A nested comprehension over row i and column j.' }),
  ]),

  level('hs-78', 'Grids', 'Coordinates and neighbours', [
    learn('A grid of characters', 'Puzzles often come as lines of text. `grid !! r !! c` reads row r, column c. Pair items with their positions using `zip [0 ..]`.', L('grid :: [String]', 'grid = ["#..", ".#.", "..#"]', '', 'main = do', '  print (grid !! 1 !! 1)', '  print [(r, c) | (r, row) <- zip [0 ..] grid, (c, ch) <- zip [0 ..] row, ch == \'#\']')),
    predict(L('grid :: [String]', 'grid = ["ab", "cd"]', '', 'main = print (grid !! 1 !! 0)'), "'c'", ["'b'", '"c"', "'d'"]),
    predict('main = print (length (filter (== \'#\') (concat ["#.#", "..#"])))', '3', ['2', '6', '1']),
    learn('Neighbours', 'Check the bounds before indexing, because `!!` crashes outside the list.', L(...NEIGHBOURS, '', 'main = putStrLn (neighbours ["abc", "def", "ghi"] 1 1)')),
    predict(L(...NEIGHBOURS, '', 'main = putStrLn (neighbours ["abc", "def", "ghi"] 0 0)'), 'db', ['bd', 'bde', 'abd'], 'Up and left are outside the grid.'),
    quiz('Why check bounds before using `!!`?', 'An index outside the list crashes the program', ['It is faster', 'Negative indexes count from the end', 'The compiler requires it'], 'Unlike some languages, there is no wrap-around.'),
    predict("main = print [(r, c) | (r, row) <- zip [0 ..] [\".#\", \"#.\"], (c, ch) <- zip [0 ..] row, ch == '#']", '[(0,1),(1,0)]', ['[(1,0),(0,1)]', '[(0,0),(1,1)]', '2']),
    code({ prompt: 'Write **`countMines :: [String] -> [[Int]]`**: for every cell, count the `*` cells among its 8 neighbours.', starter: 'countMines :: [String] -> [[Int]]\ncountMines g = undefined', harness: 'main = print (countMines ["*..", "...", "..*"])', expected: '[[0,1,0],[1,2,1],[0,1,0]]', solution: 'countMines :: [String] -> [[Int]]\ncountMines g =\n  [ [ length\n        [ ()\n        | dr <- [-1, 0, 1], dc <- [-1, 0, 1], (dr, dc) /= (0, 0)\n        , let r\' = r + dr, let c\' = c + dc\n        , r\' >= 0, r\' < h, c\' >= 0, c\' < w\n        , g !! r\' !! c\' == \'*\'\n        ]\n    | c <- [0 .. w - 1]\n    ]\n  | r <- [0 .. h - 1]\n  ]\n  where\n    h = length g\n    w = length (head g)', hint: 'For each (r, c), try all 8 offsets, keep those inside the grid that hold a `*`.' }),
  ]),

  level('hs-79', 'Graph Search', 'Breadth-first and depth-first', [
    learn('Breadth-first search', 'Keep a **queue** of nodes to visit and a list of nodes already seen. Take the front node, skip it if seen, otherwise record it and add its neighbours to the back.', L(...GRAPH, '', 'bfs :: Int -> [Int]', 'bfs start = go [start] []', '  where', '    go [] seen = reverse seen', '    go (x : queue) seen', '      | x `elem` seen = go queue seen', '      | otherwise = go (queue ++ neighbours x) (x : seen)', '', 'main = print (bfs 1)')),
    predict(L(...GRAPH, '', 'bfs :: Int -> [Int]', 'bfs start = go [start] []', '  where', '    go [] seen = reverse seen', '    go (x : queue) seen', '      | x `elem` seen = go queue seen', '      | otherwise = go (queue ++ neighbours x) (x : seen)', '', 'main = print (bfs 3)'), '[3,4,5]', ['[1,3,4,5]', '[3]', '[3,4]']),
    learn('Depth-first search', 'Put the neighbours at the **front** instead and the queue becomes a stack: the search goes deep before it goes wide.', L(...GRAPH, '', 'dfs :: Int -> [Int]', 'dfs start = go [start] []', '  where', '    go [] seen = reverse seen', '    go (x : stack) seen', '      | x `elem` seen = go stack seen', '      | otherwise = go (neighbours x ++ stack) (x : seen)', '', 'main = print (dfs 1)')),
    predict(L(...GRAPH, '', 'dfs :: Int -> [Int]', 'dfs start = go [start] []', '  where', '    go [] seen = reverse seen', '    go (x : stack) seen', '      | x `elem` seen = go stack seen', '      | otherwise = go (neighbours x ++ stack) (x : seen)', '', 'main = print (dfs 1)'), '[1,2,4,5,3]', ['[1,2,3,4,5]', '[1,3,4,5,2]', '[5,4,2,3,1]'], 'It follows 2 → 4 → 5 all the way before coming back for 3.'),
    quiz('Which search finds the shortest path (fewest edges) first?', 'Breadth-first search', ['Depth-first search', 'Both always', 'Neither'], 'BFS visits everything at distance 1, then 2, and so on.'),
    predict(L(...GRAPH, '', 'main = print (neighbours 9)'), '[]', ['Nothing', 'error', '[9]'], '`maybe [] id` turns a missing key into an empty list.'),
    fill('Add the neighbours to the back of the queue.', 'graph :: [(Int, [Int])]\ngraph = [(1, [2]), (2, [])]\n\nbfs :: [Int] -> [Int] -> [Int]\nbfs [] seen = reverse seen\nbfs (x : queue) seen\n  | x `elem` seen = bfs queue seen\n  | otherwise = bfs (queue ___ maybe [] id (lookup x graph)) (x : seen)\n\nmain = print (bfs [1] [])', ['++'], 'It prints `[1,2]`.'),
    code({ prompt: 'Write **`dist :: Int -> Int -> Maybe Int`**: the fewest edges from one node to another, or Nothing if unreachable. Keep `(node, distance)` pairs in the queue.', starter: 'graph :: [(Int, [Int])]\ngraph = [(1, [2, 3]), (2, [4]), (3, [4]), (4, [5]), (5, []), (6, [1])]\n\ndist :: Int -> Int -> Maybe Int\ndist from to = undefined', harness: 'main = do\n  print (dist 1 5)\n  print (dist 5 1)\n  print (dist 6 6)', expected: 'Just 3\nNothing\nJust 0', solution: 'graph :: [(Int, [Int])]\ngraph = [(1, [2, 3]), (2, [4]), (3, [4]), (4, [5]), (5, []), (6, [1])]\n\ndist :: Int -> Int -> Maybe Int\ndist from to = go [(from, 0)] []\n  where\n    go [] _ = Nothing\n    go ((x, d) : queue) seen\n      | x == to = Just d\n      | x `elem` seen = go queue seen\n      | otherwise = go (queue ++ [(y, d + 1) | y <- next x]) (x : seen)\n    next x = maybe [] id (lookup x graph)', hint: 'BFS, but each queue item carries its distance; neighbours get distance + 1.' }),
  ]),

  level('hs-80', 'Boss: The Data Dungeon', 'Tables, text, grids and graphs', [
    predict(L('import Data.List (group, sort)', '', 'main = print (map length (group (sort "mississippi")))'), '[4,1,2,4]', ['[1,4,2,4]', '[4,4,2,1]', '11'], 'Sorted: iiiimppssss.'),
    predict(L('import Data.Char (isUpper)', '', 'main = putStrLn (filter isUpper "Portable Network Graphics")'), 'PNG', ['"PNG"', 'png', 'P N G']),
    predict(L('import Data.List (transpose)', '', 'main = print (transpose ["abc", "de"])'), '["ad","be","c"]', ['["ad","be"]', '["abc","de"]', 'error'], '`transpose` skips rows that have run out.'),
    quiz('Which data structure does breadth-first search use for the nodes still to visit?', 'A queue', ['A stack', 'A sorted list', 'A matrix'], 'First in, first out.'),
    code({ prompt: 'Write **`acronym :: String -> String`**: the upper-cased first letter of each word.', starter: 'import Data.Char (toUpper)\n\nacronym :: String -> String\nacronym s = undefined', harness: 'main = do\n  putStrLn (acronym "portable network graphics")\n  putStrLn (acronym "as soon as possible")', expected: 'PNG\nASAP', solution: 'import Data.Char (toUpper)\n\nacronym :: String -> String\nacronym s = map (toUpper . head) (words s)', hint: '`words`, then the head of each word, upper-cased.' }),
    code({ prompt: 'Write **`anagramsOf :: String -> [String] -> [String]`**: the words in the list that use exactly the same letters as the first word (but are not equal to it).', starter: 'import Data.List (sort)\n\nanagramsOf :: String -> [String] -> [String]\nanagramsOf w ws = undefined', harness: 'main = print (anagramsOf "listen" ["enlist", "google", "inlets", "listen", "silent"])', expected: '["enlist","inlets","silent"]', solution: 'import Data.List (sort)\n\nanagramsOf :: String -> [String] -> [String]\nanagramsOf w ws = [x | x <- ws, x /= w, sort x == sort w]', hint: 'Two words are anagrams when their sorted letters are equal.' }),
    code({ prompt: 'Write **`islands :: [String] -> Int`**: count the groups of `#` cells joined up, down, left or right.', starter: 'islands :: [String] -> Int\nislands g = undefined', harness: 'main = do\n  print (islands ["##..", "#..#", "...#", "#..."])\n  print (islands ["...."])', expected: '3\n0', solution: 'islands :: [String] -> Int\nislands g = go cells []\n  where\n    h = length g\n    w = length (head g)\n    cells = [(r, c) | r <- [0 .. h - 1], c <- [0 .. w - 1], g !! r !! c == \'#\']\n    go [] _ = 0\n    go (p : ps) seen\n      | p `elem` seen = go ps seen\n      | otherwise = 1 + go ps (flood [p] seen)\n    flood [] seen = seen\n    flood ((r, c) : todo) seen\n      | (r, c) `elem` seen = flood todo seen\n      | otherwise = flood (todo ++ next) ((r, c) : seen)\n      where\n        next = [(r + dr, c + dc) | (dr, dc) <- [(-1, 0), (1, 0), (0, -1), (0, 1)], (r + dr, c + dc) `elem` cells]', hint: 'For each unseen `#`, flood-fill everything connected to it (BFS) and count one island.' }),
  ], true),
];
