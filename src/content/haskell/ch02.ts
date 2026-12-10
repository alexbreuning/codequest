// Haskell chapter 2: types, tuples, strings and classes.
import { L, code, fill, learn, level, predict, quiz } from '../helpers';

/** `main = print (…)` */
const P = (e: string) => `main = print (${e})`;

export default [
  level('hs-11', 'Types', 'Int, Double, Bool, Char and String', [
    learn('Every value has a type', 'Haskell checks types **before** the program runs. The basic types are `Int` (whole numbers), `Double` (decimals), `Bool` (`True`/`False`), `Char` (one character in single quotes) and `String` (text in double quotes, really a list of `Char`).', L('age :: Int', 'age = 30', '', 'price :: Double', 'price = 2.5', '', 'initial :: Char', "initial = 'H'", '', 'main = print (age, price, initial)')),
    predict(P('length "hello"'), '5', ['"5"', '6', '"hello"']),
    predict(P("['a', 'b'] == \"ab\""), 'True', ['False', '"ab"', 'error'], 'A String is a list of Char.'),
    quiz('What is the type of `True`?', '`Bool`', ['`Boolean`', '`Int`', '`String`'], 'Haskell’s truth values are `True` and `False` of type `Bool`.'),
    learn('Signatures', 'A **type signature** `name :: Type` documents a value or function and lets the compiler check it. For a function, the arrows separate the argument types from the result type.', L('isAdult :: Int -> Bool', 'isAdult age = age >= 18', '', 'main = print (isAdult 20)')),
    quiz('Which signature fits `half x = x / 2`?', '`half :: Double -> Double`', ['`half :: Int -> Int`', '`half :: Double`', '`half :: Int -> Double`'], '`/` divides decimals; `Int` uses `div`.'),
    fill('Give the function its type.', 'shout :: ___\nshout s = s ++ "!"\n\nmain = putStrLn (shout "hey")', [['String -> String', '[Char] -> [Char]']], 'It takes a String and returns a String.'),
    code({ prompt: 'Write **`isEven :: Int -> Bool`**.', starter: 'isEven :: Int -> Bool\nisEven n = undefined', harness: 'main = do\n  print (isEven 4)\n  print (isEven 7)', expected: 'True\nFalse', solution: 'isEven :: Int -> Bool\nisEven n = n `mod` 2 == 0', hint: 'Use `mod` and compare with 0.' }),
  ]),

  level('hs-12', 'Type Variables', 'Polymorphic functions', [
    learn('Any type', 'A lowercase name in a type, like `a`, is a **type variable**: the function works for any type. `id :: a -> a` returns its argument unchanged, whatever it is.', L('first :: [a] -> a', 'first (x:_) = x', '', 'main = do', '  print (first [1, 2, 3])', '  print (first "xyz")')),
    predict(P('id 42'), '42', ['id 42', '()', 'error']),
    predict(P('fst (1, "one")'), '1', ['"one"', '(1,"one")', '1 "one"']),
    quiz('What does `length :: [a] -> Int` tell you?', 'It works on lists of any element type', ['It only works on lists of Int', 'It returns a list', 'a must be a number'], 'The element type is a variable, so any list will do.'),
    learn('Several variables', 'Different letters may stand for different types.', L('swap :: (a, b) -> (b, a)', 'swap (x, y) = (y, x)', '', 'main = print (swap (1, True))')),
    predict(L('swap :: (a, b) -> (b, a)', 'swap (x, y) = (y, x)', '', 'main = print (swap ("hi", 3))'), '(3,"hi")', ['("hi",3)', '(3,hi)', '3 "hi"']),
    fill('Complete the polymorphic signature.', 'pair :: a -> b -> (a, ___)\npair x y = (x, y)\n\nmain = print (pair 1 \'z\')', ['b'], 'The second component has type b.'),
    code({ prompt: 'Write **`dup :: a -> (a, a)`**, which pairs a value with itself.', starter: 'dup :: a -> (a, a)\ndup x = undefined', harness: 'main = do\n  print (dup 7)\n  print (dup "ab")', expected: '(7,7)\n("ab","ab")', solution: 'dup :: a -> (a, a)\ndup x = (x, x)', hint: 'Build a tuple with x twice.' }),
  ]),

  level('hs-13', 'Tuples & Zip', 'Pairs, zip, unzip and lookup', [
    learn('Tuples', 'A tuple groups a **fixed** number of values, possibly of different types: `(3, "three")`. `fst` and `snd` take a pair apart, and so does pattern matching.', L('point :: (Int, Int)', 'point = (3, 4)', '', 'main = do', '  print (fst point)', '  let (x, y) = point', '  print (x * y)')),
    predict(P('snd (10, 20)'), '20', ['10', '(10,20)', '30']),
    learn('zip and unzip', '`zip` pairs up two lists, stopping at the shorter one. `unzip` splits a list of pairs into two lists.', L('main = do', '  print (zip [1, 2, 3] "abc")', '  print (unzip [(1, \'x\'), (2, \'y\')])')),
    predict(P('zip [1, 2, 3] [True, False]'), '[(1,True),(2,False)]', ['[(1,True),(2,False),(3,False)]', '[1,True,2,False]', 'error']),
    predict(P('lookup 2 [(1, "one"), (2, "two")]'), 'Just "two"', ['"two"', '2', 'Nothing']),
    quiz('What does `lookup` return when the key is missing?', '`Nothing`', ['An error', 'An empty string', '`0`'], 'It returns a Maybe: `Just value` or `Nothing`.'),
    fill('Number the letters from 1.', 'main = print (___ [1 ..] "abc")', ['zip'], 'zip stops when "abc" ends: `[(1,\'a\'),(2,\'b\'),(3,\'c\')]`.'),
    code({ prompt: 'Write **`dot :: [Int] -> [Int] -> Int`**, the dot product: multiply matching items and add them up.', starter: 'dot :: [Int] -> [Int] -> Int\ndot xs ys = undefined', harness: 'main = print (dot [1, 2, 3] [4, 5, 6])', expected: '32', solution: 'dot :: [Int] -> [Int] -> Int\ndot xs ys = sum [x * y | (x, y) <- zip xs ys]', hint: '`zip` the lists and sum the products in a comprehension.' }),
  ]),

  level('hs-14', 'Strings', 'words, lines, ++ and friends', [
    learn('Text tools', 'Strings are lists, so every list function works on them. `words` splits on spaces, `unwords` joins with spaces; `lines` and `unlines` do the same with new lines.', L('main = do', '  print (words "the quick fox")', '  putStrLn (unwords ["a", "b", "c"])', '  print (length (lines "one\\ntwo"))')),
    predict(P('words "  hello   world "'), '["hello","world"]', ['["","hello","","","world",""]', '"hello world"', '["  hello   world "]'], '`words` ignores extra spaces.'),
    predict('main = putStrLn (reverse "stressed")', 'desserts', ['"desserts"', 'stressed', '"stressed"']),
    predict(P('length (words "to be or not to be")'), '6', ['18', '5', '4']),
    quiz('What is the difference between `++` and `:`?', '`++` joins two lists; `:` puts one item in front of a list', ['There is none', '`:` joins two lists', '`++` only works on strings'], '`"ab" ++ "cd"` versus `\'a\' : "bcd"`.'),
    predict("main = putStrLn ('H' : \"ello\" ++ \"!\")", 'Hello!', ['H ello!', '"Hello!"', 'error']),
    fill('Join the words with spaces.', 'main = putStrLn (___ ["learn", "you", "a", "haskell"])', ['unwords'], 'It prints `learn you a haskell`.'),
    code({ prompt: 'Write **`reverseWords :: String -> String`**, which reverses the order of the words.', starter: 'reverseWords :: String -> String\nreverseWords s = undefined', harness: 'main = putStrLn (reverseWords "one two three")', expected: 'three two one', solution: 'reverseWords :: String -> String\nreverseWords s = unwords (reverse (words s))', hint: '`words`, `reverse`, `unwords`.' }),
  ]),

  level('hs-15', 'Show and Read', 'Converting to and from text', [
    learn('show', '`show` turns a value into its String representation, the same text `print` would display.', L('main = do', '  putStrLn ("Total: " ++ show (6 * 7))', '  putStrLn (show [1, 2, 3])')),
    predict('main = putStrLn ("Score: " ++ show 99)', 'Score: 99', ['Score: "99"', '"Score: 99"', 'error']),
    predict('main = print (show 5)', '"5"', ['5', "'5'", 'error'], '`print` shows the String "5", quotes included.'),
    learn('read', '`read` parses text back into a value. Because many types could be meant, you usually say which one with `:: Type`.', L('main = do', '  let n = read "42" :: Int', '  print (n + 1)', '  print (read "[1,2,3]" :: [Int])')),
    quiz('Why does `read "42"` often need `:: Int`?', 'Haskell must know which type to parse into', ['read only works on Int', 'To avoid a runtime error for any input', 'It is optional style'], 'The text could be an Int, a Double, …'),
    predict(P('read "3" + read "4" :: Int'), '7', ['"34"', '34', 'error']),
    fill('Parse the text as a Double.', 'main = print (read "2.5" :: ___)', ['Double'], 'It prints 2.5.'),
    code({ prompt: 'Write **`digitSum :: Int -> Int`**, the sum of the decimal digits, using `show` and `read`.', starter: 'digitSum :: Int -> Int\ndigitSum n = undefined', harness: 'main = print (digitSum 4096)', expected: '19', solution: 'digitSum :: Int -> Int\ndigitSum n = sum [read [c] | c <- show n]', hint: 'Each character `c` of `show n` becomes the one-character String `[c]`, which `read` turns into a number.' }),
  ]),

  level('hs-16', 'Eq, Ord and Show', 'Comparing and printing your own types', [
    learn('Type classes', 'A **type class** is a set of types that support some operations. `Eq` types have `==`, `Ord` types have `<` and `compare`, `Show` types have `show`. `deriving` gives your own types sensible versions for free.', L('data Size = Small | Medium | Large', '  deriving (Show, Eq, Ord)', '', 'main = do', '  print (Small < Large)', '  print (maximum [Medium, Small, Large])')),
    predict(P('compare 3 5'), 'LT', ['GT', 'EQ', 'True']),
    predict(P('max "apple" "banana"'), '"banana"', ['"apple"', '"applebanana"', 'error'], 'Strings are compared alphabetically.'),
    predict(L('data Size = Small | Medium | Large', '  deriving (Show, Eq, Ord)', '', 'main = print (Medium > Small, Medium == Large)'), '(True,False)', ['(False,True)', '(True,True)', 'error'], 'Derived Ord follows the order of the constructors.'),
    quiz('What does `deriving (Show)` give you?', 'A `show` that prints the constructor names', ['Pretty multi-line output', 'Comparison with ==', 'Automatic sorting'], 'Each class needs its own deriving (or instance).'),
    predict(P('(2, "b") < (2, "c")'), 'True', ['False', 'error', 'LT'], 'Tuples compare item by item.'),
    fill('Let the type be compared and printed.', 'data Coin = Heads | Tails\n  deriving (Show, ___)\n\nmain = print (Heads == Tails)', ['Eq'], 'Equality needs Eq.'),
    code({ prompt: 'Define `data Suit = Clubs | Diamonds | Hearts | Spades` deriving Show, Eq and Ord, then print the **largest** of `[Hearts, Clubs, Spades, Diamonds]`.', starter: 'data Suit = Clubs | Diamonds | Hearts | Spades\n\nmain = print [Hearts, Clubs]', expected: 'Spades', solution: 'data Suit = Clubs | Diamonds | Hearts | Spades\n  deriving (Show, Eq, Ord)\n\nmain = print (maximum [Hearts, Clubs, Spades, Diamonds])', hint: 'Add `deriving (Show, Eq, Ord)` and use `maximum`.' }),
  ]),

  level('hs-17', 'Numbers', 'Int, Double and converting between them', [
    learn('Two kinds of division', '`div` and `mod` work on whole numbers; `/` needs decimals. To divide Ints into a decimal result, convert with `fromIntegral` first.', L('average :: [Int] -> Double', 'average xs = fromIntegral (sum xs) / fromIntegral (length xs)', '', 'main = print (average [1, 2, 4])')),
    predict(P('7 `div` 2'), '3', ['3.5', '4', '1']),
    predict(P('7 / 2'), '3.5', ['3', '4', '3.0']),
    learn('Rounding', '`round`, `floor`, `ceiling` and `truncate` turn a decimal into a whole number. They differ for negative numbers.', L('main = do', '  print (floor 2.7, ceiling 2.1)', '  print (floor (-2.7), truncate (-2.7))')),
    predict(P('floor (-1.5) :: Int'), '-2', ['-1', '-1.5', '1']),
    quiz('Why does `length xs / 2` fail?', '`length` returns an Int, and `/` needs a fractional type', ['Lists cannot be divided', '`/` needs three arguments', 'It works fine'], 'Use `fromIntegral (length xs) / 2`.'),
    fill('Convert the Int before dividing.', 'half :: Int -> Double\nhalf n = ___ n / 2\n\nmain = print (half 5)', ['fromIntegral'], 'It prints 2.5.'),
    code({ prompt: 'Write **`percent :: Int -> Int -> Int`**: what percentage is `part` of `total`, rounded down?', starter: 'percent :: Int -> Int -> Int\npercent part total = undefined', harness: 'main = do\n  print (percent 1 3)\n  print (percent 3 4)', expected: '33\n75', solution: 'percent :: Int -> Int -> Int\npercent part total = (part * 100) `div` total', hint: 'Multiply by 100 first, then use `div`.' }),
  ]),

  level('hs-18', 'let and case', 'Local names and matching inside expressions', [
    learn('let … in', '`let` introduces local names inside an expression. In a `do` block you write `let` without `in`.', L('cylinder :: Double -> Double -> Double', 'cylinder r h =', '  let side = 2 * pi * r * h', '      top = pi * r * r', '  in side + 2 * top', '', 'main = print (round (cylinder 1 2))')),
    predict(P('let x = 3; y = 4 in x * y'), '12', ['7', '34', 'error']),
    learn('case … of', '`case` matches a value against patterns anywhere in an expression, just like equations do.', L('describe :: Int -> String', 'describe n = case n of', '  0 -> "zero"', '  1 -> "one"', '  _ -> "many"', '', 'main = putStrLn (describe 5)')),
    predict(L('f :: [Int] -> String', 'f xs = case xs of', '  [] -> "empty"', '  [_] -> "one"', '  _ -> "several"', '', 'main = putStrLn (f [7])'), 'one', ['empty', 'several', '"one"']),
    quiz('What does `_` mean in a pattern?', 'Match anything and ignore it', ['Match only empty lists', 'An error', 'Match the number 0'], '`_` is the wildcard.'),
    predict(P('case (1, 2) of (a, b) -> a + b'), '3', ['(1,2)', '12', 'error']),
    fill('Match the empty list.', 'size :: [a] -> String\nsize xs = case xs of\n  ___ -> "none"\n  _ -> "some"\n\nmain = putStrLn (size "")', ['[]'], 'It prints `none`.'),
    code({ prompt: 'Write **`dayName :: Int -> String`** with `case`: 1 is `"Mon"`, 2 is `"Tue"`, anything else `"?"`.', starter: 'dayName :: Int -> String\ndayName n = undefined', harness: 'main = do\n  putStrLn (dayName 2)\n  putStrLn (dayName 9)', expected: 'Tue\n?', solution: 'dayName :: Int -> String\ndayName n = case n of\n  1 -> "Mon"\n  2 -> "Tue"\n  _ -> "?"', hint: 'One case alternative per day, then a wildcard.' }),
  ]),

  level('hs-19', 'Characters', 'Data.Char helpers', [
    learn('Data.Char', 'Import `Data.Char` for character tools: `toUpper`, `toLower`, `isDigit`, `isAlpha`, `isSpace`, and `ord`/`chr` to convert between characters and their codes.', L('import Data.Char (toUpper, isDigit, ord)', '', 'main = do', '  putStrLn (map toUpper "shout")', '  print (filter isDigit "a1b22c")', "  print (ord 'A')")),
    predict(L('import Data.Char (toUpper)', '', 'main = putStrLn (map toUpper "abc")'), 'ABC', ['abc', '"ABC"', 'Abc']),
    predict(L('import Data.Char (isDigit)', '', 'main = print (length (filter isDigit "R2-D2"))'), '2', ['5', '3', '1']),
    predict(L('import Data.Char (chr, ord)', '', "main = print (chr (ord 'a' + 1))"), "'b'", ['b', '98', "'a'"], '`print` shows a Char in single quotes.'),
    quiz('How do you turn the digit character `\'7\'` into the number 7?', "`ord c - ord '0'`", ['`ord c`', '`chr c`', '`toUpper c`'], 'Digit codes are consecutive, so subtract the code of `\'0\'`.'),
    predict(L('import Data.Char (isAlpha, toLower)', '', 'main = putStrLn (map toLower (filter isAlpha "Hi, You!"))'), 'hiyou', ['hi, you!', 'HIYOU', 'Hi You']),
    fill('Keep only the letters.', 'import Data.Char (isAlpha)\n\nmain = putStrLn (filter ___ "a-b_c!")', ['isAlpha'], 'It prints `abc`.'),
    code({ prompt: 'Write **`capitalize :: String -> String`**, which uppercases the first letter only.', starter: 'import Data.Char (toUpper)\n\ncapitalize :: String -> String\ncapitalize s = undefined', harness: 'main = do\n  putStrLn (capitalize "haskell")\n  putStrLn (capitalize "")', expected: 'Haskell', solution: 'import Data.Char (toUpper)\n\ncapitalize :: String -> String\ncapitalize [] = []\ncapitalize (c:cs) = toUpper c : cs', hint: 'Two equations: one for the empty string and one for `(c:cs)`.' }),
  ]),

  level('hs-20', 'Boss: The Type Treant', 'Types, tuples, strings and classes', [
    predict(P('zip "ab" [1, 2, 3]'), "[('a',1),('b',2)]", ["[('a',1),('b',2),(' ',3)]", '["a1","b2"]', 'error']),
    predict(P('read "10" * 2 :: Int'), '20', ['"1010"', '102', 'error']),
    predict('main = putStrLn (unwords (map reverse (words "abc def")))', 'cba fed', ['fed cba', 'abc def', 'cbafed']),
    quiz('Which type does `\'x\'` have?', '`Char`', ['`String`', '`[Char]`', '`Text`'], 'Single quotes are for one character.'),
    code({ prompt: 'Write **`initials :: String -> String`**, which gives the first letter of each word, uppercased.', starter: 'import Data.Char (toUpper)\n\ninitials :: String -> String\ninitials s = undefined', harness: 'main = putStrLn (initials "portable network graphics")', expected: 'PNG', solution: 'import Data.Char (toUpper)\n\ninitials :: String -> String\ninitials s = map (toUpper . head) (words s)', hint: 'Take the `head` of each word and uppercase it.' }),
    code({ prompt: 'Write **`minMax :: [Int] -> (Int, Int)`**, the smallest and the largest number as a pair.', starter: 'minMax :: [Int] -> (Int, Int)\nminMax xs = undefined', harness: 'main = print (minMax [4, 9, 1, 7])', expected: '(1,9)', solution: 'minMax :: [Int] -> (Int, Int)\nminMax xs = (minimum xs, maximum xs)', hint: '`minimum` and `maximum` in a tuple.' }),
    code({ prompt: 'Write **`avgLen :: [String] -> Double`**, the average word length.', starter: 'avgLen :: [String] -> Double\navgLen ws = undefined', harness: 'main = print (avgLen ["hi", "there", "you"])', expected: '3.3333333333333335', solution: 'avgLen :: [String] -> Double\navgLen ws = fromIntegral (sum (map length ws)) / fromIntegral (length ws)', hint: 'Sum the lengths, convert both numbers with `fromIntegral`, then divide.' }),
  ], true),
];
