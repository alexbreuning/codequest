// APL chapter 4: matrices and higher-rank arrays.
import { L, code, fill, learn, level, parsons, predict, quiz } from '../helpers';

export default [
  level('apl-31', 'Tables', 'Reshape, shape, rank and tally', [
    learn('Matrices', '`rows cols⍴data` builds a **matrix**, reusing the data as often as needed. `⍴m` gives its shape, `≢m` the number of rows, and `≢⍴m` its **rank** (number of axes).', L('      m←2 3⍴⍳6', '      m', '1 2 3', '4 5 6', '      ⍴m', '2 3', '      ≢m', '2', '      ≢⍴m', '2')),
    predict('2 4⍴1 2', '1 2 1 2\n1 2 1 2', ['1 2\n1 2', '1 2 0 0\n0 0 0 0', '1 1 1 1\n2 2 2 2'], 'The data `1 2` is reused until the matrix is full.'),
    predict('⍴3 4⍴0', '3 4', ['12', '0', '4 3']),
    learn('Ravel and counts', '`,m` lists all items row by row, and `×/⍴m` is the number of items.', L('      ,2 2⍴⍳4', '1 2 3 4', '      ×/⍴3 4⍴0', '12')),
    quiz('What is `≢` of a 5×2 matrix?', '5', ['2', '10', '1'], '`≢` counts along the first axis: the rows.'),
    predict("2 3⍴'abcdef'", 'abc\ndef', ['abcdef', 'ab\ncd\nef', 'adbecf'], 'Text works the same way: a character matrix.'),
    fill('Build a 3×3 matrix full of zeros.', '___⍴0', ['3 3'], '`3 3⍴0`'),
    code({ prompt: 'Build the 3×4 matrix of the numbers 1 to 12, laid out row by row.', expected: '1  2  3  4\n5  6  7  8\n9 10 11 12', solution: '3 4⍴⍳12', hint: 'Reshape `⍳12` with `3 4⍴`.' }),
  ]),

  level('apl-32', 'Indexing Tables', 'Rows, columns and single cells', [
    learn('Bracket indexing', 'A matrix takes **two** indices separated by `;`: `m[row;col]`. Leave one out to get a whole row or column.', L('      m←3 4⍴⍳12', '      m[2;3]', '7', '      m[2;]', '5 6 7 8', '      m[;1]', '1 5 9')),
    predict('m←3 4⍴⍳12 ⋄ m[3;4]', '12', ['7', '3 4', '9']),
    predict('m←3 4⍴⍳12 ⋄ m[;2]', '2 6 10', ['5 6 7 8', '2', '6']),
    learn('Several at once', 'Each index can be a vector, which picks a sub-matrix. The squad function `⌷` is another way to index: `2⌷m` is row 2.', L('      m←3 4⍴⍳12', '      m[1 3;2 4]', ' 2  4', '10 12', '      2⌷m', '5 6 7 8')),
    quiz('How do you get the **last row** of a matrix m?', '`m[≢m;]`', ['`m[;≢m]`', '`¯1↑m`', '`m[1;]`'], '`≢m` is the number of rows. (`¯1↑m` gives it too, but as a 1-row matrix.)'),
    predict('m←3 3⍴⍳9 ⋄ m[1 3;1 3]', '1 3\n7 9', ['1 9', '1 3 7 9', '3 7'], 'The four corners.'),
    fill('Pick the middle column of a 3×3 matrix.', 'm←3 3⍴⍳9 ⋄ m[___2]', [';'], 'An empty row index means every row: `2 5 8`.'),
    code({ prompt: 'From `m←4 4⍴⍳16`, print the **inner 2×2 block** (rows 2–3, columns 2–3).', starter: 'm←4 4⍴⍳16', expected: ' 6  7\n10 11', solution: 'm←4 4⍴⍳16\nm[2 3;2 3]', hint: '`m[rows;cols]` with `2 3` for both.' }),
  ]),

  level('apl-33', 'Along Which Axis?', 'Reduce rows or columns', [
    learn('Two directions', '`+/m` reduces along the **last** axis: one sum per row. `+⌿m` reduces along the **first** axis: one sum per column.', L('      m←2 3⍴⍳6', '      +/m', '6 15', '      +⌿m', '5 7 9')),
    predict('+/3 2⍴⍳6', '3 7 11', ['9 12', '21', '1 2 3 4 5 6']),
    predict('⌈⌿3 2⍴5 1 2 8 4 3', '5 8', ['5 8 4', '8', '5 2 4'], 'The largest value in each column.'),
    learn('Scans too', 'Scan works the same way: `+\\m` runs across each row, `+⍀m` down each column.', L('      +\\2 3⍴1', '1 2 3', '1 2 3', '      +⍀2 3⍴1', '1 1 1', '2 2 2')),
    quiz('A matrix has one student per row and one test per column. How do you get the **total per student**?', '`+/m`', ['`+⌿m`', '`+/,m`', '`≢m`'], 'Each student is a row; `+/` sums along the rows.'),
    predict('+/+/2 2⍴⍳4', '10', ['3 7', '4 6', '1 2 3 4'], '`+/m` gives the row sums `3 7`; summing again gives the total.'),
    fill('Total of every number in the matrix.', '+/___m←3 3⍴⍳9', [','], 'Ravel first, then one reduction gives 45.'),
    code({ prompt: 'Sales `s←3 4⍴⍳12` has one row per shop and one column per quarter. Print the **best quarter of each shop**: `4 8 12`.', starter: 's←3 4⍴⍳12', expected: '4 8 12', solution: 's←3 4⍴⍳12\n⌈/s', hint: 'Maximum along each row.' }),
  ]),

  level('apl-34', 'Flipping Tables', 'Reverse, rotate and transpose matrices', [
    learn('Axes and flips', '`⌽` flips each row (last axis); `⊖` flips the order of the rows (first axis). `⍉` swaps rows and columns.', L('      m←2 3⍴⍳6', '      ⌽m', '3 2 1', '6 5 4', '      ⊖m', '4 5 6', '1 2 3')),
    predict('⊖3 1⍴1 2 3', '3\n2\n1', ['1\n2\n3', '3 2 1', '1 2 3'], 'The rows come in reverse order.'),
    predict('⍉3 1⍴1 2 3', '1 2 3', ['3 2 1', '1\n2\n3', '3 1'], 'A column turned on its side is a 1-row matrix.'),
    learn('Rotate each row differently', 'Dyadic `⌽` with one count **per row** rotates the rows by different amounts.', L('      0 1 2⌽3 3⍴⍳9', '1 2 3', '5 6 4', '9 7 8')),
    quiz('Which expression rotates a matrix 90° clockwise?', '`⌽⍉m`', ['`⍉m`', '`⊖m`', '`⌽m`'], 'Transpose, then reverse each row.'),
    predict('⌽⍉2 2⍴1 2 3 4', '3 1\n4 2', ['2 4\n1 3', '1 3\n2 4', '4 3\n2 1'], 'Transpose gives `1 3 / 2 4`, then each row is reversed.'),
    fill('Is the matrix symmetric (equal to its transpose)?', 'm←2 2⍴1 2 2 1 ⋄ m≡___m', ['⍉'], 'It gives `1`.'),
    code({ prompt: 'Rotate `m←2 3⍴⍳6` 90° **counter-clockwise**.', starter: 'm←2 3⍴⍳6', expected: '3 6\n2 5\n1 4', solution: 'm←2 3⍴⍳6\n⊖⍉m', hint: 'Transpose, then flip the order of the rows.' }),
  ]),

  level('apl-35', 'Outer Products', 'Every combination with ∘.', [
    learn('Tables of combinations', '`a∘.f b` applies f to **every pair**: one row per item of a, one column per item of b.', L('      1 2 3∘.×1 2 3 4', '1 2 3  4', '2 4 6  8', '3 6 9 12', '      (⍳3)∘.=⍳3', '1 0 0', '0 1 0', '0 0 1')),
    predict('1 2∘.+10 20', '11 21\n12 22', ['11 22', '11 12\n21 22', '30 33'], 'One row per item on the left.'),
    predict('⍴(⍳4)∘.×⍳7', '4 7', ['7 4', '28', '11']),
    learn('Comparison tables', 'Outer products with comparisons build Boolean tables. `(⍳n)∘.≤⍳n` is an upper triangle; `∘.=` is the identity matrix.', L('      (⍳3)∘.≤⍳3', '1 1 1', '0 1 1', '0 0 1')),
    quiz('What does `(⍳n)∘.|⍳n` contain?', 'Every remainder `j mod i`', ['The identity matrix', 'The multiplication table', 'Only zeros'], 'Each cell is `i|j`. A column with exactly two zeros belongs to a prime.'),
    predict('+⌿0=(⍳6)∘.|⍳6', '1 2 2 3 2 4', ['1 1 1 1 1 1', '6 3 2 1 1 1', '1 2 3 4 5 6'], 'Column j counts the divisors of j.'),
    fill('The 5×5 multiplication table:', '(⍳5)___(⍳5)', ['∘.×'], 'Outer product with `×`.'),
    code({ prompt: 'Print the primes up to 20 using the divisor table: `2 3 5 7 11 13 17 19`.', expected: '2 3 5 7 11 13 17 19', solution: 'n←⍳20\n(2=+⌿0=n∘.|n)/n', hint: 'A prime has exactly 2 divisors. Count zeros per column of `n∘.|n`.' }),
  ]),

  level('apl-36', 'Inner Products', 'Dot products and matrix multiplication', [
    learn('f.g', '`a f.g b` combines pairs with g and then reduces with f. `+.×` is the **dot product** for vectors and **matrix multiplication** for matrices.', L('      1 2 3+.×4 5 6', '32', '      (2 2⍴1 2 3 4)+.×2 2⍴1 0 0 1', '1 2', '3 4')),
    predict('2 2 2+.×1 2 3', '12', ['2 4 6', '6', '8']),
    learn('Other combinations', 'Any pair of functions works. `∧.=` asks "are all pairs equal?", like `≡` for simple vectors, and `+.=` counts matching positions.', L("      'abc'+.='abd'", '2', "      'abc'∧.='abc'", '1')),
    predict("'hello'+.='world'", '1', ['0', '2', '5'], 'Only position 4 matches: `l`.'),
    quiz('Prices `p` and quantities `q` are vectors. What gives the total cost?', '`p+.×q`', ['`p×q`', '`+/p,q`', '`p∘.×q`'], 'Multiply pairwise, then sum.'),
    predict('(2 3⍴1)+.×3 2⍴1', '3 3\n3 3', ['2 2\n2 2', '6', '3 3 3\n3 3 3'], 'A 2×3 times a 3×2 gives a 2×2 matrix; each cell sums three 1×1 products.'),
    fill('Hamming distance: count the positions where the two strings differ.', "'karolin'+.___'kathrin'", ['≠'], 'Three positions differ.'),
    code({ prompt: 'A shopping list: prices `2 5 1` and quantities `3 1 4`. Print the total (`15`).', expected: '15', solution: '2 5 1+.×3 1 4', hint: 'Use `+.×`.' }),
  ]),

  level('apl-37', 'Joining Tables', 'Catenate along either axis', [
    learn('Add columns and rows', '`,` joins along the last axis (adds **columns**); `⍪` joins along the first axis (adds **rows**). A single value is repeated to fit.', L('      m←2 2⍴⍳4', '      m,0', '1 2 0', '3 4 0', '      m⍪9', '1 2', '3 4', '9 9')),
    predict('⍴(2 2⍴0),2 2⍴1', '2 4', ['4 2', '2 2', '8']),
    predict('⍴(2 2⍴0)⍪2 2⍴1', '4 2', ['2 4', '2 2', '8']),
    learn('Axis brackets', 'An axis can be named explicitly: `,[1]` is the same as `⍪`, and `⌽[1]` the same as `⊖`.', L('      (1 2⍴1 2),[1]3 4', '1 2', '3 4', '      ⌽[1]2 2⍴⍳4', '3 4', '1 2')),
    quiz('How do you add a column of row totals to the matrix m?', '`m,+/m`', ['`m⍪+/m`', '`m,+⌿m`', '`+/m,m`'], 'The row totals give one number per row, which becomes a new column.'),
    predict('m←2 2⍴⍳4 ⋄ m,+/m', '1 2 3\n3 4 7', ['1 2\n3 4\n3 7', '1 2 4\n3 4 6', '4 6'], 'Row sums 3 and 7 are added as a last column.'),
    fill('Add a row of column totals under the matrix.', 'm←2 2⍴⍳4 ⋄ m___+⌿m', ['⍪'], 'Column totals `4 6` become a new last row.'),
    code({ prompt: 'Given `m←2 3⍴⍳6`, add a **row of column totals** underneath.', starter: 'm←2 3⍴⍳6', expected: '1 2 3\n4 5 6\n5 7 9', solution: 'm←2 3⍴⍳6\nm⍪+⌿m', hint: '`+⌿m` gives one total per column; join it with `⍪`.' }),
  ]),

  level('apl-38', 'Selecting Rows', 'Masks and compress on the first axis', [
    learn('Compress rows', '`mask⌿m` keeps the **rows** where the mask is 1, just like `/` keeps items of a vector.', L('      m←3 2⍴⍳6', '      1 0 1⌿m', '1 2', '5 6')),
    predict('0 1 1⌿3 2⍴⍳6', '3 4\n5 6', ['1 2', '3 4 5 6', '1 2\n3 4']),
    learn('Filter by a column', 'Build the mask from one column to select whole records. Here column 2 holds a score, and we keep the rows with a score above 50.', L('      d←3 2⍴1 40 2 75 3 90', '      (d[;2]>50)⌿d', '2 75', '3 90')),
    predict('d←3 2⍴1 40 2 75 3 90 ⋄ +/d[;2]>50', '2', ['165', '3', '1']),
    quiz('What is the difference between `mask/m` and `mask⌿m`?', '`/` selects columns, `⌿` selects rows', ['There is none', '`/` selects rows, `⌿` columns', '`⌿` only works on vectors'], '`/` works along the last axis, `⌿` along the first.'),
    predict('1 0 1/2 3⍴⍳6', '1 3\n4 6', ['1 2 3\n4 5 6', '1 3 4 6', '4 5 6'], 'Columns 1 and 3 are kept.'),
    parsons('Print the rows of `d` whose first column is even.', ['d←4 2⍴1 10 2 20 3 30 4 40', 'even←0=2|d[;1]', 'even⌿d'], ['even/d']),
    code({ prompt: 'From `d←4 2⍴1 9 2 4 3 8 4 1`, print the rows whose **second column is at least 5**.', starter: 'd←4 2⍴1 9 2 4 3 8 4 1', expected: '1 9\n3 8', solution: 'd←4 2⍴1 9 2 4 3 8 4 1\n(d[;2]≥5)⌿d', hint: 'Mask from `d[;2]≥5`, then `⌿`.' }),
  ]),

  level('apl-39', 'Mix and Split', 'From nested vectors to matrices and back', [
    learn('Mix and split', 'Monadic `↑` (**mix**) turns a vector of vectors into a matrix, padding short rows. Monadic `↓` (**split**) turns each row of a matrix into a separate vector.', L("      ↑'ab' 'cde'", 'ab', 'cde', '      ↓2 3⍴⍳6', ' 1 2 3  4 5 6 ')),
    predict('⍴↑(1 2)(3 4 5)(6)', '3 3', ['3', '2 3', '6']),
    predict('↑(1 2)(3 4 5)', '1 2 0\n3 4 5', ['1 2 3 4 5', '1 3\n2 4\n0 5', '1 2\n3 4 5'], 'The short row is padded with 0.'),
    learn('Working per row', 'Split is handy when every row should become its own item: for example to apply a function to each row with `¨`.', L('      ⌽¨↓2 3⍴⍳6', ' 3 2 1  6 5 4 ', '      +/¨↓2 3⍴⍳6', '6 15')),
    quiz("Why does `↑'ab' 'cde'` produce a 2×3 matrix?", 'Mix pads every row to the longest one', ['It drops the extra letter', 'It gives an error', 'Text is always 3 wide'], 'Shorter rows are padded with spaces (or zeros for numbers).'),
    predict("≢↓3 5⍴'x'", '3', ['5', '15', '1'], 'One vector per row.'),
    fill('Turn a list of names into a matrix with one name per row.', "names←'ann' 'bo' 'cyd' ⋄ ___names", ['↑'], 'Mix them.'),
    code({ prompt: "Print the names `'ann' 'bo' 'cyd'` as a matrix, one name per row, **sorted alphabetically**.", starter: "names←'ann' 'bo' 'cyd'", expected: 'ann\nbo\ncyd', solution: "names←'ann' 'bo' 'cyd'\n↑names[⍋↑names]", hint: '`⍋` can grade the rows of a character matrix. Mix, grade, index, mix again.' }),
  ]),

  level('apl-40', 'Boss: The Matrix Hydra', 'Tables from every angle', [
    predict('+⌿2 3⍴⍳6', '5 7 9', ['6 15', '21', '1 2 3']),
    predict('(3 3⍴⍳9)[2;]', '4 5 6', ['2 5 8', '5', '1 2 3']),
    predict('⍴⍉2 5⍴0', '5 2', ['2 5', '10', '5 5']),
    quiz('Which expression gives the identity matrix of size 4?', '`(⍳4)∘.=⍳4`', ['`4 4⍴1`', '`(⍳4)∘.×⍳4`', '`⍉4 4⍴0`'], 'Equal row and column numbers sit on the diagonal.'),
    code({ prompt: 'Print the **sum of the main diagonal** of `m←3 3⍴⍳9` (1+5+9 = `15`).', starter: 'm←3 3⍴⍳9', expected: '15', solution: 'm←3 3⍴⍳9\n+/((⍳3)∘.=⍳3)/,m', hint: 'Ravel m and compress it with the ravelled identity matrix. (`+/,m×(⍳3)∘.=⍳3` works too.)' }),
    code({ prompt: 'Print a 4×4 **checkerboard** of 1s and 0s that starts with 1 in the top-left corner.', expected: '1 0 1 0\n0 1 0 1\n1 0 1 0\n0 1 0 1', solution: '0=2|(⍳4)∘.+⍳4', hint: 'A cell is 1 when row+column is even. Use an outer product.' }),
    code({ prompt: 'Grades `g←3 3⍴8 6 9 4 7 5 9 9 8` hold one student per row. Print the **row number** of the student with the highest total (`3`).', starter: 'g←3 3⍴8 6 9 4 7 5 9 9 8', expected: '3', solution: 'g←3 3⍴8 6 9 4 7 5 9 9 8\n⊃⍒+/g', hint: 'Row totals with `+/`, then the first index of `⍒`.' }),
  ], true),
];
