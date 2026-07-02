import type { CandidateProbability } from '../types';

export function dot(a: number[], b: number[]) {
  return a.reduce((sum, value, index) => sum + value * (b[index] ?? 0), 0);
}

export function softmax(values: number[]) {
  const max = Math.max(...values);
  const exps = values.map((value) => Math.exp(value - max));
  const sum = exps.reduce((acc, value) => acc + value, 0);
  return exps.map((value) => value / sum);
}

export function scaledDotProductScores(queries: number[][], keys: number[][]) {
  const scale = Math.sqrt(keys[0]?.length ?? 1);
  return queries.map((query) => keys.map((key) => dot(query, key) / scale));
}

export function applyCausalMask(scores: number[][]) {
  return scores.map((row, rowIndex) =>
    row.map((value, colIndex) => (colIndex > rowIndex ? Number.NEGATIVE_INFINITY : value))
  );
}

export function weightedSum(weights: number[], values: number[][]) {
  const width = values[0]?.length ?? 0;
  return Array.from({ length: width }, (_, col) =>
    weights.reduce((sum, weight, row) => sum + weight * (values[row]?.[col] ?? 0), 0)
  );
}

export function computeAttention(
  queries: number[][],
  keys: number[][],
  values: number[][],
  options: { causal?: boolean } = {}
) {
  const rawScores = scaledDotProductScores(queries, keys);
  const maskedScores = options.causal ? applyCausalMask(rawScores) : rawScores;
  const weights = maskedScores.map((row) => softmax(row));
  const outputs = weights.map((row) => weightedSum(row, values));
  return { rawScores, maskedScores, weights, outputs };
}

export function matVec(matrix: number[][], vector: number[]) {
  return matrix.map((row) => dot(row, vector));
}

export function addVec(a: number[], b: number[]) {
  return a.map((value, index) => value + (b[index] ?? 0));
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
