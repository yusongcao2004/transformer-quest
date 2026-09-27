import { useState } from 'react';
import { levels } from '../data/levels';
import { useProgressStore } from '../store/progressStore';
import { LessonLayout } from '../components/LessonLayout';
import { Panel } from '../components/Panel';
import { Feedback } from '../components/Feedback';
import { VectorBars } from '../components/VectorBars';
import { POSITION_SCALE, contextFor, embed, positionEncoding } from '../lib/model';
import { addVec, norm } from '../lib/transformerMath';
import { useI18n } from '../lib/i18n';

const CONTEXT = contextFor('opens');
const PICKS = [0, 3];

export function Lesson2Position() {
  const { t } = useI18n();
  const completeLevel = useProgressStore((s) => s.completeLevel);
  const [on, setOn] = useState(false);
  const zero = [0, 0, 0, 0, 0];
  const rows = PICKS.map((pos) => {
    const e = embed(CONTEXT[pos]);
    const p = on ? positionEncoding(pos) : zero;
    return { pos, token: CONTEXT[pos], e, p, x: addVec(e, p) };
  });
  const gap = norm(addVec(rows[0].x, rows[1].x.map((v) => -v)));

  const toggle = () => {
    const next = !on;
    setOn(next);
    if (next) completeLevel(2);
  };

  return (
    <LessonLayout
      level={levels[2]}
      notes={
        <>
          <p>{t('This course uses the sine and cosine encoding from the original Transformer paper, multiplied by ' + POSITION_SCALE + ' so that it nudges the meaning dimensions instead of swamping them.', `本课程用的是 Transformer 原论文里的正弦/余弦位置编码，再乘以 ${POSITION_SCALE}，让它只轻轻推一下语义维度，而不是把它们盖住。`)}</p>
          <p>{t('Many current models use other schemes, such as learned position vectors or rotary embeddings (RoPE), which rotate the query and key instead of adding to the input. The goal is the same: make order visible to attention.', '现在很多模型用别的办法，比如可学习的位置向量，或旋转位置编码（RoPE）——它旋转 Query 和 Key，而不是加到输入上。目的都一样：让注意力能看到顺序。')}</p>
        </>
      }
    >
      <Panel title={t('Two “the”s, one vector?', '两个 “the”，同一个向量？')}>
        <p className="text-sm leading-6 text-muted">
          {t('“The robot opens the” has the same word at position 0 and position 3. Without position information, the model receives two identical vectors and cannot tell which one came first.', '“The robot opens the” 在第 0 位和第 3 位是同一个词。没有位置信息时，模型收到的是两个一模一样的向量，分不出哪个在前。')}
        </p>
        <div className="mt-4 flex flex-wrap gap-1.5 font-mono text-sm">
          {CONTEXT.map((tok, i) => (
            <span key={i} className={`chip ${PICKS.includes(i) ? 'border-accent/40 bg-accent/[0.07] text-accent' : 'text-muted'}`}>
              {tok}
              <span className="ml-1.5 text-[10px] text-faint">{i}</span>
            </span>
          ))}
        </div>

        <label className="mt-6 inline-flex cursor-pointer items-center gap-3 text-sm text-fg">
          <button
            role="switch"
            aria-checked={on}
            onClick={toggle}
            className={`focus-ring relative h-6 w-10 rounded-full transition-colors duration-200 ease-out ${on ? 'bg-accent' : 'bg-line/20'}`}
          >
            <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-surface shadow transition-transform duration-200 ease-out ${on ? 'translate-x-[18px]' : 'translate-x-0.5'}`} />
          </button>
          {t('Add position vectors', '加上位置向量')}
        </label>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          {rows.map((row) => (
            <div key={row.pos} className="rounded-lg border border-line/10 p-4">
              <div className="font-mono text-sm text-fg">
                {row.token} <span className="text-faint">@ {t('position', '位置')} {row.pos}</span>
              </div>
              <div className="mt-3 grid grid-cols-[1fr] gap-3">
                <VectorBars label={t('embedding', '词向量')} values={row.e} max={1.2} tone="fg" compact />
                <VectorBars label={`+ ${t('position', '位置')} ${row.pos}`} values={row.p} max={1.2} tone="k" compact />
                <div className="border-t border-line/10 pt-3">
                  <VectorBars label={`= ${t('model input', '模型输入')}`} values={row.x} max={1.2} tone="accent" compact />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-5 font-mono text-sm text-muted">
          {t('distance between the two inputs', '两个输入之间的距离')} = <span className={`tabular-nums ${gap > 0 ? 'text-good' : 'text-fg'}`}>{gap.toFixed(3)}</span>
        </div>
        <div className="mt-3">
          <Feedback tone={on ? 'good' : 'neutral'}>
            {on
              ? t('Now the two inputs differ, so every later step can treat them differently. The change is small on purpose: the word still matters more than where it sits.', '现在两个输入不一样了，后面的每一步都能区别对待它们。这个差别故意设得很小：词本身仍然比它的位置更重要。')
              : t('Distance 0: to the model these are the same input. Switch on the position vectors.', '距离是 0：对模型来说这是同一个输入。打开位置向量试试。')}
          </Feedback>
        </div>
      </Panel>

      <Panel title={t('Position vectors for the first five positions', '前 5 个位置的位置向量')}>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {[0, 1, 2, 3, 4].map((pos) => (
            <VectorBars key={pos} label={`pos ${pos}`} values={positionEncoding(pos)} max={POSITION_SCALE} tone="k" labels="index" compact />
          ))}
        </div>
        <p className="mt-3 text-xs leading-5 text-faint">
          {t('Each pair of dimensions is a sine and cosine wave at its own frequency, so every position gets a different pattern.', '每两个维度是一对频率不同的正弦和余弦波，所以每个位置都有不同的图案。')}
        </p>
      </Panel>
    </LessonLayout>
  );
}
