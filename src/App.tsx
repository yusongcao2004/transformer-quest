import { useEffect } from 'react';
import { levels } from './data/levels';
import { useProgressStore } from './store/progressStore';
import { HeroAttention } from './components/HeroAttention';
import { LanguageToggle } from './components/LanguageToggle';
import { syncDocumentLang, useI18n } from './lib/i18n';
import { hrefFor, useRoute } from './lib/router';
import { Lesson0Tokens } from './lessons/Lesson0Tokens';
import { Lesson1Embeddings } from './lessons/Lesson1Embeddings';
import { Lesson2Position } from './lessons/Lesson2Position';
import { Lesson3QKV } from './lessons/Lesson3QKV';
import { Lesson4Attention } from './lessons/Lesson4Attention';
import { Lesson5Block } from './lessons/Lesson5Block';
import { Lesson6Mask } from './lessons/Lesson6Mask';
import { Lesson7NextToken } from './lessons/Lesson7NextToken';

const LESSONS = [Lesson0Tokens, Lesson1Embeddings, Lesson2Position, Lesson3QKV, Lesson4Attention, Lesson5Block, Lesson6Mask, Lesson7NextToken];

function StatusMark({ done }: { done: boolean }) {
  if (done)
    return (
      <svg width="16" height="16" viewBox="0 0 16 16" className="text-good" aria-label="done">
        <path d="M3.5 8.5 6.5 11.5 12.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" className="text-faint transition-transform duration-200 ease-out group-hover:translate-x-0.5 group-hover:text-fg" aria-hidden>
      <path d="M5.5 3 9.5 7l-4 4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function HomePage() {
  const { completedLevels, resetProgress } = useProgressStore();
  const { t, tl } = useI18n();
  const doneCount = levels.filter((level) => completedLevels.includes(level.id)).length;
  const nextLevel = levels.find((level) => !completedLevels.includes(level.id)) ?? levels[0];
  const reset = () => {
    if (window.confirm(t('Clear all chapter progress on this device?', '清除本设备上的全部学习进度？'))) resetProgress();
  };

  return (
    <div className="min-h-screen">
      <header className="mx-auto flex w-full max-w-[1080px] items-center justify-between px-4 py-4 sm:px-8">
        <span className="font-serif text-lg tracking-[-0.01em] text-fg">Transformer Quest</span>
        <div className="flex items-center gap-4">
          <a
            className="focus-ring hidden rounded-md text-sm text-muted transition-colors hover:text-fg sm:inline"
            href="https://github.com/yusongcao2004/transformer-quest"
          >
            {t('Source', '源代码')}
          </a>
          <LanguageToggle />
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1080px] px-4 sm:px-8">
        <section className="grid items-center gap-10 pb-16 pt-10 sm:pt-16 lg:grid-cols-[1fr_1.05fr] lg:gap-14 lg:pb-24">
          <div>
            <div className="eyebrow">{t('An interactive course · 8 short lessons', '互动课程 · 8 节短课')}</div>
            <h1 className="mt-4 font-serif text-[2.6rem] font-normal leading-[1.05] tracking-[-0.02em] text-fg sm:text-[3.4rem]">
              {t('See how a Transformer reads a sentence.', '看懂 Transformer 怎样读一句话。')}
            </h1>
            <p className="mt-5 max-w-[46ch] text-[17px] leading-8 text-muted">
              {t(
                'Take a small decoder-only Transformer apart one step at a time: tokens, embeddings, attention, the causal mask, the next-word guess. Every number is computed live in your browser, and every lesson lets you change them.',
                '把一个小型 decoder-only Transformer 一步一步拆开：token、词向量、注意力、因果遮罩，直到猜出下一个词。每个数字都在你的浏览器里实时算出来，每一课都能亲手改。'
              )}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a className="btn focus-ring" href={hrefFor({ page: 'lesson', id: nextLevel.id })}>
                {doneCount === 0
                  ? t('Start with lesson 0', '从第 0 课开始')
                  : doneCount === levels.length
                    ? t('Review from lesson 0', '从第 0 课复习')
                    : t(`Continue with lesson ${nextLevel.id}`, `继续第 ${nextLevel.id} 课`)}
              </a>
              {doneCount === 0 && (
                <a className="focus-ring rounded-md px-2 py-1 text-sm text-muted transition-colors hover:text-fg" href={hrefFor({ page: 'lesson', id: 4 })}>
                  {t('Jump to self-attention', '直接看自注意力')}
                </a>
              )}
              {doneCount > 0 && (
                <button className="focus-ring rounded-md px-2 py-1 text-sm text-faint transition-colors hover:text-muted" onClick={reset}>
                  {t('Reset progress', '重置进度')}
                </button>
              )}
            </div>
          </div>
          <HeroAttention />
        </section>

        <section className="border-t border-line/10 pb-16 pt-8" aria-labelledby="chapters-heading">
          <div className="flex items-baseline justify-between gap-4">
            <h2 id="chapters-heading" className="font-serif text-2xl text-fg">
              {t('Lessons', '课程')}
            </h2>
            <span className="font-mono text-xs tabular-nums text-faint">
              {t(`${doneCount} of ${levels.length} done`, `已完成 ${doneCount} / ${levels.length}`)}
            </span>
          </div>
          <div className="mt-3 h-px w-full bg-line/10">
            <div className="h-px bg-fg transition-[width] duration-500 ease-out" style={{ width: `${(doneCount / levels.length) * 100}%` }} />
          </div>

          <ol className="mt-2">
            {levels.map((level) => {
              const complete = completedLevels.includes(level.id);
              return (
                <li key={level.id} className="border-b border-line/[0.07]">
                  <a
                    href={hrefFor({ page: 'lesson', id: level.id })}
                    className="focus-ring group grid w-full grid-cols-[2.5rem_1fr_auto] items-baseline gap-x-3 rounded-md px-2 py-4 text-left transition-colors duration-150 ease-out hover:bg-line/[0.03] sm:grid-cols-[3.5rem_1fr_auto]"
                  >
                    <span className="font-mono text-sm tabular-nums text-faint">{String(level.id).padStart(2, '0')}</span>
                    <span>
                      <span className="block text-[15px] font-medium text-fg">{tl(level.title)}</span>
                      <span className="mt-0.5 block text-sm leading-6 text-muted">{tl(level.subtitle)}</span>
                    </span>
                    <span className="self-center">
                      <StatusMark done={complete} />
                    </span>
                  </a>
                </li>
              );
            })}
          </ol>
        </section>
      </main>

      <footer className="mx-auto w-full max-w-[1080px] px-4 pb-12 sm:px-8">
        <p className="max-w-[68ch] border-t border-line/10 pt-6 text-[13px] leading-6 text-faint">
          {t(
            'The model in this course has five dimensions, one block, one attention head and a vocabulary of nine words. Its weights are set by hand, so the arithmetic is real but nothing has been trained. The structure follows Vaswani et al., “Attention Is All You Need” (2017), reduced to a single decoder block.',
            '本课程里的模型只有 5 维、1 个块、1 个注意力头，词表只有 9 个词。权重是手工设定的：计算过程是真实的，但模型没有经过训练。结构参照 Vaswani 等人 2017 年的论文《Attention Is All You Need》，简化为单个 decoder 块。'
          )}
        </p>
      </footer>
    </div>
  );
}

export default function App() {
  const route = useRoute();
  const { lang, tl } = useI18n();
  useEffect(() => syncDocumentLang(lang), [lang]);
  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = route.page === 'lesson' ? `${tl(levels[route.id].title)} · Transformer Quest` : 'Transformer Quest';
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route, lang]);
  if (route.page === 'lesson') {
    const Lesson = LESSONS[route.id];
    return <Lesson key={route.id} />;
  }
  return <HomePage />;
}
