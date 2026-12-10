import { describe, expect, it } from 'vitest';
import { BACKTICK, GLYPH_NAMES, GLYPH_PAGES } from '../src/lib/apl-keys';

describe('APL keyboard', () => {
  const onPages = new Set(GLYPH_PAGES.flatMap((p) => [...p.keys]));
  it('names every key on every page', () => {
    expect([...onPages].filter((g) => !GLYPH_NAMES[g])).toEqual([]);
  });
  it('puts every named glyph on some page', () => {
    expect(Object.keys(GLYPH_NAMES).filter((g) => !onPages.has(g))).toEqual([]);
  });
  it('has every backtick glyph on the keyboard', () => {
    expect(Object.values(BACKTICK).filter((g) => !onPages.has(g))).toEqual([]);
  });
  it('has no duplicate keys within a page', () => {
    for (const p of GLYPH_PAGES) expect(new Set(p.keys).size, p.id).toBe([...p.keys].length);
  });
});
