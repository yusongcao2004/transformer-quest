import { useState } from 'react';
import type { ReactNode } from 'react';
import type { LevelMeta } from '../types';
import { levels } from '../data/levels';
import { useI18n } from '../lib/i18n';
import { hrefFor } from '../lib/router';
import { useProgressStore } from '../store/progressStore';
import { LanguageToggle } from './LanguageToggle';

interface LessonLayoutProps {
  level: LevelMeta;
  children: ReactNode;
  /** Longer explanation behind a disclosure. */
  notes?: ReactNode;
}

function Check({ className = '' }: { className?: string }) {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" className={className} aria-hidden>
      <path d="M3.5 8.5 6.5 11.5 12.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function LessonLayout({ level, children, notes }: LessonLayoutProps) {
  const { t, tl } = useI18n();
  const completed = useProgressStore((s) => s.completedLevels);
  const done = completed.includes(level.id);
  const prev = levels[level.id - 1];
  const next = levels[level.id + 1];
  const [notesOpen, setNotesOpen] = useState(false);

  return (
    <div className="min-h-screen">
      <a href="#lesson-main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-10 focus:rounded-md focus:bg-surface focus:px-3 focus:py-2 focus:text-sm">
        {t('Skip to lesson', '跳到正文')}
      </a>
      <header className="mx-auto flex w-full max-w-[1180px] items-center justify-between px-4 py-4 sm:px-8">
        <a href={hrefFor({ page: 'home' })} className="focus-ring rounded-md font-serif text-lg tracking-[-0.01em] text-fg">
          Transformer Quest
        </a>
        <LanguageToggle />
      </header>

      <div className="mx-auto grid w-full max-w-[1180px] gap-10 px-4 pb-20 sm:px-8 lg:grid-cols-[200px_minmax(0,1fr)]">
        <nav aria-label={t('Lessons', '课程')} className="hidden lg:block">
          <ol className="sticky top-6 mt-10 space-y-0.5 text-sm">
            {levels.map((item) => {
              const current = item.id === level.id;
              const isDone = completed.includes(item.id);
              return (
                <li key={item.id}>
                  <a
                    href={hrefFor({ page: 'lesson', id: item.id })}
                    aria-current={current ? 'page' : undefined}
                    className={`focus-ring flex items-baseline gap-3 rounded-md px-2 py-1.5 transition-colors ${
                      current ? 'bg-line/[0.06] text-fg' : 'text-muted hover:text-fg'
                    }`}
                  >
                    <span className="font-mono text-xs tabular-nums text-faint">{item.id}</span>
                    <span className="flex-1">{tl(item.title)}</span>
                    {isDone && <Check className="translate-y-0.5 text-good" />}
                  </a>
                </li>
              );
            })}
          </ol>
        </nav>

        <main id="lesson-main" className="min-w-0 pt-4 sm:pt-10">
          <div className="max-w-[66ch]">
            <div className="eyebrow">
              {t(`Lesson ${level.id}`, `第 ${level.id} 课`)}
              {done && (
                <span className="ml-3 inline-flex items-center gap-1 normal-case tracking-normal text-good">
                  <Check /> {t('done', '已完成')}
                </span>
              )}
            </div>
            <h1 className="mt-3 font-serif text-[2.1rem] font-normal leading-[1.1] tracking-[-0.015em] text-fg sm:text-[2.6rem]">{tl(level.title)}</h1>
            <p className="mt-3 text-lg leading-8 text-muted">{tl(level.subtitle)}</p>
            <div className="mt-5 space-y-3 text-[15px] leading-7 text-fg/85">
              {level.intro.map((line) => (
                <p key={line.en}>{tl(line)}</p>
              ))}
            </div>
          </div>

          <div className="mt-8 flex flex-col gap-5">{children}</div>

          {notes && (
            <div className="mt-8 border-t border-line/10 pt-2">
              <button
                className="focus-ring flex w-full items-center justify-between rounded-md py-2 text-left text-sm font-medium text-fg"
                aria-expanded={notesOpen}
                aria-controls="lesson-notes"
                onClick={() => setNotesOpen(!notesOpen)}
              >
                {t('How this is simplified', '这里做了哪些简化')}
                <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden className={`text-faint transition-transform duration-200 ease-out ${notesOpen ? 'rotate-180' : ''}`}>
                  <path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              {notesOpen && (
                <div id="lesson-notes" className="max-w-[66ch] space-y-3 pb-2 text-sm leading-7 text-muted">
                  {notes}
                </div>
              )}
            </div>
          )}

          <nav aria-label={t('Lesson navigation', '课程导航')} className="mt-10 grid grid-cols-2 gap-3 border-t border-line/10 pt-6">
            <div>
              {prev && (
                <a href={hrefFor({ page: 'lesson', id: prev.id })} className="focus-ring group block rounded-lg px-1 py-1">
                  <span className="text-xs text-faint">← {t('Previous', '上一课')}</span>
                  <span className="mt-0.5 block text-sm text-muted transition-colors group-hover:text-fg">{tl(prev.title)}</span>
                </a>
              )}
            </div>
            <div className="text-right">
              {next ? (
                <a
                  href={hrefFor({ page: 'lesson', id: next.id })}
                  className={`focus-ring group inline-block rounded-lg px-3 py-2 text-right transition-colors ${done ? 'bg-accent text-[rgb(var(--on-accent))] hover:bg-[rgb(var(--accent-strong))]' : ''}`}
                >
                  <span className={`text-xs ${done ? 'opacity-80' : 'text-faint'}`}>{t('Next', '下一课')} →</span>
                  <span className={`mt-0.5 block text-sm ${done ? '' : 'text-muted group-hover:text-fg'}`}>{tl(next.title)}</span>
                </a>
              ) : (
                <a href={hrefFor({ page: 'home' })} className="focus-ring inline-block rounded-lg px-1 py-1 text-sm text-muted hover:text-fg">
                  {t('Back to all lessons', '回到课程列表')}
                </a>
              )}
            </div>
          </nav>
        </main>
      </div>
    </div>
  );
}
