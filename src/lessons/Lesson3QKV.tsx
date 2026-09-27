import { useMemo, useState } from 'react';
import { levels } from '../data/levels';
import { useProgressStore } from '../store/progressStore';
import { LessonLayout } from '../components/LessonLayout';
import { Panel } from '../components/Panel';
import { Feedback } from '../components/Feedback';
import { VectorBars, vecText } from '../components/VectorBars';
import { contextFor, runModel } from '../lib/model';
import { dot } from '../lib/transformerMath';
import { useI18n } from '../lib/i18n';

const FOCUS = 3;

export function Lesson3QKV() {
  const { t } = useI18n();
  const completeLevel = useProgressStore((s) => s.completeLevel);
  const trace = useMemo(() => runModel(contextFor('opens')), []);
  const [choice, setChoice] = useState<number | null>(null);
  const q = trace.queries[FOCUS];
  const dots = trace.keys.map((k) => dot(q, k));
  const best = dots.indexOf(Math.max(...dots));
  const revealed = choice !== null;

  const pick = (j: number) => {
    setChoice(j);
    if (j === best) completeLevel(3);
  };

  return (
    <LessonLayout
      level={levels[3]}
      notes={
        <>
          <p>{t('Here W_Q, W_K and W_V are 5 × 5 and set by hand: the article’s query looks for action words, and a verb’s query looks for whoever is doing the action. In a trained model these matrices are learned and much larger.', '这里的 W_Q、W_K、W_V 都是 5 × 5，并且是手工设定的：冠词的 Query 去找动作词，动词的 Query 去找做这个动作的主体。训练出来的模型里，这些矩阵是学出来的，也大得多。')}</p>
          <p>{t('Real models run several of these in parallel (multi-head attention), each with its own matrices. This course uses one head.', '真实模型会并行运行好几组这样的矩阵（多头注意力），每组有自己的权重。本课程只用一个头。')}</p>
        </>
      }
    >
      <Panel title={t('Which key does this query match?', '这个 Query 和哪个 Key 最匹配？')} aside="q = x · W_Q, k = x · W_K">
        <p className="text-sm leading-6 text-muted">
          {t('Below is the query of the last word, “the”, and the key of every word it is allowed to see. Read the numbers and pick the key that gives the largest dot product.', '下面是最后一个词 “the” 的 Query，以及它能看到的每个词的 Key。读一读这些数字，选出点积最大的那个 Key。')}
        </p>

        <div className="mt-5 max-w-sm">
          <VectorBars label={t('query of “the” (position 3)', '“the” 的 Query（位置 3）')} values={q} tone="q" max={4} labels="index" />
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {trace.tokens.map((tok, j) => {
            const isBest = revealed && j === best;
            const isPick = choice === j;
            return (
              <button
                key={j}
                onClick={() => pick(j)}
                aria-pressed={isPick}
                className={`focus-ring rounded-lg border p-3 text-left transition-colors duration-150 ease-out ${
                  isPick ? (isBest ? 'border-good/50 bg-good/[0.05]' : 'border-bad/50 bg-bad/[0.04]') : isBest ? 'border-good/40' : 'border-line/10 hover:border-line/25'
                }`}
              >
                <VectorBars label={`${t('key of', 'Key：')} ${tok} (${j})`} values={trace.keys[j]} tone="k" max={4} labels="index" compact />
                <div className="mt-2 font-mono text-xs text-muted">
                  q · k = {revealed ? <span className={`tabular-nums ${isBest ? 'text-good' : 'text-fg'}`}>{dots[j].toFixed(2)}</span> : <span className="text-faint">?</span>}
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-5">
          <Feedback tone={!revealed ? 'neutral' : choice === best ? 'good' : 'bad'}>
            {!revealed
              ? t('Tip: multiply the two vectors dimension by dimension. Only dimensions where both are large add much.', '提示：把两个向量逐维相乘。只有两边都大的维度才会贡献很多。')
              : choice === best
                ? t(`Right. The query is large in d3, and only “${trace.tokens[best]}” has a large key there, so their product dominates: ${dots[best].toFixed(2)}.`, `对。Query 在 d3 上很大，而只有 “${trace.tokens[best]}” 的 Key 在这里也很大，所以乘积最大：${dots[best].toFixed(2)}。`)
                : t(`Not this one: q · k = ${dots[choice!].toFixed(2)}, but “${trace.tokens[best]}” reaches ${dots[best].toFixed(2)}. Look at the dimension where the query is largest.`, `不是这个：q · k = ${dots[choice!].toFixed(2)}，而 “${trace.tokens[best]}” 能到 ${dots[best].toFixed(2)}。看看 Query 最大的是哪个维度。`)}
          </Feedback>
        </div>
      </Panel>

      {choice === best && (
        <Panel title={t('What gets handed over: the value', '真正被传过去的：Value')}>
          <p className="text-sm leading-6 text-muted">
            {t(`The key only decides how much attention “${trace.tokens[best]}” receives. What actually flows to “the” is its value vector, which carries the meaning of the verb.`, `Key 只决定 “${trace.tokens[best]}” 能分到多少注意力。真正流向 “the” 的是它的 Value 向量，里面装着这个动词的含义。`)}
          </p>
          <div className="mt-4 max-w-sm">
            <VectorBars label={`${t('value of', 'Value：')} ${trace.tokens[best]}`} values={trace.values[best]} tone="v" max={1.2} />
          </div>
          <p className="mt-3 font-mono text-xs text-faint">v = x · W_V = {vecText(trace.values[best])}</p>
        </Panel>
      )}
    </LessonLayout>
  );
}
