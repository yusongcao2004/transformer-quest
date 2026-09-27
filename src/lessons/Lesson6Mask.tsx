import { useMemo, useState } from 'react';
import { levels } from '../data/levels';
import { SENTENCE } from '../data/scenarios';
import { useProgressStore } from '../store/progressStore';
import { LessonLayout } from '../components/LessonLayout';
import { Panel } from '../components/Panel';
import { Feedback } from '../components/Feedback';
import { AttentionHeatmap } from '../components/AttentionHeatmap';
import { runModel } from '../lib/model';
import { useI18n } from '../lib/i18n';

const N = SENTENCE.length;
const empty = () => Array.from({ length: N }, () => Array.from({ length: N }, () => false));

export function Lesson6Mask() {
  const { t } = useI18n();
  const completeLevel = useProgressStore((s) => s.completeLevel);
  const [mask, setMask] = useState<boolean[][]>(empty);
  const trace = useMemo(() => runModel(SENTENCE, { mask }), [mask]);

  let leaks = 0;
  let overblocked = 0;
  mask.forEach((row, i) => row.forEach((blocked, j) => {
    if (j > i && !blocked) leaks++;
    if (j < i && blocked) overblocked++;
  }));
  const solved = leaks === 0 && overblocked === 0;
  const cheat = trace.weights[3][4];

  const toggle = (i: number, j: number) => {
    const next = mask.map((row) => [...row]);
    next[i][j] = !next[i][j];
    setMask(next);
    const stillLeaky = next.some((row, r) => row.some((b, c) => (c > r && !b) || (c < r && b)));
    if (!stillLeaky) completeLevel(6);
  };

  return (
    <LessonLayout
      level={levels[6]}
      notes={
        <>
          <p>{t('Blocking is done by setting the score to −∞ before softmax. e^−∞ = 0, so the weight is exactly zero and the remaining weights in the row still add up to 1.', '遮住的做法是在 softmax 之前把分数设成 −∞。e^−∞ = 0，所以这个权重正好是 0，这一行剩下的权重加起来仍然是 1。')}</p>
          <p>{t('The diagonal stays open: a position may always look at itself. The mask is the same for every sentence, so real code builds it once as a triangle.', '对角线保持打开：每个位置总能看它自己。遮罩对所有句子都一样，所以真实代码只需生成一次这个三角形。')}</p>
        </>
      }
    >
      <Panel title={t('Block every look into the future', '挡住所有看向未来的连接')} aside={t(`${leaks} leaks · ${overblocked} over-blocked`, `${leaks} 处泄露 · ${overblocked} 处多挡`)}>
        <p className="text-sm leading-6 text-muted">
          {t('This is the full training sentence. Each row is a position deciding where to look. Click a cell to block it. Cells outlined in red are looks into the future that are still open.', '这是一整句训练数据。每一行是一个位置在决定看哪里。点一个格子就能把它挡住。红框标出的，是仍然开着的、看向未来的连接。')}
        </p>
        <div className="mt-5">
          <AttentionHeatmap
            tokens={SENTENCE}
            weights={trace.weights}
            blocked={mask}
            onToggle={toggle}
            locked={(i, j) => i === j}
            flagged={(i, j) => j > i && !mask[i][j]}
          />
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <button className="btn-secondary focus-ring" onClick={() => setMask(empty())}>
            {t('Clear all blocks', '清除所有遮挡')}
          </button>
        </div>
        <div className="mt-5">
          <Feedback tone={solved ? 'good' : overblocked > 0 ? 'bad' : 'neutral'}>
            {solved
              ? t('Every position now sees only itself and what came before. This triangle is the causal mask.', '现在每个位置只能看到自己和前面的词。这个三角形就是因果遮罩。')
              : overblocked > 0
                ? t(`${overblocked} blocked cell${overblocked > 1 ? 's are' : ' is'} below the diagonal. Those are earlier words, which the model is allowed to use.`, `有 ${overblocked} 个被挡住的格子在对角线下方。那些是前面的词，模型是可以用的。`)
                : t(`Right now “the” (position 3) puts ${cheat.toFixed(2)} of its attention on “door” — the very word it is being trained to predict.`, `现在 “the”（位置 3）把 ${cheat.toFixed(2)} 的注意力放在了 “door” 上——而这正是它要学着去预测的词。`)}
          </Feedback>
        </div>
      </Panel>
    </LessonLayout>
  );
}
