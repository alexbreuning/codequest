// APL chapter 3: working with text.
import { L, code, fill, learn, level, parsons, predict, quiz } from '../helpers';

export default [
  level('apl-21', 'Strings', 'Text is a vector of characters', [
    learn('Character vectors', "Text in single quotes is a **vector of characters**, so everything you know about vectors works on text: `⍴`, `⌽`, `↑`, indexing and so on.\n\nTo put a quote inside a string, type it twice.", L("      ⍴'hello'", '5', "      ⌽'stressed'", 'desserts', "      'it''s'", "it's")),
    predict("≢'hi there'", '8', ['2', '7', '1'], 'The space is a character too.'),
    predict("'abc','def'", 'abcdef', ['abc def', 'abc', 'adbecf'], 'Catenate joins the two vectors.'),
    learn('Indexing text', 'Square brackets pick characters by position, and the positions can be any array.', L("      'hello'[1]", 'h', "      'hello'[5 4 3 2 1]", 'olleh', "      'abc'[1 1 2 2 3 3]", 'aabbcc')),
    predict("'APL'[3 2 1]", 'LPA', ['APL', 'PAL', 'ALP'], 'Positions 3, 2, 1.'),
    quiz('How do you write the text `don\'t` in APL?', "`'don''t'`", ["`'don't'`", '`"don\'t"`', "`'don\\'t'`"], 'Double the quote inside a quoted string.'),
    fill('Print `hello world` by joining two words with a space between them.', "'hello'___' '___'world'", [',', ','], 'Catenate three character vectors.'),
    code({ prompt: "Print `'level up'` backwards: `pu level`.", expected: 'pu level', solution: "⌽'level up'", hint: 'Reverse with `⌽`.' }),
  ]),

  level('apl-22', 'Alphabets', '⎕A, ⎕D and changing case', [
    learn('System constants', '`⎕A` is the uppercase alphabet and `⎕D` the digits. `⎕C` lowercases text, and `1 ⎕C` uppercases it.', L('      ⎕A', 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', '      ⎕D', '0123456789', "      ⎕C 'Hello'", 'hello', "      1 ⎕C 'Hello'", 'HELLO')),
    predict('⎕A[⍳5]', 'ABCDE', ['abcde', '12345', 'EDCBA']),
    predict("⎕A⍳'CAB'", '3 1 2', ['CAB', '1 2 3', '2 0 1'], 'C is the 3rd letter, A the 1st, B the 2nd.'),
    learn('Digits to numbers', '`⎕D⍳` finds where each digit character is in `⎕D`. Since `0` is at position 1, subtract 1 to get the digit values.', L("      ⎕D⍳'2024'", '3 1 3 5', "      ¯1+⎕D⍳'2024'", '2 0 2 4')),
    predict("+/¯1+⎕D⍳'123'", '6', ['123', '1 2 3', '9'], 'The digit values 1, 2, 3 add up to 6.'),
    quiz('Which expression gives the lowercase alphabet?', '`⎕C ⎕A`', ['`1 ⎕C ⎕A`', '`⌽⎕A`', '`⎕A-32`'], '`⎕C` lowercases; `1 ⎕C` uppercases.'),
    fill('Is a character a letter? Test each character of the string.', "s←'R2D2' ⋄ s___⎕A", ['∊'], 'Membership in `⎕A` marks the uppercase letters: `1 0 1 0`.'),
    code({ prompt: "Shout it: print `'quiet please'` in capitals: `QUIET PLEASE`.", expected: 'QUIET PLEASE', solution: "1 ⎕C 'quiet please'", hint: '`1 ⎕C` uppercases.' }),
  ]),

  level('apl-23', 'Finding Text', 'Find a word inside a sentence', [
    learn('Find', "`pattern⍷text` marks with a 1 every position where the pattern **starts** in the text.", L("      'an'⍷'banana'", '0 1 0 1 0 0', "      ⍸'an'⍷'banana'", '2 4')),
    predict("'ab'⍷'abcabc'", '1 0 0 1 0 0', ['1 1 0 1 1 0', '2', '0 1 0 0 1 0'], 'The pattern starts at positions 1 and 4.'),
    predict("+/'is'⍷'this is it'", '2', ['3', '1', '10'], '`this` contains one `is` and then there is the word `is`.'),
    learn('Contains', 'To ask "does the text contain the pattern **anywhere**?", reduce the find mask with **or**: `∨/`.', L("      ∨/'cat'⍷'concatenate'", '1', "      ∨/'dog'⍷'concatenate'", '0')),
    quiz('What does `∨/` do to a Boolean vector?', 'Gives 1 if any item is 1', ['Gives 1 if all items are 1', 'Counts the 1s', 'Reverses it'], 'Or-reduce is "any"; `∧/` is "all".'),
    predict("∧/'aeiou'∊'education'", '1', ['0', '5', '1 1 1 1 1'], '"education" contains every vowel.'),
    fill('Where does the word `cat` start in the sentence?', "___'cat'___'the cat sat'", ['⍸', '⍷'], 'Find gives the mask, `⍸` turns it into positions: 5.'),
    code({ prompt: "How many times does `'aa'` occur in `'aaaa'`, counting overlaps? Print `3`.", expected: '3', solution: "+/'aa'⍷'aaaa'", hint: 'Find marks every start position, even overlapping ones. Sum the mask.' }),
  ]),

  level('apl-24', 'Splitting', 'Cut a sentence into words', [
    learn('Partition', "`mask⊆v` groups the items of v that sit under runs of 1s and drops the rest. With `s≠' '` as the mask, the runs are the words.", L("      s←'the quick fox'", "      (s≠' ')⊆s", ' the  quick  fox ')),
    predict("≢(s≠' ')⊆s←'one two three four'", '4', ['18', '3', '1'], 'Four words.'),
    learn('A splitting train', "`' '(≠⊆⊢)s` does the same thing as a **train**: `≠` builds the mask from `' '` and s, and `⊢` passes s along. Change the separator to split on anything.", L("      ','(≠⊆⊢)'a,b,c'", ' a  b  c ', "      ≢¨' '(≠⊆⊢)'hi there'", '2 5')),
    predict("≢¨' '(≠⊆⊢)'a bb ccc'", '1 2 3', ['3', '6', '1 1 1'], 'The length of each word.'),
    quiz('Why are double spaces no problem for `(s≠\' \')⊆s`?', 'Runs of 0s just separate groups; empty groups are not kept', ['APL removes double spaces automatically', 'They are a problem: you get empty words', '⊆ ignores the mask'], '`⊆` keeps only the runs of 1s.'),
    predict("⊃' '(≠⊆⊢)'first second'", 'first', ['second', 'f', 'first second'], '`⊃` takes the first item: the first word.'),
    fill('Split the CSV line on commas.', "line←'red,green,blue' ⋄ ','___line", ['(≠⊆⊢)'], 'The splitting train with `,` as the separator.'),
    code({ prompt: "Print the **number of words** in `'  spaces   everywhere  here '`: `3`.", expected: '3', solution: "≢' '(≠⊆⊢)'  spaces   everywhere  here '", hint: "Split on spaces with `' '(≠⊆⊢)`, then count the pieces with `≢`." }),
  ]),

  level('apl-25', 'Joining', 'Enlist and join words back together', [
    learn('Enlist', 'Monadic `∊` flattens a nested array into one simple vector: the words get glued together.', L("      ∊'ab' 'cd' 'ef'", 'abcdef')),
    predict("∊'to' 'get' 'her'", 'together', ['to get her', 'tgh', '3']),
    learn('Join with a separator', "Put the separator in front of every word with `' ',¨words`, enlist, then drop the first character.", L("      w←'red' 'green' 'blue'", "      ∊' ',¨w", ' red green blue', "      1↓∊' ',¨w", 'red green blue', "      1↓∊'/',¨w", 'red/green/blue')),
    predict("1↓∊'-',¨'a' 'b' 'c'", 'a-b-c', ['-a-b-c', 'abc', 'a-b-c-'], 'Each item gets a `-` in front; the first one is dropped.'),
    quiz("Why `1↓` in `1↓∊' ',¨w`?", 'To remove the separator in front of the first word', ['To remove the last word', 'To turn the text into a number', 'Enlist needs it'], 'Every word got a separator in front, including the first.'),
    predict("⌽¨'abc' 'de'", ' cba  ed', ['edcba', ' ed  cba', 'cbaed'], 'Each word is reversed on its own.'),
    parsons("Reverse the order of the words: print `fox brown quick`.", ["s←'quick brown fox'", "w←' '(≠⊆⊢)s", "1↓∊' ',¨⌽w"], ["1↓∊' ',¨⌽¨w"]),
    code({ prompt: "Reverse **each word** of `'hello world'` but keep the word order: `olleh dlrow`.", starter: "s←'hello world'", expected: 'olleh dlrow', solution: "s←'hello world'\n1↓∊' ',¨⌽¨' '(≠⊆⊢)s", hint: "Split, reverse each with `⌽¨`, then join with spaces." }),
  ]),

  level('apl-26', 'Text and Numbers', 'Format with ⍕ and execute with ⍎', [
    learn('Format', '`⍕` turns any array into the **characters** that would be printed. After that you can count digits, catenate text and so on.', L('      ⍴⍕12345', '5', "      'Total: ',⍕3+4", 'Total: 7')),
    predict("'Score: ',⍕10×4", 'Score: 40', ["Score: 10×4", 'Score: 10 4', '40'], '`⍕` turns the number 40 into text.'),
    learn('Execute', '`⍎` runs a string as APL code. It is a quick way to read numbers from text. With `¨` you can execute each digit.', L("      ⍎'2+3'", '5', "      ⍎¨'123'", '1 2 3', "      +/⍎¨⍕4096", '19')),
    predict('≢⍕2*20', '7', ['20', '1048576', '2'], '2*20 is 1048576, which has 7 digits.'),
    predict("+/⍎¨⍕999", '27', ['999', '9 9 9', '3'], 'The digits 9, 9 and 9 sum to 27.'),
    quiz('Which expression reverses the **digits** of the number 1234 and gives the number 4321?', '`⍎⌽⍕1234`', ['`⌽1234`', '`⍕⌽1234`', '`⌽⍎1234`'], 'Format, reverse the characters, execute back into a number.'),
    fill('Read the numbers in the text and add them up.', "+/___'10 20 30'", ['⍎'], '`⍎` reads the text as the vector `10 20 30`.'),
    code({ prompt: 'Is 12321 a palindrome **number**? Print `1`.', expected: '1', solution: '{(⍕⍵)≡⌽⍕⍵}12321', hint: 'Compare the formatted number with its reverse using `≡`.' }),
  ]),

  level('apl-27', 'Counting Letters', 'Key ⌸ groups equal items', [
    learn('Key', '`f⌸v` groups the **equal items** of v. For each distinct item, f gets the item as ⍺ and its positions as ⍵.', L("      {⍺,≢⍵}⌸'banana'", 'b 1', 'a 3', 'n 2', "      {≢⍵}⌸'banana'", '1 3 2')),
    predict("{≢⍵}⌸'hello'", '1 1 2 1', ['1 1 2 2 1', '4', '2'], 'h, e, l, o: the `l` appears twice.'),
    predict("{⍺}⌸'mississippi'", 'misp', ['mississippi', 'imps', '4 4 2 1'], 'The distinct letters in order of first appearance, like `∪`.'),
    learn('Most common', 'Combine key with grade to find the most frequent item.', L("      s←'mississippi'", '      c←{≢⍵}⌸s', '      c', '1 4 4 2', "      (∪s)[⊃⍒c]", 'i')),
    quiz('In `{⍺,≢⍵}⌸v`, what is `⍵` for each group?', 'The positions where that item occurs', ['The item itself', 'The whole vector', 'The number of groups'], '`⍺` is the item, `⍵` its positions; `≢⍵` counts them.'),
    predict("⌈/{≢⍵}⌸3 1 3 3 1", '3', ['5', '2', '1'], '3 occurs three times, 1 twice.'),
    fill('Count how often each number occurs.', 'v←1 2 1 1 3 ⋄ {≢⍵}___v', ['⌸'], 'The counts are `3 1 1`.'),
    code({ prompt: "Print the **largest count** of any single letter in `'abracadabra'`: `5`.", expected: '5', solution: "⌈/{≢⍵}⌸'abracadabra'", hint: '`{≢⍵}⌸` counts each letter; take the maximum with `⌈/`.' }),
  ]),

  level('apl-28', 'Palindromes', 'Clean up text and compare', [
    learn('The palindrome test', 'A string is a palindrome when it **matches its reverse**: `{⍵≡⌽⍵}`.', L("      {⍵≡⌽⍵}'racecar'", '1', "      {⍵≡⌽⍵}'rocket'", '0')),
    predict("{⍵≡⌽⍵}'abba'", '1', ['0', 'abba', '1 1 1 1']),
    learn('Cleaning first', 'Real sentences have capitals, spaces and punctuation. Lowercase with `⎕C`, then keep only the letters.', L("      s←⎕C 'Taco cat!'", "      (s∊⎕C ⎕A)/s", 'tacocat')),
    predict("{(⍵∊⎕A)/⍵}'A-B C'", 'ABC', ['A-B C', 'A B C', 'AB'], 'Only uppercase letters survive.'),
    quiz('Why lowercase **before** filtering with `⎕C ⎕A`?', 'Otherwise the capital letters would be filtered out', ['It is faster', '⎕C also removes spaces', 'It is not needed'], 'The filter only accepts lowercase letters.'),
    predict("{⍵≡⌽⍵}'Abba'", '0', ['1', 'abbA', '2'], '`A` and `a` are different characters.'),
    parsons('Test whether the sentence is a palindrome when you ignore case and punctuation. It prints `1`.', ["s←'Was it a car or a cat I saw?'", 's←⎕C s', 's←(s∊⎕C ⎕A)/s', '{⍵≡⌽⍵}s'], ['s←1 ⎕C s', '{⍵≡⌽⍵}⎕C s']),
    code({ prompt: "Write `pal←{…}` that ignores case and non-letters, then print `pal 'No lemon, no melon'` (`1`).", starter: "pal←{\n  ⍵\n}\npal 'No lemon, no melon'", expected: '1', solution: "pal←{\n  s←⎕C ⍵\n  t←(s∊⎕C ⎕A)/s\n  t≡⌽t\n}\npal 'No lemon, no melon'", hint: 'Lowercase, keep the letters, then compare with the reverse.' }),
  ]),

  level('apl-29', 'Search and Replace', 'Masks, indexed assignment and @', [
    learn('Indexed assignment', 'You can assign into positions of a variable: `s[i]←x`. Combine it with a mask turned into positions.', L("      s←'a b c'", "      s[⍸s=' ']←'_'", '      s', 'a_b_c')),
    predict("s←'hello' ⋄ s[1]←'j' ⋄ s", 'jello', ['hello', 'j', 'jhello']),
    learn('The at operator', "`new@positions⊢array` returns a **copy** with the items at those positions replaced. The positions can also be given by a function that returns a mask.", L("      '*'@2 4⊢'abcde'", 'a*c*e', "      '-'@{⍵=' '}'a b c'", 'a-b-c')),
    predict("'0'@{⍵∊'aeiou'}'banana'", 'b0n0n0', ['banana', '000', 'bnn'], 'Every vowel is replaced.'),
    quiz('What is the difference between `s[i]←x` and `x@i⊢s`?', '`s[i]←x` changes s; `@` returns a changed copy', ['There is none', '`@` changes s', '`s[i]←x` only works on numbers'], 'Indexed assignment modifies the variable; `@` is a function that leaves it alone.'),
    predict("{⍵×10}@(>∘3)⊢1 5 2 6", '1 50 2 60', ['10 50 20 60', '1 5 2 6', '50 60'], 'Only the items greater than 3 are multiplied.'),
    fill("Censor every `e` with `*`.", "'*'@{⍵___'e'}'beekeeper'", ['='], 'The function marks the `e`s; `@` replaces them: `b**k**p*r`.'),
    code({ prompt: "Replace every space in `'snake case name'` by `_`: `snake_case_name`.", expected: 'snake_case_name', solution: "'_'@{⍵=' '}'snake case name'", hint: "`'_'@{⍵=' '}` or indexed assignment both work." }),
  ]),

  level('apl-30', 'Boss: The Word Wyrm', 'Text processing showdown', [
    predict("≢' '(≠⊆⊢)'to be or not to be'", '6', ['18', '4', '5']),
    predict("{≢⍵}⌸'aab'", '2 1', ['1 2', '3', '2']),
    predict("1↓∊'+',¨⍕¨1 2 3", '1+2+3', ['+1+2+3', '6', '123']),
    quiz("What does `⍎'3×4'` give?", '12', ["'3×4'", '3 4', 'an error'], '`⍎` executes the text.'),
    code({ prompt: "Capitalise the first letter of `'apl'`: print `Apl`.", starter: "w←'apl'", expected: 'Apl', solution: "w←'apl'\n(1 ⎕C 1↑w),1↓w", hint: 'Uppercase the first character with `1 ⎕C`, then catenate the rest.' }),
    code({ prompt: "Print the **longest word** of `'a quick brownish fox'`: `brownish`.", expected: 'brownish', solution: "w←' '(≠⊆⊢)'a quick brownish fox'\n⊃w[⍒≢¨w]", hint: 'Split, measure each word with `≢¨`, grade down, and pick the first.' }),
    code({ prompt: "Acronym time: print the first letters of `'portable network graphics'` in capitals: `PNG`.", expected: 'PNG', solution: "1 ⎕C ⊃¨' '(≠⊆⊢)'portable network graphics'", hint: '`⊃¨` takes the first character of each word.' }),
  ], true),
];
