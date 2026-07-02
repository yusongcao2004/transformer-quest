import type { LevelId, ModuleKey } from '../types';
import { levels } from '../data/levels';

export function starsForAttempts(attempts: number) {
  if (attempts <= 1) return 3;
  if (attempts <= 3) return 2;
  return 1;
}

export function moduleForLevel(levelId: LevelId): ModuleKey {
  const level = levels.find((item) => item.id === levelId);
  if (!level) throw new Error(`Unknown level ${levelId}`);
  return level.module;
}

export function isLevelComplete(levelId: LevelId, completed: LevelId[]) {
  return completed.includes(levelId);
}
