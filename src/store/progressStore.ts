import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { LevelId } from '../types';

interface ProgressState {
  completedLevels: LevelId[];
  completeLevel: (levelId: LevelId) => void;
  resetProgress: () => void;
}

export const useProgressStore = create<ProgressState>()(
  persist(
    (set, get) => ({
      completedLevels: [],
      completeLevel: (levelId) => {
        const done = get().completedLevels;
        if (!done.includes(levelId)) set({ completedLevels: [...done, levelId].sort((a, b) => a - b) as LevelId[] });
      },
      resetProgress: () => set({ completedLevels: [] })
    }),
    {
      name: 'transformer-quest-progress-v2',
      version: 1,
      // v0 also stored stars, XP and unlocked modules; only completion carries over.
      migrate: (persisted) => {
        const old = persisted as { completedLevels?: unknown } | undefined;
        const list = Array.isArray(old?.completedLevels) ? old.completedLevels : [];
        return { completedLevels: list.filter((id): id is LevelId => Number.isInteger(id) && id >= 0 && id <= 7) };
      }
    }
  )
);
