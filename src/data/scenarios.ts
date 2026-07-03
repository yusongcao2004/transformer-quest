import type { Localized } from '../types';

export const tokenAssembly: {
  sentence: string;
  correct: string[];
  decoys: string[];
  subwordHint: Localized;
} = {
  sentence: 'AI agent uses tools.',
  correct: ['AI', 'agent', 'uses', 'tools', '.'],
  decoys: ['AI agent', 'use', 'tool', 'tools.'],
  subwordHint: {
    en: 'For example, unbelievable may be split into un + believable — a token is not necessarily a whole word.',
    zh: '例如 unbelievable 可能被拆成 un + believable，token 不一定等于完整单词。'
  }
};

export const embeddingTokens = [
  { id: 'cat', text: 'cat', vector: [0.82, 0.18, 0.72] },
  { id: 'dog', text: 'dog', vector: [0.76, 0.22, 0.69] },
  { id: 'banana', text: 'banana', vector: [0.12, 0.88, 0.21] },
  { id: 'apple', text: 'apple', vector: [0.18, 0.82, 0.25] }
];

export const positionExamples = {
  a: ['dog', 'bites', 'man'],
  b: ['man', 'bites', 'dog']
};

export const qkvScenario: {
  tokens: string[];
  queryToken: string;
  answer: string;
  options: string[];
  explanation: Localized;
} = {
  tokens: ['The', 'robot', 'picked', 'up', 'the', 'battery', 'because', 'it', 'needed', 'power', '.'],
  queryToken: 'it',
  answer: 'battery',
  options: ['robot', 'battery'],
  explanation: {
    en: 'In this sentence "it" more naturally points to the battery, because "needed power" describes what the battery lacks.',
    zh: '在这个句子里 it 更自然地指向 battery，因为后面 needed power 描述的是电池需要电力。'
  }
};

export const attentionScenario = {
  tokens: ['robot', 'uses', 'tools', 'carefully'],
  queries: [
    [0.8, 0.2],
    [0.2, 0.9],
    [0.75, 0.25],
    [0.1, 0.7]
  ],
  keys: [
    [0.7, 0.3],
    [0.2, 0.8],
    [0.85, 0.2],
    [0.1, 0.65]
  ],
  values: [
    [0.7, 0.1],
    [0.2, 0.8],
    [0.9, 0.2],
    [0.1, 0.7]
  ]
};

export const nextTokenScenario = {
  contextTokens: ['The', 'robot', 'opens', 'the'],
  candidates: ['door', 'banana', 'quickly'],
  hiddenBase: [0.35, 0.1, 0.25],
  valueDoorBoost: [0.35, 0.15, 0.25],
  outputProjection: [
    [1.45, 0.15, 0.7],
    [-0.25, 1.35, 0.15],
    [0.15, -0.05, 1.1]
  ]
};
