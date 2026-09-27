/**
 * A tiny decoder-only Transformer with hand-set weights.
 *
 * One block, one attention head, d_model = 5. Every lesson reads its numbers
 * from here, so what the page shows is always what this model computes.
 *
 * The five dimensions are given readable names so the numbers can be talked
 * about. Trained models do not have dimensions that line up with meanings.
 */
import {
  addVec,
  causalMask,
  computeAttention,
  layerNorm,
  relu,
  softmax,
  vecMat
} from './transformerMath';

export const D_MODEL = 5;

export const DIMENSIONS = [
  { en: 'open', zh: '开' },
  { en: 'eat', zh: '吃' },
  { en: 'walk', zh: '走' },
  { en: 'article', zh: '冠词' },
  { en: 'agent', zh: '施事者' }
] as const;

export const EMBEDDINGS: Record<string, number[]> = {
  The: [0, 0, 0, 1, 0],
  the: [0, 0, 0, 1, 0],
  robot: [0, 0, 0, 0, 1],
  opens: [1, 0, 0, 0, 0],
  eats: [0, 1, 0, 0, 0],
  walks: [0, 0, 1, 0, 0],
  door: [0.8, 0, 0, 0, 0],
  banana: [0, 0.8, 0, 0, 0],
  dog: [0, 0, 0.8, 0, 0.2]
};

export const VERBS = ['opens', 'eats', 'walks'] as const;
export type Verb = (typeof VERBS)[number];
export const CANDIDATES = ['door', 'banana', 'dog'] as const;

/** Sinusoidal position encoding (Vaswani et al.), scaled down so it nudges rather than drowns the meaning dimensions. */
export const POSITION_SCALE = 0.1;

export function positionEncoding(pos: number, d = D_MODEL, scale = POSITION_SCALE) {
  return Array.from({ length: d }, (_, i) => {
    const angle = pos / 10000 ** ((2 * Math.floor(i / 2)) / d);
    return scale * (i % 2 === 0 ? Math.sin(angle) : Math.cos(angle));
  });
}

const zeros = () => Array.from({ length: D_MODEL }, () => 0);
const matrix = (entries: [number, number, number][]) => {
  const m = Array.from({ length: D_MODEL }, zeros);
  for (const [i, j, v] of entries) m[i][j] = v;
  return m;
};

/**
 * W_Q: an article asks "which action came before me?" (query on dim 3),
 *      a verb asks "who is doing this?" (query on dim 4).
 * W_K: action words and the nouns they go with answer on dim 3,
 *      the agent answers on dim 4.
 * W_V: pass the meaning dimensions through; drop the article marker.
 */
export const W_Q = matrix([
  [3, 3, 2.5],
  [0, 4, 2],
  [1, 4, 2],
  [2, 4, 2]
]);
export const W_K = matrix([
  [0, 3, 2.5],
  [1, 3, 2.5],
  [2, 3, 2.5],
  [4, 4, 2]
]);
export const W_V = matrix([
  [0, 0, 1],
  [1, 1, 1],
  [2, 2, 1],
  [4, 4, 1]
]);

/** Feed-forward: ReLU(x·W1 + b1)·W2. Here it zeroes small activations and keeps the strongest meaning. */
export const FFN_W1 = matrix([
  [0, 0, 1],
  [1, 1, 1],
  [2, 2, 1],
  [3, 3, 1],
  [4, 4, 1]
]);
export const FFN_B1 = [-0.5, -0.5, -0.5, -0.5, -0.5];
export const FFN_W2 = matrix([
  [0, 0, 1],
  [1, 1, 1],
  [2, 2, 1],
  [3, 3, 1],
  [4, 4, 1]
]);

/** Output projection: one row per candidate token. */
export const W_OUT = [
  [2.5, 0, 0, 0, 0],
  [0, 2.5, 0, 0, 0],
  [0, 0, 2.5, 0, 0]
];

export function embed(token: string) {
  const e = EMBEDDINGS[token];
  if (!e) throw new Error(`Unknown token "${token}"`);
  return e;
}

export interface TraceOptions {
  /** Custom attention mask; true blocks row i from looking at column j. Defaults to the causal mask. */
  mask?: boolean[][];
  /** Replace the query vector at one position (used by the attention lesson). */
  queryOverride?: { position: number; query: number[] };
  /** Leave out the position encoding. */
  noPosition?: boolean;
}

export function runModel(tokens: string[], options: TraceOptions = {}) {
  if (tokens.length === 0) throw new Error('runModel needs at least one token');
  const embeddings = tokens.map(embed);
  const positions = tokens.map((_, i) => (options.noPosition ? zeros() : positionEncoding(i)));
  const inputs = embeddings.map((e, i) => addVec(e, positions[i]));

  const queries = inputs.map((x) => vecMat(x, W_Q));
  if (options.queryOverride) {
    const { position, query } = options.queryOverride;
    if (query.length !== D_MODEL) throw new Error('queryOverride has the wrong length');
    queries[position] = query;
  }
  const keys = inputs.map((x) => vecMat(x, W_K));
  const values = inputs.map((x) => vecMat(x, W_V));
  const mask = options.mask ?? causalMask(tokens.length);
  const attention = computeAttention(queries, keys, values, { mask });

  const residual1 = inputs.map((x, i) => addVec(x, attention.outputs[i]));
  const norm1 = residual1.map((v) => layerNorm(v));
  const ffnHidden = norm1.map((v) => relu(addVec(vecMat(v, FFN_W1), FFN_B1)));
  const ffnOut = ffnHidden.map((h) => vecMat(h, FFN_W2));
  const residual2 = norm1.map((v, i) => addVec(v, ffnOut[i]));
  const hidden = residual2.map((v) => layerNorm(v));

  const last = hidden[hidden.length - 1];
  const logits = W_OUT.map((row) => row.reduce((sum, w, i) => sum + w * last[i], 0));
  const probabilities = softmax(logits);
  const prediction = CANDIDATES.map((token, i) => ({ token, logit: logits[i], probability: probabilities[i] }));

  return {
    tokens,
    embeddings,
    positions,
    inputs,
    queries,
    keys,
    values,
    mask,
    scores: attention.rawScores,
    maskedScores: attention.maskedScores,
    weights: attention.weights,
    attentionOut: attention.outputs,
    residual1,
    norm1,
    ffnHidden,
    ffnOut,
    residual2,
    hidden,
    logits,
    prediction
  };
}

export type ModelTrace = ReturnType<typeof runModel>;

export function contextFor(verb: Verb) {
  return ['The', 'robot', verb, 'the'];
}

export function topPrediction(trace: ModelTrace) {
  return trace.prediction.reduce((best, p) => (p.probability > best.probability ? p : best));
}


export { causalMask as causalMaskFor };
