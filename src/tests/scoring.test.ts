import { describe, expect, it } from 'vitest';
import { isLevelComplete, starsForAttempts } from '../lib/scoring';

describe('level scoring', () => {
  it('assigns stars by attempts', () => {
    expect(starsForAttempts(1)).toBe(3);
    expect(starsForAttempts(3)).toBe(2);
    expect(starsForAttempts(4)).toBe(1);
  });

  it('detects completed levels', () => {
    expect(isLevelComplete(4, [0, 1, 4])).toBe(true);
    expect(isLevelComplete(6, [0, 1, 4])).toBe(false);
  });
});
