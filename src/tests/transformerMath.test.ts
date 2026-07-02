import { describe, expect, it } from 'vitest';
import { computeAttention, dot, nextTokenProbabilities, softmax } from '../lib/transformerMath';

describe('transformer math', () => {
  it('computes dot products', () => {
    expect(dot([1, 2, 3], [2, 0, 1])).toBe(5);
  });

  it('softmax sums to one', () => {
    const values = softmax([1, 2, 3]);
    expect(values.reduce((sum, value) => sum + value, 0)).toBeCloseTo(1, 6);
    expect(values[2]).toBeGreaterThan(values[1]);
  });

  it('computes attention weights and weighted outputs', () => {
    const result = computeAttention(
      [[1, 0]],
      [
        [1, 0],
        [0, 1]
      ],
      [
        [2, 0],
        [0, 2]
      ]
    );
    expect(result.weights[0][0]).toBeGreaterThan(result.weights[0][1]);
    expect(result.outputs[0][0]).toBeGreaterThan(result.outputs[0][1]);
  });

  it('projects hidden representations into next-token probabilities', () => {
    const probs = nextTokenProbabilities([1, 0], [[2, 0], [0, 1]], ['door', 'banana']);
    expect(probs[0].probability).toBeGreaterThan(probs[1].probability);
  });
});
