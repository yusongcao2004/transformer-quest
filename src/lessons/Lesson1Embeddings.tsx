import { useState } from 'react';
import { levels } from '../data/levels';
import { useProgressStore } from '../store/progressStore';
import { LessonLayout } from '../components/LessonLayout';
import { Panel } from '../components/Panel';
import { Feedback } from '../components/Feedback';
import { TokenChip } from '../components/TokenChip';
import { VectorBars } from '../components/VectorBars';
import { DIMENSIONS, EMBEDDINGS } from '../lib/model';
import { cosine } from '../lib/transformerMath';
import { useI18n } from '../lib/i18n';

const WORDS = ['robot', 'opens', 'eats', 'walks', 'door', 'banana', 'dog'];
const THRESHOLD = 0.9;
const pairKey = (a: string, b: string) => [a, b].sort().join('+');
const ALL_PAIRS = WORDS.flatMap((a, i) => WORDS.slice(i + 1).filter((b) => cosine(EMBEDDINGS[a], EMBEDDINGS[b]) > THRESHOLD).map((b) => pairKey(a, b)));

export function Lesson1Embeddings() {
  const { t, tl } = useI18n();
  const completeLevel = useProgressStore((s) => s.completeLevel);
  const [selected, setSelected] = useState<string[]>(['robot', 'door']);
  const [found, setFound] = useState<string[]>([]);

  const toggle = (word: string) => {
    const next = selected.includes(word) ? selected.filter((w) => w !== word) : [...selected, word].slice(-2);
    setSelected(next);
    if (next.length === 2 && cosine(EMBEDDINGS[next[0]], EMBEDDINGS[next[1]]) > THRESHOLD) {
      const key = pairKey(next[0], next[1]);
      if (!found.includes(key)) setFound([...found, key]);
      completeLevel(1);
    }
  };

  const [a, b] = selected;
  const sim = a && b ? cosine(EMBEDDINGS[a], EMBEDDINGS[b]) : null;
  const close = sim !== null && sim > THRESHOLD;

  return (
    <LessonLayout
      level={levels[1]}
      notes={
        <>
          <p>{t('Here the five dimensions have names so you can read them. In a trained model, embeddings have hundreds or thousands of dimensions and no single one means anything you could name.', '这里的 5 个维度都起了名字，方便阅读。训练出来的模型里，词向量有几百到几千维，而且单独一个维度通常没有能说清楚的含义。')}</p>
          <p>{t('The table is set by hand for this course. A real embedding table is learned, and is one of the largest parts of the model.', '这张表是为本课程手工设定的。真实模型的词向量表是训练出来的，也是模型里最大的部分之一。')}</p>
        </>
      }
    >
      <Panel title={t('Find two words that point the same way', '找出两个方向一致的词')} aside={t(`pairs found ${found.length} / ${ALL_PAIRS.length}`, `已找到 ${found.length} / ${ALL_PAIRS.length} 对`)}>
        <p className="text-sm leading-6 text-muted">
          {t(
            `Pick two words. Cosine similarity compares only direction: 1 means the same direction, 0 means unrelated. Find a pair above ${THRESHOLD}.`,
            `选两个词。余弦相似度只比较方向：1 表示方向完全相同，0 表示毫不相关。找出一对大于 ${THRESHOLD} 的词。`
          )}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {WORDS.map((word) => (
            <TokenChip key={word} label={word} active={selected.includes(word)} onClick={() => toggle(word)} />
          ))}
        </div>

        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          {[a, b].map((word, i) =>
            word ? (
              <VectorBars key={word} label={`${word}`} values={EMBEDDINGS[word]} tone={i === 0 ? 'accent' : 'k'} max={1} />
            ) : (
              <div key={i} className="flex min-h-[120px] items-center justify-center rounded-lg border border-dashed border-line/15 text-sm text-faint">
                {t('Pick a word', '选一个词')}
              </div>
            )
          )}
        </div>

        <div className="mt-6 flex flex-wrap items-baseline gap-x-6 gap-y-2 border-t border-line/10 pt-4">
          <div className="font-mono text-sm text-muted">
            cos({a ?? '·'}, {b ?? '·'}) ={' '}
            <span className={`text-lg tabular-nums ${close ? 'text-good' : 'text-fg'}`}>{sim === null ? '—' : sim.toFixed(2)}</span>
          </div>
        </div>
        <div className="mt-3">
          <Feedback tone={close ? 'good' : 'neutral'}>
            {sim === null
              ? t('Pick two words to compare.', '选两个词来比较。')
              : close
                ? t(`${a} and ${b} both live on the “${tl(DIMENSIONS[EMBEDDINGS[a].findIndex((v) => v > 0.5)] ?? DIMENSIONS[0])}” dimension. The model will treat them as related.`, `${a} 和 ${b} 都落在“${tl(DIMENSIONS[EMBEDDINGS[a].findIndex((v) => v > 0.5)] ?? DIMENSIONS[0])}”这个维度上，模型会把它们当成相关的词。`)
                : t('These two point in different directions. Look for words that share a dimension.', '这两个词方向不同。找找在同一个维度上有值的词。')}
          </Feedback>
        </div>
      </Panel>

      <Panel title={t('The whole embedding table', '完整的词向量表')}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[420px] table-fixed border-separate border-spacing-[3px] font-mono text-xs">
            <thead>
              <tr>
                <th className="w-20 text-left font-normal text-faint">token</th>
                {DIMENSIONS.map((d) => (
                  <th key={d.en} className="px-1 text-center font-normal text-faint">{tl(d)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {Object.entries(EMBEDDINGS)
                .filter(([tok]) => tok !== 'The')
                .map(([tok, vec]) => (
                  <tr key={tok} className={selected.includes(tok) ? '' : 'opacity-60'}>
                    <th className="pr-2 text-left font-normal text-fg">{tok}</th>
                    {vec.map((v, i) => (
                      <td key={i} className="h-8 rounded-[4px] text-center tabular-nums text-fg" style={{ backgroundColor: `rgb(var(--accent) / ${(v * 0.35).toFixed(3)})` }}>
                        {v === 0 ? <span className="text-faint">0</span> : v.toFixed(1)}
                      </td>
                    ))}
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs leading-5 text-faint">{t('“The” and “the” share one row: this toy vocabulary ignores capital letters.', '“The” 和 “the” 共用一行：这个小词表不区分大小写。')}</p>
      </Panel>
    </LessonLayout>
  );
}
