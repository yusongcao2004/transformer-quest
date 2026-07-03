import type { LevelMeta } from '../types';
import type { ReactNode } from 'react';
import { DeepDiveDrawer } from './DeepDiveDrawer';
import { useI18n } from '../lib/i18n';

interface LevelChromeProps {
  level: LevelMeta;
  children: ReactNode;
  deepDive?: ReactNode;
  onBack: () => void;
}

export function LevelChrome({ level, children, deepDive, onBack }: LevelChromeProps) {
  const { lang, setLang, t, tl } = useI18n();
  const heading =
    lang === 'zh' && level.title.zh !== level.title.en
      ? `${level.title.en} / ${level.title.zh}`
      : level.title.en;
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-[1120px] flex-col gap-5 px-8 py-7">
      <div className="flex items-center justify-between">
        <button className="btn-secondary w-fit" onClick={onBack}>{t('← Back to level map', '← 返回关卡地图')}</button>
        <button className="btn-secondary focus-ring" onClick={() => setLang(lang === 'en' ? 'zh' : 'en')}>
          {lang === 'en' ? '中文' : 'EN'}
        </button>
      </div>
      <section className="panel p-6">
        <div className="text-sm font-semibold text-cyanline">Level {level.id}</div>
        <h1 className="mt-2 text-3xl font-bold text-white">{heading}</h1>
        <p className="mt-2 text-slate-300">{tl(level.subtitle)}</p>
        <div className="mt-4 grid gap-2">
          {level.intro.map((line) => (
            <p key={line.en} className="rounded-md bg-white/5 px-3 py-2 text-sm text-slate-200">{tl(line)}</p>
          ))}
        </div>
      </section>
      {children}
      {deepDive && <DeepDiveDrawer title={t('Engineering notes', '深入理解 / Engineering Notes')}>{deepDive}</DeepDiveDrawer>}
    </main>
  );
}
