import type { LevelMeta } from '../types';
import type { ReactNode } from 'react';
import { DeepDiveDrawer } from './DeepDiveDrawer';

interface LevelChromeProps {
  level: LevelMeta;
  children: ReactNode;
  deepDive?: ReactNode;
  onBack: () => void;
}

export function LevelChrome({ level, children, deepDive, onBack }: LevelChromeProps) {
  return (
    <main className="mx-auto flex min-h-screen w-[1120px] flex-col gap-5 px-8 py-7">
      <button className="btn-secondary w-fit" onClick={onBack}>← 返回关卡地图</button>
      <section className="panel p-6">
        <div className="text-sm font-semibold text-cyanline">Level {level.id}</div>
        <h1 className="mt-2 text-3xl font-bold text-white">{level.title}</h1>
        <p className="mt-2 text-slate-300">{level.subtitle}</p>
        <div className="mt-4 grid gap-2">
          {level.intro.map((line) => (
            <p key={line} className="rounded-md bg-white/5 px-3 py-2 text-sm text-slate-200">{line}</p>
          ))}
        </div>
      </section>
      {children}
      {deepDive && <DeepDiveDrawer title="深入理解 / Engineering Notes">{deepDive}</DeepDiveDrawer>}
    </main>
  );
}
