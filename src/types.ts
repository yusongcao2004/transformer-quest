export interface Localized {
  en: string;
  zh: string;
}

export type ModuleKey =
  | 'tokens'
  | 'embedding'
  | 'position'
  | 'qkv'
  | 'attention'
  | 'residualNorm'
  | 'causalMask'
  | 'nextToken'
  | 'fullTransformer';

export type LevelId = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;

export interface LevelMeta {
  id: LevelId;
  route: string;
  title: Localized;
  subtitle: Localized;
  module: ModuleKey;
  xp: number;
  intro: Localized[];
}

export interface TokenData {
  id: string;
  text: string;
  vector?: number[];
}

export interface CandidateProbability {
  token: string;
  logit: number;
  probability: number;
}
