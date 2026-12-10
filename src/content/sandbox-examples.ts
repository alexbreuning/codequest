// Starter programs for the sandbox. The first one per language is what a new sandbox opens with.
// Every example is run on /check.html (lang=…&only=sandbox) and tests/content.test.ts runs the APL ones.
import type { LangId } from '../runners/runner';

export interface SandboxExample { title: string; code: string }

export const SANDBOX_EXAMPLES: Record<LangId, SandboxExample[]> = {
  apl: [
    {
      title: 'Hello, APL',
      code: `⍝ Every line that is not an assignment prints its result, like in the Dyalog session.
'Hello, APL!'
⍳10
+/⍳100
avg←{(+/⍵)÷≢⍵}
avg 3 1 4 1 5
`,
    },
    {
      title: 'Matrices',
      code: `m←3 4⍴⍳12
m
⍉m
+/m      ⍝ row sums
+⌿m      ⍝ column sums
(⍳3)∘.×⍳4
`,
    },
    {
      title: 'Primes and Fibonacci',
      code: `primes←{(2=+⌿0=⍵∘.|⍵)/⍵}
primes ⍳50
fib←{⍵≤1:⍵ ⋄ (∇⍵-1)+∇⍵-2}
fib¨⍳12
`,
    },
    {
      title: 'Text',
      code: `s←'the quick brown fox'
⌽s
≢s
words←' '(≠⊆⊢)s
words
≢¨words
{(⊂⍋⍵)⌷⍵}'banana'
`,
    },
  ],
  haskell: [
    {
      title: 'Hello, Haskell',
      code: `main :: IO ()
main = do
  putStrLn "Hello, Haskell!"
  print (sum [1 .. 100])
  print (map (* 2) [1 .. 5])
`,
    },
    {
      title: 'Recursion and lists',
      code: `fib :: Int -> Integer
fib n = fibs !! n
  where fibs = 0 : 1 : zipWith (+) fibs (tail fibs)

qsort :: [Int] -> [Int]
qsort [] = []
qsort (p : xs) = qsort [x | x <- xs, x < p] ++ [p] ++ qsort [x | x <- xs, x >= p]

main :: IO ()
main = do
  print (map fib [0 .. 15])
  print (qsort [5, 3, 8, 1, 9, 2])
`,
    },
    {
      title: 'Data types',
      code: `data Shape = Circle Double | Rect Double Double
  deriving Show

area :: Shape -> Double
area (Circle r) = pi * r * r
area (Rect w h) = w * h

main :: IO ()
main = mapM_ (\\s -> putStrLn (show s ++ " has area " ++ show (area s)))
  [Circle 1, Rect 2 3]
`,
    },
    {
      title: 'Laziness',
      code: `primes :: [Int]
primes = sieve [2 ..]
  where sieve (p : xs) = p : sieve [x | x <- xs, x \`mod\` p /= 0]

main :: IO ()
main = do
  print (take 10 primes)
  print (takeWhile (< 100) (map (^ 2) [1 ..]))
`,
    },
  ],
  fsharp: [
    {
      title: 'Hello, F#',
      code: `printfn "Hello, F#!"
printfn "%d" (List.sum [1 .. 100])
let square x = x * x
printfn "%A" (List.map square [1 .. 5])
`,
    },
    {
      title: 'Pipelines',
      code: `let words = "the quick brown fox jumps over the lazy dog".Split(' ')

words
|> Array.filter (fun w -> w.Length > 3)
|> Array.map (fun w -> w.ToUpper())
|> String.concat ", "
|> printfn "%s"

[1 .. 20]
|> List.filter (fun n -> n % 3 = 0)
|> List.map (fun n -> n * n)
|> printfn "%A"
`,
    },
    {
      title: 'Records and unions',
      code: `type Shape =
    | Circle of radius: float
    | Rect of width: float * height: float

type Named = { Name: string; Shape: Shape }

let area shape =
    match shape with
    | Circle r -> System.Math.PI * r * r
    | Rect (w, h) -> w * h

for s in [ { Name = "coin"; Shape = Circle 1.0 }; { Name = "door"; Shape = Rect (1.0, 2.0) } ] do
    printfn "%s: %.2f" s.Name (area s.Shape)
`,
    },
    {
      title: 'Sequences',
      code: `let fibs =
    Seq.unfold (fun (a, b) -> Some (a, (b, a + b))) (0, 1)

printfn "%A" (fibs |> Seq.take 12 |> List.ofSeq)

let isPrime n = n > 1 && Seq.forall (fun d -> n % d <> 0) { 2 .. int (sqrt (float n)) }
printfn "%A" ([1 .. 50] |> List.filter isPrime)
`,
    },
  ],
};
