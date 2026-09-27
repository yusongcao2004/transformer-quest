import { describe, expect, it } from 'vitest';
import { CANDIDATES, VERBS, causalMaskFor, contextFor, positionEncoding, runModel, topPrediction } from '../lib/model';

const expected: Record<string, string> = { opens: 'door', eats: 'banana', walks: 'dog' };

describe('teaching model', () => {
  it.each(VERBS)('predicts the matching object after "The robot %s the"', (verb) => {
    const trace = runModel(contextFor(verb));
    const top = topPrediction(trace);
    expect(top.token).toBe(expected[verb]);
    expect(top.probability).toBeGreaterThan(0.8);
  });

  it('keeps every attention row a probability distribution', () => {
    const trace = runModel(['The', 'robot', 'opens', 'the', 'door']);
    for (const row of trace.weights) expect(row.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 9);
  });

  it('gives future positions exactly zero weight under the causal mask', () => {
    const trace = runModel(['The', 'robot', 'opens', 'the', 'door']);
    trace.weights.forEach((row, i) => row.forEach((w, j) => j > i && expect(w).toBe(0)));
  });

  it('makes earlier positions independent of later tokens', () => {
    const a = runModel(['The', 'robot', 'opens', 'the', 'door']);
    const b = runModel(['The', 'robot', 'opens', 'the', 'banana']);
    for (let i = 0; i < 4; i++) {
      a.hidden[i].forEach((v, d) => expect(v).toBeCloseTo(b.hidden[i][d], 12));
    }
  });

  it('lets the article attend to the answer when the mask is removed', () => {
    const open = Array.from({ length: 5 }, () => Array(5).fill(false));
    const trace = runModel(['The', 'robot', 'opens', 'the', 'door'], { mask: open });
    expect(trace.weights[3][4]).toBeGreaterThan(0.1);
  });

  it('attends from the final article mostly to the verb', () => {
    const trace = runModel(contextFor('opens'));
    expect(trace.weights[3][2]).toBeGreaterThan(0.8);
  });

  it('spreads attention evenly when the query is zero', () => {
    const trace = runModel(contextFor('opens'), { queryOverride: { position: 3, query: [0, 0, 0, 0, 0] } });
    trace.weights[3].forEach((w) => expect(w).toBeCloseTo(0.25, 9));
  });

  it('gives each position a different encoding and identical tokens different inputs', () => {
    expect(positionEncoding(0)).not.toEqual(positionEncoding(1));
    const trace = runModel(contextFor('opens'));
    expect(trace.inputs[0]).not.toEqual(trace.inputs[3]);
    const flat = runModel(contextFor('opens'), { noPosition: true });
    expect(flat.inputs[0]).toEqual(flat.inputs[3]);
  });

  it('rejects unknown tokens and badly sized overrides', () => {
    expect(() => runModel(['The', 'spaceship'])).toThrow(/Unknown token/);
    expect(() => runModel(contextFor('opens'), { queryOverride: { position: 3, query: [1, 2] } })).toThrow();
  });

  it('builds a causal mask with the upper triangle blocked', () => {
    expect(causalMaskFor(3)).toEqual([
      [false, true, true],
      [false, false, true],
      [false, false, false]
    ]);
    expect(CANDIDATES).toHaveLength(3);
  });
});
