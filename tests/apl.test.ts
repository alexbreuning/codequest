import { describe, expect, it } from 'vitest';
import { runApl } from '../src/runners/apl/apl';

const out = (src: string) => {
  const r = runApl(src);
  if (!r.ok) throw new Error(r.stderr);
  return r.stdout;
};
const fails = (src: string) => runApl(src).stderr;

describe('APL basics', () => {
  it.each([
    ['1+2', '3'],
    ['2×3+4', '14'],
    ['1 2 3+10', '11 12 13'],
    ['¯3', '¯3'],
    ['5-8', '¯3'],
    ['÷4', '0.25'],
    ['10÷3', '3.333333333'],
    ['⍳5', '1 2 3 4 5'],
    ['+/⍳10', '55'],
    ['×/1 2 3 4', '24'],
    ['+\\1 2 3 4', '1 3 6 10'],
    ['⌈/3 9 2', '9'],
    ['2 3⍴⍳6', '1 2 3\n4 5 6'],
    ['⍴2 3⍴⍳6', '2 3'],
    ['≢1 2 3', '3'],
    ['⌽1 2 3', '3 2 1'],
    ["'hello'", 'hello'],
    ["⌽'hello'", 'olleh'],
    ['1 0 1/1 2 3', '1 3'],
    ['2|⍳6', '1 0 1 0 1 0'],
    ['(2|⍳6)/⍳6', '1 3 5'],
    ['3↑⍳10', '1 2 3'],
    ['¯2↑⍳10', '9 10'],
    ['3↓⍳5', '4 5'],
    ['5↑1 2', '1 2 0 0 0'],
    ['x←3 ⋄ x×x', '9'],
    ['1 2 3∊2', '0 1 0'],
    ["'abc'⍳'cab'", '3 1 2'],
    ['∪3 1 3 2 1', '3 1 2'],
    ['⍋3 1 2', '2 3 1'],
    ['v←3 1 2 ⋄ v[⍋v]', '1 2 3'],
    ['(⍳3)∘.×⍳3', '1 2 3\n2 4 6\n3 6 9'],
    ['1 2 3+.×4 5 6', '32'],
    ['⍉2 3⍴⍳6', '1 4\n2 5\n3 6'],
    ['2⊥1 0 1', '5'],
    ['2 2 2⊤5', '1 0 1'],
    ['+/2 3⍴⍳6', '6 15'],
    ['+⌿2 3⍴⍳6', '5 7 9'],
    ['0=3|⍳10', '0 0 1 0 0 1 0 0 1 0'],
    ['⍸0 1 1 0 1', '2 3 5'],
    ['10 20 30[2]', '20'],
    ["'abc','def'", 'abcdef'],
    ['1 2,3', '1 2 3'],
    ['≡1 2', '1'],
    ['1 2≡1 2', '1'],
    ['2*10', '1024'],
    ['!5', '120'],
    ['3!5', '10'],
    ['○1', '3.141592654'],
    ['⌊3.7', '3'],
    ['1E3', '1000'],
    ['0.1+0.2', '0.3'],
  ])('%s', (src, expected) => {
    expect(out(src)).toBe(expected);
  });
});

describe('APL nested arrays', () => {
  it.each([
    ['(1 2)(3 4)', ' 1 2  3 4'],
    ['≢(1 2)(3 4 5)', '2'],
    ['≢¨(1 2)(3 4 5)', '2 3'],
    ["⍴¨'ab' 'cde'", ' 2  3'],
    ['⊃(1 2)(3 4)', '1 2'],
    ['↑(1 2)(3 4 5)', '1 2 0\n3 4 5'],
    ["' '(≠⊆⊢)'hi there you'", ' hi  there  you'],
    ['≡(1 2)(3 4)', '2'],
    ['+/¨(1 2)(3 4)', '3 7'],
    ["⌽¨'ab' 'cd'", ' ba  dc'],
    ['1(2 3)', '1  2 3'],
    ['⊂1 2', ' 1 2'],
  ])('%s', (src, expected) => {
    expect(out(src)).toBe(expected);
  });
});

describe('APL dfns, trains and operators', () => {
  it.each([
    ['{⍵×2}5', '10'],
    ['3{⍺+⍵}4', '7'],
    ['sq←{⍵*2} ⋄ sq 1 2 3', '1 4 9'],
    ['fact←{⍵≤1:1 ⋄ ⍵×∇ ⍵-1} ⋄ fact 6', '720'],
    ['fib←{⍵≤2:1 ⋄ (∇ ⍵-1)+∇ ⍵-2} ⋄ fib¨⍳8', '1 1 2 3 5 8 13 21'],
    ['avg←+/÷≢ ⋄ avg 1 2 3 4', '2.5'],
    ['(+/÷≢)2 4 6', '4'],
    ['(⌈/-⌊/)3 9 1', '8'],
    ['2-⍨10', '8'],
    ['×⍨4', '16'],
    ['{⍺←10 ⋄ ⍺+⍵}1', '11'],
    ['2{⍺←10 ⋄ ⍺+⍵}1', '3'],
    ['(1∘+)5', '6'],
    ['(+∘÷)2', '0.5'],
    ['{⍵+1}⍣3⊢0', '3'],
    ['{1+÷⍵}⍣=1', '1.618033989'],
    ['+/⍤1⊢2 3⍴⍳6', '6 15'],
    ["{⍺,≢⍵}⌸'abaca'", 'a 3\nb 1\nc 1'],
    ['0@2⊢1 2 3', '1 0 3'],
    ['{⍵×10}@(>∘2)⊢1 2 3 4', '1 2 30 40'],
    ['x←1 2 3 ⋄ x+←10 ⋄ x', '11 12 13'],
    ['⎕←1+1 ⋄ 5', '2\n5'],
    ['a←b←4 ⋄ a+b', '8'],
    ['twice←{⍺⍺ ⍺⍺ ⍵} ⋄ (1∘+)twice 5', '7'],
    ['(⍕42),"!"', '42!'],
    ['⍎"1+2"', '3'],
    ['⎕A[⍳3]', 'ABC'],
  ])('%s', (src, expected) => {
    expect(out(src)).toBe(expected);
  });
});

describe('APL errors', () => {
  it('reports errors like Dyalog', () => {
    expect(fails('1 2+1 2 3')).toMatch(/LENGTH ERROR/);
    expect(fails('÷0')).toMatch(/DOMAIN ERROR/);
    expect(fails('foo+1')).toMatch(/VALUE ERROR/);
    expect(fails("1+'a'")).toMatch(/DOMAIN ERROR/);
    expect(fails('{∇ ⍵}1')).toMatch(/DEPTH ERROR|LIMIT ERROR/);
  });
  it('keeps output printed before the error', () => {
    const r = runApl('1+1\n1 2+1 2 3');
    expect(r.stdout).toBe('2');
    expect(r.ok).toBe(false);
  });
});

describe('APL additions for the longer course', () => {
  it.each([
    ['2-/1 4 9 16', '¯3 ¯5 ¯7'],
    ['2+/⍳5', '3 5 7 9'],
    ['3+/⍳5', '6 9 12'],
    ['¯2-/1 4 9', '3 5'],
    ['2+⌿3 2⍴⍳6', '4  6\n8 10'],
    ['2 4 6⍸1 3 5 7', '0 1 2 3'],
    ["1 ⎕C 'abc'", 'ABC'],
    ['x←⍳5 ⋄ x[2]←99 ⋄ x', '1 99 3 4 5'],
    ['x←⍳5 ⋄ x[2 4]←0 ⋄ x', '1 0 3 0 5'],
    ['x←⍳5 ⋄ x[1 2]←7 8 ⋄ x', '7 8 3 4 5'],
    ['m←2 3⍴0 ⋄ m[2;3]←5 ⋄ m', '0 0 0\n0 0 5'],
    ['m←2 3⍴0 ⋄ m[1;]←1 ⋄ m', '1 1 1\n0 0 0'],
    ['x←1 2 3 ⋄ x[2]+←10 ⋄ x', '1 12 3'],
    ['(a b)←1 2 ⋄ a+b', '3'],
    ["(w h)←3 4 ⋄ w×h", '12'],
    ['f←{v←⍵ ⋄ v[1]←0 ⋄ v} ⋄ f 5 6 7', '0 6 7'],
    ["≢(s≠' ')⊆s←'a bc d'", '3'],
    ['x+x←3', '6'],
    ['(y×2)+y←5', '15'],
    ['1+(z×z←4)', '17'],
    ['(⌽⍤⍳)3', '3 2 1'],
    ['2 (-⍤+) 3', '¯5'],
    ['0@2⊢3 2⍴⍳6', '1 2\n0 0\n5 6'],
    ['(10×⊢)@1⊢2 2⍴⍳4', '10 20\n 3  4'],
    ['2⌷3 2⍴⍳6', '3 4'],
  ])('%s', (src, want) => expect(out(src)).toBe(want));
});

describe('APL boxed display (]box on)', () => {
  const boxed = (src: string) => {
    const r = runApl(src, { boxing: true });
    if (!r.ok) throw new Error(r.stderr);
    return r.stdout;
  };
  it('tells characters from numbers', () => {
    expect(boxed("'1'")).toBe('1\n-');
    expect(boxed('1')).toBe('1');
    expect(boxed("'123'")).toBe('┌→──┐\n│123│\n└───┘');
    expect(boxed('1 2 3')).toBe('┌→────┐\n│1 2 3│\n└~────┘');
  });
  it('shows matrices, higher ranks and empty arrays', () => {
    expect(boxed('2 3⍴⍳6')).toBe('┌→────┐\n↓1 2 3│\n│4 5 6│\n└~────┘');
    expect(boxed('2 2 2⍴⍳8')).toBe('┌┌→──┐\n↓↓1 2│\n││3 4│\n││   │\n││5 6│\n││7 8│\n└└~──┘');
    expect(boxed('⍬')).toBe('┌⊖┐\n│0│\n└~┘');
  });
  it('shows nesting, enclosed scalars and mixed arrays', () => {
    expect(boxed("'abc' (1 2 3) (2 2⍴⍳4)")).toBe([
      '┌→────────────────────┐',
      '│ ┌→──┐ ┌→────┐ ┌→──┐ │',
      '│ │abc│ │1 2 3│ ↓1 2│ │',
      '│ └───┘ └~────┘ │3 4│ │',
      '│               └~──┘ │',
      '└∊────────────────────┘',
    ].join('\n'));
    expect(boxed('⊂1 2')).toBe('┌───────┐\n│ ┌→──┐ │\n│ │1 2│ │\n│ └~──┘ │\n└∊──────┘');
    expect(boxed("'x' 2")).toBe('┌→──┐\n│x 2│\n│-  │\n└+──┘');
  });
  it('switches with ]box on / ]box off in the code', () => {
    expect(out("1 2\n]box on\n1 2\n]box off\n1 2")).toBe('1 2\nWas OFF\n┌→──┐\n│1 2│\n└~──┘\nWas ON\n1 2');
    expect(fails(']box maybe')).toMatch(/COMMAND ERROR/);
  });
  it('shows that ⍕ makes characters, and leaves plain display alone', () => {
    expect(boxed('⍕1 2 3')).toBe('┌→────┐\n│1 2 3│\n└─────┘');
    expect(out('⍕1 2 3')).toBe('1 2 3');
  });
});
