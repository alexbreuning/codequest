import { describe, expect, it } from 'vitest';
import { describeSave, parseSave } from '../src/state/save-file';
import { fresh } from '../src/state/progress';

const progress = { ...fresh(), xp: 450, completed: { 'apl-1': { stars: 3 as const, bestXp: 60, at: '2026-12-01T10:00:00Z' } } };
const save = { app: 'codequest-save', format: 1, exported: '2026-12-10T12:00:00Z', progress, local: { 'cq-region': 'haskell' } };

describe('save files', () => {
  it('reads an exported save', () => {
    const s = parseSave(JSON.stringify(save));
    expect(s.progress.xp).toBe(450);
    expect(s.local['cq-region']).toBe('haskell');
    expect(describeSave(s)).toContain('450 XP · 1 lessons');
  });
  it('accepts a bare progress object', () => {
    expect(parseSave(JSON.stringify(progress)).progress.xp).toBe(450);
  });
  it('rejects things that are not saves', () => {
    expect(() => parseSave('hello')).toThrow(/not a CodeQuest save/);
    expect(() => parseSave('{"app":"other"}')).toThrow(/not a CodeQuest save/);
    expect(() => parseSave(JSON.stringify({ ...save, format: 2 }))).toThrow(/newer version/);
    expect(() => parseSave(JSON.stringify({ ...save, progress: {} }))).toThrow(/damaged/);
  });
});
