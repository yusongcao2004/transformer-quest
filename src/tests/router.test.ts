import { describe, expect, it } from 'vitest';
import { hrefFor, parseHash } from '../lib/router';

describe('hash routes', () => {
  it('parses lesson links and falls back to home', () => {
    expect(parseHash('#/lesson/4')).toEqual({ page: 'lesson', id: 4 });
    expect(parseHash('#/lesson/9')).toEqual({ page: 'home' });
    expect(parseHash('')).toEqual({ page: 'home' });
    expect(hrefFor({ page: 'lesson', id: 7 })).toBe('#/lesson/7');
  });
});
