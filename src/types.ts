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

export type LevelId = 0 | 1 | 2 | 3 | 4 | 6 | 7 | 8;

export interface LevelMeta {
  id: LevelId;
  route: string;
  title: string;
  subtitle: string;
  module: ModuleKey;
  xp: number;
  intro: string[];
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
