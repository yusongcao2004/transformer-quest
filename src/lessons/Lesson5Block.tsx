import { useMemo, useState } from 'react';
import { levels } from '../data/levels';
import { useProgressStore } from '../store/progressStore';
import { LessonLayout } from '../components/LessonLayout';
import { Panel } from '../components/Panel';
import { Feedback } from '../components/Feedback';
import { VectorBars } from '../components/VectorBars';
import { contextFor, runModel } from '../lib/model';
import type { ModelTrace } from '../lib/model';
import { useI18n } from '../lib/i18n';
import type { Localized } from '../types';

type Step = 'attention' | 'add' | 'norm' | 'ffn';

const LABELS: Record<Step, Localized> = {
  attention: { en: 'Self-attention', zh: '自注意力' },
  add: { en: 'Add the input back', zh: '把输入加回来' },
  norm: { en: 'Layer norm', zh: '层归一化' },
  ffn: { en: 'Feed-forward network', zh: '前馈网络' }
};
const ORDER: Step[] = ['attention', 'add', 'norm', 'ffn', 'add', 'norm'];
const POOL: Step[] = ['norm', 'ffn', 'add', 'attention', 'norm', 'add'];
const LAST = 3;

const RESULT: { of: (t: ModelTrace) => number[]; name: Localized }[] = [
  { of: (t) => t.attentionOut[LAST], name: { en: 'attention output', zh: '注意力输出' } },
  { of: (t) => t.residual1[LAST], name: { en: 'input + attention', zh: '输入 + 注意力' } },
  { of: (t) => t.norm1[LAST], name: { en: 'normalized', zh: '归一化后' } },
  { of: (t) => t.ffnOut[LAST], name: { en: 'feed-forward output', zh: '前馈输出' } },
  { of: (t) => t.residual2[LAST], name: { en: 'previous + feed-forward', zh: '上一步 + 前馈' } },
  { of: (t) => t.hidden[LAST], name: { en: 'block output', zh: '块的输出' } }
];

const WHY: Record<number, Localized> = {
  0: { en: 'A block starts by letting tokens look at each other. Everything else works on one token at a time.', zh: '一个块先让 token 互相看一看。其余步骤都是一次只处理一个 token。' },
  1: { en: 'The attention output is added to the original input instead of replacing it, so nothing the token already knew is lost.', zh: '注意力的输出是加到原来的输入上，而不是替换它，所以 token 原本的信息不会丢。' },
  2: { en: 'Adding vectors makes the numbers drift in size. Layer norm rescales each vector to mean 0 and spread 1.', zh: '向量相加会让数值大小漂移。层归一化把每个向量重新缩放到均值 0、方差 1。' },
  3: { en: 'The feed-forward network works on each position separately. Here it removes weak signals and keeps the strong ones.', zh: '前馈网络对每个位置单独处理。这里它会去掉弱信号，保留强信号。' },
  4: { en: 'Same idea as before: keep the old vector and add what the feed-forward layer found.', zh: '和之前一样：保留原来的向量，再加上前馈层算出的东西。' },
  5: { en: 'A final layer norm, and the block is done. A real model stacks dozens of these blocks.', zh: '最后再归一化一次，这个块就完成了。真实模型会叠几十个这样的块。' }
};

export function Lesson5Block() {
  const { t, tl } = useI18n();
  const completeLevel = useProgressStore((s) => s.completeLevel);
  const trace = useMemo(() => runModel(contextFor('opens')), []);
  const [used, setUsed] = useState<number[]>([]);
  const [miss, setMiss] = useState<Step | null>(null);
  const placed = used.map((i) => POOL[i]);
  const solved = placed.length === ORDER.length;

  const pick = (i: number) => {
    const step = POOL[i];
    if (step !== ORDER[placed.length]) {
      setMiss(step);
      return;
    }
    setMiss(null);
    const next = [...used, i];
    setUsed(next);
    if (next.length === ORDER.length) completeLevel(5);
  };

  const expected = ORDER[placed.length];
  const hint: Record<Step, Localized> = {
    attention: { en: 'Tokens have not exchanged any information yet, so nothing else has anything to work on.', zh: 'token 之间还没交换任何信息，其他步骤没有东西可处理。' },
    add: { en: 'There is a fresh output that has not been combined with the input yet.', zh: '刚算出的输出还没和输入合在一起。' },
    norm: { en: 'The vector was just changed by an addition; its scale needs fixing before going further.', zh: '向量刚被加过，继续之前需要先把尺度调好。' },
    ffn: { en: 'Attention is done and the vector is normalized; now each token gets processed on its own.', zh: '注意力做完了，向量也归一化了；现在该逐个 token 单独加工了。' }
  };

  return (
    <LessonLayout
      level={levels[5]}
      notes={
        <>
          <p>{t('This is the “post-norm” order from the original paper: add, then normalize. Most current models normalize before attention and before the feed-forward layer instead (“pre-norm”), which trains more stably. The ingredients are the same.', '这是原论文里的 “post-norm” 顺序：先相加，再归一化。现在大多数模型改成在注意力和前馈层之前做归一化（“pre-norm”），训练更稳定。用到的零件是一样的。')}</p>
          <p>{t('The feed-forward layer here keeps the width at 5. In real models it usually expands to about four times the width and then projects back.', '这里的前馈层宽度保持为 5。真实模型里它通常先扩到约 4 倍宽，再投影回来。')}</p>
        </>
      }
    >
      <Panel title={t('Put the block together', '把这个块拼起来')} aside={t(`${placed.length} / ${ORDER.length} steps`, `${placed.length} / ${ORDER.length} 步`)}>
        <p className="text-sm leading-6 text-muted">
          {t('Pick the steps in the order the data flows through them. Each correct step shows what the model computes for the last word, “the”.', '按数据流经的顺序选出这些步骤。每选对一步，就显示模型在这一步对最后一个词 “the” 算出的结果。')}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {POOL.map((step, i) => (
            <button key={i} className="btn-secondary focus-ring" disabled={used.includes(i) || solved} onClick={() => pick(i)}>
              {tl(LABELS[step])}
            </button>
          ))}
        </div>
        <div className="mt-4">
          <Feedback tone={solved ? 'good' : miss ? 'bad' : 'neutral'}>
            {solved
              ? t('That is one full block: attention, add & norm, feed-forward, add & norm.', '这就是一个完整的块：注意力、相加并归一化、前馈、相加并归一化。')
              : miss
                ? t(`Not “${tl(LABELS[miss])}” yet. ${hint[expected].en}`, `现在还不是“${tl(LABELS[miss])}”。${hint[expected].zh}`)
                : placed.length === 0
                  ? t('Where does a block begin?', '一个块从哪一步开始？')
                  : tl(WHY[placed.length - 1])}
          </Feedback>
        </div>
      </Panel>

      <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {ORDER.map((step, i) => {
          const filled = i < placed.length;
          return (
            <li key={i} className={`rounded-xl border p-4 transition-colors duration-200 ${filled ? 'border-line/15 bg-surface' : 'border-dashed border-line/15'}`}>
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-mono text-xs text-faint">{i + 1}</span>
                <span className={`text-sm ${filled ? 'text-fg' : 'text-faint'}`}>{filled ? tl(LABELS[step]) : '—'}</span>
              </div>
              {filled && (
                <div className="mt-3">
                  <VectorBars label={tl(RESULT[i].name)} values={RESULT[i].of(trace)} tone={step === 'attention' ? 'v' : 'accent'} max={2} compact />
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </LessonLayout>
  );
}
