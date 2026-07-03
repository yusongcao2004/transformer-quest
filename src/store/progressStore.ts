import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { LevelId, ModuleKey } from '../types';
import { levels } from '../data/levels';
import { moduleForLevel } from '../lib/scoring';

interface ProgressState {
  completedLevels: LevelId[];
  starsByLevel: Partial<Record<LevelId, number>>;
  xp: number;
  unlockedModules: ModuleKey[];
  completeLevel: (levelId: LevelId, stars: number) => void;
  resetProgress: () => void;
}

export const useProgressStore = create<ProgressState>()(
  persist(
    (set, get) => ({
      completedLevels: [],
      starsByLevel: {},
      xp: 0,
      unlockedModules: [],
      completeLevel: (levelId, stars) => {
        const level = levels.find((item) => item.id === levelId);
        if (!level) return;
        const state = get();
        const wasCompleted = state.completedLevels.includes(levelId);
        const bestStars = Math.max(state.starsByLevel[levelId] ?? 0, stars);
        const unlocked = new Set([...state.unlockedModules, moduleForLevel(levelId)]);
        if (levelId === 7) unlocked.add('fullTransformer');
        set({
          completedLevels: wasCompleted ? state.completedLevels : [...state.completedLevels, levelId],
          starsByLevel: { ...state.starsByLevel, [levelId]: bestStars },
          xp: wasCompleted ? state.xp : state.xp + level.xp,
          unlockedModules: Array.from(unlocked)
        });
      },
      resetProgress: () => set({ completedLevels: [], starsByLevel: {}, xp: 0, unlockedModules: [] })
    }),
    { name: 'transformer-quest-progress-v2' }
  )
);
