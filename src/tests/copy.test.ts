import { describe, expect, it } from 'vitest';
import { levels } from '../data/levels';
import { DIMENSIONS } from '../lib/model';

const CJK = /[　-〿一-鿿＀-￯]/;

describe('course copy', () => {
  const entries = levels.flatMap((l) => [l.title, l.subtitle, ...l.intro]).concat(DIMENSIONS.map((d) => ({ ...d })));
  it('has both languages for every entry and no Chinese in English text', () => {
    for (const e of entries) {
      expect(e.en.trim()).not.toBe('');
      expect(e.zh.trim()).not.toBe('');
      expect(e.en).not.toMatch(CJK);
      expect(e.zh).toMatch(CJK);
    }
  });
  it('avoids the old gamified framing', () => {
    const text = JSON.stringify(levels);
    for (const word of ['AI agent', 'brain', 'Phase 2', 'Boss', 'Escape Room', 'Arena', 'Forge']) expect(text).not.toContain(word);
  });
});
