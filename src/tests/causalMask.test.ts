import { describe, expect, it } from 'vitest';
import { applyCausalMask, computeAttention } from '../lib/transformerMath';

describe('causal mask', () => {
  it('sets future scores to negative infinity', () => {
    const masked = applyCausalMask([
      [1, 2, 3],
      [1, 2, 3],
      [1, 2, 3]
    ]);
    expect(masked[0][1]).toBe(Number.NEGATIVE_INFINITY);
    expect(masked[1][2]).toBe(Number.NEGATIVE_INFINITY);
    expect(masked[2][0]).toBe(1);
  });

  it('gives future tokens zero probability after masked softmax', () => {
    const result = computeAttention(
      [
        [1, 0],
        [0, 1]
      ],
      [
        [1, 0],
        [0, 1]
      ],
      [
        [1, 0],
        [0, 1]
      ],
      { causal: true }
    );
    expect(result.weights[0][1]).toBeCloseTo(0);
    expect(result.weights[1][0]).toBeGreaterThan(0);
  });
});
