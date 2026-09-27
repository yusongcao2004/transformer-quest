export interface Localized {
  en: string;
  zh: string;
}

export type LevelId = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;

export interface LevelMeta {
  id: LevelId;
  route: string;
  title: Localized;
  subtitle: Localized;
  intro: Localized[];
}

export interface CandidateProbability {
  token: string;
  logit: number;
  probability: number;
}
