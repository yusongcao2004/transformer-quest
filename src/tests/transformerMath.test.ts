import { describe, expect, it } from 'vitest';
import { addVec, computeAttention, cosine, dot, layerNorm, nextTokenProbabilities, softmax, vecMat, weightedSum } from '../lib/transformerMath';

describe('transformer math', () => {
  it('computes dot products and rejects mismatched lengths', () => {
    expect(dot([1, 2, 3], [2, 0, 1])).toBe(5);
    expect(() => dot([1, 2], [3])).toThrow();
    expect(() => addVec([1, 2], [3])).toThrow();
    expect(() => weightedSum([0.5, 0.5], [[1, 2]])).toThrow();
  });

  it('softmax sums to one and handles a fully blocked row', () => {
    const values = softmax([1, 2, 3]);
    expect(values.reduce((sum, value) => sum + value, 0)).toBeCloseTo(1, 12);
    expect(values[2]).toBeGreaterThan(values[1]);
    expect(softmax([-Infinity, -Infinity])).toEqual([0, 0]);
  });

  it('matches a hand-computed scaled dot-product attention', () => {
    // q = [1, 0]; keys [1,0] and [0,1]; scores 1/√2 and 0.
    const result = computeAttention([[1, 0]], [[1, 0], [0, 1]], [[2, 0], [0, 2]]);
    const e = Math.exp(1 / Math.SQRT2);
    expect(result.weights[0][0]).toBeCloseTo(e / (e + 1), 12);
    expect(result.outputs[0][0]).toBeCloseTo((2 * e) / (e + 1), 12);
  });

  it('applies a causal mask', () => {
    const result = computeAttention([[1, 0], [0, 1]], [[1, 0], [0, 1]], [[1, 0], [0, 1]], { causal: true });
    expect(result.weights[0][1]).toBe(0);
    expect(result.weights[1][0]).toBeGreaterThan(0);
  });

  it('multiplies a row vector by a matrix', () => {
    expect(vecMat([1, 2], [[1, 0, 1], [0, 1, 1]])).toEqual([1, 2, 3]);
    expect(() => vecMat([1, 2, 3], [[1], [1]])).toThrow();
  });

  it('normalizes to zero mean and unit variance', () => {
    const v = layerNorm([1, 2, 3, 4]);
    expect(v.reduce((a, b) => a + b, 0)).toBeCloseTo(0, 9);
    expect(v.reduce((a, b) => a + b * b, 0) / v.length).toBeCloseTo(1, 4);
  });

  it('measures cosine similarity', () => {
    expect(cosine([1, 0], [2, 0])).toBeCloseTo(1);
    expect(cosine([1, 0], [0, 1])).toBeCloseTo(0);
    expect(cosine([0, 0], [1, 0])).toBe(0);
  });

  it('projects hidden representations into next-token probabilities', () => {
    const probs = nextTokenProbabilities([1, 0], [[2, 0], [0, 1]], ['door', 'banana']);
    expect(probs[0].probability).toBeGreaterThan(probs[1].probability);
  });
});
