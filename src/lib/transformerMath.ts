import type { CandidateProbability } from '../types';

function assertSameLength(a: number[], b: number[], op: string) {
  if (a.length !== b.length) throw new Error(`${op}: length ${a.length} does not match ${b.length}`);
}

export function dot(a: number[], b: number[]) {
  assertSameLength(a, b, 'dot');
  return a.reduce((sum, value, index) => sum + value * b[index], 0);
}

export function addVec(a: number[], b: number[]) {
  assertSameLength(a, b, 'addVec');
  return a.map((value, index) => value + b[index]);
}

export function scaleVec(v: number[], s: number) {
  return v.map((value) => value * s);
}

export function norm(v: number[]) {
  return Math.sqrt(dot(v, v));
}

export function cosine(a: number[], b: number[]) {
  const d = norm(a) * norm(b);
  return d === 0 ? 0 : dot(a, b) / d;
}

/** Row softmax. A row where every entry is -Infinity has nothing to attend to and returns all zeros. */
export function softmax(values: number[]) {
  const max = Math.max(...values);
  if (max === Number.NEGATIVE_INFINITY) return values.map(() => 0);
  const exps = values.map((value) => Math.exp(value - max));
  const sum = exps.reduce((acc, value) => acc + value, 0);
  return exps.map((value) => value / sum);
}

export function scaledDotProductScores(queries: number[][], keys: number[][]) {
  const scale = Math.sqrt(keys[0]?.length ?? 1);
  return queries.map((query) => keys.map((key) => dot(query, key) / scale));
}

/** mask[i][j] === true means position i may NOT look at position j. */
export function applyMask(scores: number[][], mask: boolean[][]) {
  return scores.map((row, i) => row.map((value, j) => (mask[i]?.[j] ? Number.NEGATIVE_INFINITY : value)));
}

export function causalMask(n: number) {
  return Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => j > i));
}

export function applyCausalMask(scores: number[][]) {
  return applyMask(scores, causalMask(scores.length));
}

export function weightedSum(weights: number[], values: number[][]) {
  if (weights.length !== values.length) throw new Error(`weightedSum: ${weights.length} weights for ${values.length} values`);
  const width = values[0]?.length ?? 0;
  return Array.from({ length: width }, (_, col) => weights.reduce((sum, weight, row) => sum + weight * values[row][col], 0));
}

export function computeAttention(
  queries: number[][],
  keys: number[][],
  values: number[][],
  options: { causal?: boolean; mask?: boolean[][] } = {}
) {
  const rawScores = scaledDotProductScores(queries, keys);
  const mask = options.mask ?? (options.causal ? causalMask(queries.length) : undefined);
  const maskedScores = mask ? applyMask(rawScores, mask) : rawScores;
  const weights = maskedScores.map((row) => softmax(row));
  const outputs = weights.map((row) => weightedSum(row, values));
  return { rawScores, maskedScores, weights, outputs };
}

/** v (length n) times M (n × m) → length m. Row-vector convention, as in x·W. */
export function vecMat(v: number[], m: number[][]) {
  if (v.length !== m.length) throw new Error(`vecMat: vector length ${v.length} does not match ${m.length} matrix rows`);
  const cols = m[0]?.length ?? 0;
  return Array.from({ length: cols }, (_, j) => v.reduce((sum, value, i) => sum + value * m[i][j], 0));
}

export function matVec(matrix: number[][], vector: number[]) {
  return matrix.map((row) => dot(row, vector));
}

export function layerNorm(vector: number[], epsilon = 1e-5) {
  const mean = vector.reduce((sum, value) => sum + value, 0) / vector.length;
  const variance = vector.reduce((sum, value) => sum + (value - mean) ** 2, 0) / vector.length;
  return vector.map((value) => (value - mean) / Math.sqrt(variance + epsilon));
}

export function relu(vector: number[]) {
  return vector.map((value) => Math.max(0, value));
}

export function nextTokenProbabilities(
  hidden: number[],
  outputProjection: number[][],
  candidates: string[]
): CandidateProbability[] {
  const logits = matVec(outputProjection, hidden);
  const probabilities = softmax(logits);
  return candidates.map((token, index) => ({ token, logit: logits[index], probability: probabilities[index] }));
}
