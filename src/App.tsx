import { useMemo, useState } from 'react';
import { levels, moduleLabels } from './data/levels';
import { useProgressStore } from './store/progressStore';
import type { LevelId } from './types';
import { ModuleCard } from './components/ModuleCard';
import { useI18n } from './lib/i18n';
import { Level0TokenAssembly } from './levels/Level0TokenAssembly';
import { Level1EmbeddingForge } from './levels/Level1EmbeddingForge';
import { Level2PositionSignal } from './levels/Level2PositionSignal';
import { Level3QKVMatching } from './levels/Level3QKVMatching';
import { Level4SelfAttentionLab } from './levels/Level4SelfAttentionLab';
import { Level5BlockWorkshop } from './levels/Level5BlockWorkshop';
import { Level6CausalMask } from './levels/Level6CausalMask';
import { Level7NextToken } from './levels/Level7NextToken';

function HomePage({ onStart, onOpenLevel }: { onStart: () => void; onOpenLevel: (id: LevelId) => void }) {
  const { completedLevels, starsByLevel, xp, unlockedModules, resetProgress } = useProgressStore();
  const { lang, setLang, t, tl } = useI18n();
  const progress = Math.round((completedLevels.length / levels.length) * 100);
  const nextLevel = levels.find((level) => !completedLevels.includes(level.id)) ?? levels[0];
  const weakest = useMemo(() => {
    const low = levels.find((level) => (starsByLevel[level.id] ?? 3) < 3);
    return low ? tl(low.title) : t('None yet — keep pushing the core path', '暂无，继续推进核心路径');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [starsByLevel, lang]);

  return (
    <main className="mx-auto grid min-h-screen w-full max-w-[1120px] gap-6 px-8 py-8">
      <section className="panel grid gap-8 p-8 lg:grid-cols-[1.2fr_0.8fr]">
        <div>
          <div className="flex items-center justify-between">
            <div className="text-sm font-semibold uppercase tracking-[0.24em] text-cyanline">Transformer Quest</div>
            <button className="btn-secondary focus-ring" onClick={() => setLang(lang === 'en' ? 'zh' : 'en')}>
              {lang === 'en' ? '中文' : 'EN'}
            </button>
          </div>
          <h1 className="mt-4 text-5xl font-black leading-tight text-white">
            {t("Build an AI agent's brain, hands-on", '亲手搭建 AI Agent 的大脑')}
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-200">
            {t(
              'Levels, wiring, matrices and a traceable computation chain — understand the core mechanics of a decoder-only Transformer, from tokens to next-token prediction.',
              '通过关卡、连线、矩阵和可追踪计算链条，从 Token 到 Next Token Prediction 理解 decoder-only Transformer 的核心机制。'
            )}
          </p>
          <div className="mt-7 flex gap-3">
            <button className="btn focus-ring" onClick={onStart}>{t('Start learning', '开始学习')}</button>
            <button className="btn-secondary focus-ring" onClick={resetProgress}>{t('Reset progress', '重置进度')}</button>
          </div>
        </div>
        <div className="rounded-lg border border-white/10 bg-ink/70 p-5">
          <div className="text-sm text-slate-300">{t('Progress', '学习进度')}</div>
          <div className="mt-3 text-4xl font-black text-white">{progress}%</div>
          <div className="mt-3 h-3 overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full bg-cyanline" style={{ width: `${progress}%` }} />
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-md bg-white/5 p-3"><div className="text-slate-400">XP</div><div className="text-2xl font-bold text-white">{xp}</div></div>
            <div className="rounded-md bg-white/5 p-3"><div className="text-slate-400">{t('Review next', '最需复习')}</div><div className="text-white">{weakest}</div></div>
          </div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="panel p-5">
          <h2 className="text-xl font-bold text-white">{t('Level map', '关卡地图')}</h2>
          <div className="mt-4 grid gap-3">
            {levels.map((level) => {
              const complete = completedLevels.includes(level.id);
              const locked = level.id !== 0 && !completedLevels.includes(levels[levels.findIndex((l) => l.id === level.id) - 1]?.id);
              return (
                <button
                  key={level.id}
                  className={`rounded-md border p-3 text-left transition ${complete ? 'border-emerald-300 bg-emerald-400/10' : locked ? 'border-white/10 bg-white/5 opacity-55' : 'border-cyanline/50 bg-tum/20 hover:bg-tum/30'}`}
                  disabled={locked}
                  onClick={() => onOpenLevel(level.id)}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-white">Level {level.id}: {tl(level.title)}</span>
                    <span className="text-sm text-cyanline">{'★'.repeat(starsByLevel[level.id] ?? 0)}</span>
                  </div>
                  <p className="mt-1 text-sm text-slate-300">{tl(level.subtitle)}</p>
                </button>
              );
            })}
          </div>
        </div>
        <div className="panel p-5">
          <h2 className="text-xl font-bold text-white">{t('AI Agent Brain modules', 'AI Agent Brain 模块')}</h2>
          <div className="mt-4 grid grid-cols-3 gap-3">
            {Object.entries(moduleLabels).map(([key, label]) => (
              <ModuleCard
                key={key}
                title={tl(label)}
                subtitle={label[lang === 'en' ? 'zh' : 'en']}
                unlocked={unlockedModules.includes(key as never)}
              />
            ))}
          </div>
          <div className="mt-5 rounded-md border border-dashed border-cyanline/40 p-4 text-sm text-slate-300">
            {t(
              'Sandbox, Boss Battle and Agent Connection unlock in Phase 2/3. Phase 1 covers the core forward pass.',
              '自由实验室 Sandbox、Boss Battle 和 Agent Connection 会在 Phase 2/3 解锁。Phase 1 先完成核心 forward pass。'
            )}
          </div>
          <button className="btn mt-5" onClick={() => onOpenLevel(nextLevel.id)}>{t(`Continue: Level ${nextLevel.id}`, `继续：Level ${nextLevel.id}`)}</button>
        </div>
      </section>
    </main>
  );
}

export default function App() {
  const [activeLevel, setActiveLevel] = useState<LevelId | null>(null);
  const openNext = () => setActiveLevel((levels.find((level) => !useProgressStore.getState().completedLevels.includes(level.id)) ?? levels[0]).id);
  if (activeLevel === 0) return <Level0TokenAssembly onBack={() => setActiveLevel(null)} />;
  if (activeLevel === 1) return <Level1EmbeddingForge onBack={() => setActiveLevel(null)} />;
  if (activeLevel === 2) return <Level2PositionSignal onBack={() => setActiveLevel(null)} />;
  if (activeLevel === 3) return <Level3QKVMatching onBack={() => setActiveLevel(null)} />;
  if (activeLevel === 4) return <Level4SelfAttentionLab onBack={() => setActiveLevel(null)} />;
  if (activeLevel === 5) return <Level5BlockWorkshop onBack={() => setActiveLevel(null)} />;
  if (activeLevel === 6) return <Level6CausalMask onBack={() => setActiveLevel(null)} />;
  if (activeLevel === 7) return <Level7NextToken onBack={() => setActiveLevel(null)} />;
  return <HomePage onStart={openNext} onOpenLevel={setActiveLevel} />;
}
