import { useMemo, useState } from 'react';
import { levels } from '../data/levels';
import { useProgressStore } from '../store/progressStore';
import { LessonLayout } from '../components/LessonLayout';
import { Panel } from '../components/Panel';
import { Feedback } from '../components/Feedback';
import { VectorBars, vecText } from '../components/VectorBars';
import { D_MODEL, contextFor, runModel } from '../lib/model';
import { useI18n } from '../lib/i18n';

const FOCUS = 3;
const TARGET = 2;
const GOAL = 0.7;
const CONTEXT = contextFor('opens');

function Slider({ id, label, hint, value, onChange }: { id: string; label: string; hint: string; value: number; onChange: (v: number) => void }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm text-fg">{label}</label>
        <span className="font-mono text-sm tabular-nums text-q">{value.toFixed(1)}</span>
      </div>
      <input
        id={id}
        type="range"
        min={0}
        max={3}
        step={0.1}
        value={value}
        aria-valuetext={value.toFixed(1)}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-2 w-full"
        style={{ accentColor: 'rgb(var(--q))' }}
      />
      <p className="mt-1 text-xs text-faint">{hint}</p>
    </div>
  );
}

export function Lesson4Attention() {
  const { t } = useI18n();
  const completeLevel = useProgressStore((s) => s.completeLevel);
  const [action, setAction] = useState(0);
  const [agent, setAgent] = useState(0);
  const query = [0, 0, 0, action, agent];
  const trace = useMemo(
    () => runModel(CONTEXT, { queryOverride: { position: FOCUS, query: [0, 0, 0, action, agent] } }),
    [action, agent]
  );
  const model = useMemo(() => runModel(CONTEXT), []);
  const scores = trace.scores[FOCUS];
  const weights = trace.weights[FOCUS];
  const reached = weights[TARGET] >= GOAL;
  const leader = weights.indexOf(Math.max(...weights));

  const update = (next: { action?: number; agent?: number }) => {
    const a = next.action ?? action;
    const g = next.agent ?? agent;
    if (next.action !== undefined) setAction(a);
    if (next.agent !== undefined) setAgent(g);
    const w = runModel(CONTEXT, { queryOverride: { position: FOCUS, query: [0, 0, 0, a, g] } }).weights[FOCUS];
    if (w[TARGET] >= GOAL) completeLevel(4);
  };

  return (
    <LessonLayout
      level={levels[4]}
      notes={
        <>
          <p>{t('In this lesson you set the query by hand; everything after it (scores, softmax, weighted sum) is the model’s real computation. In the model itself the query comes from x · W_Q, shown at the bottom.', '这一课里 Query 是你手动设的；之后的一切（分数、softmax、加权求和）都是模型真实的计算。模型自己的 Query 来自 x · W_Q，列在最下面。')}</p>
          <p>{t(`Dividing by √d (here √${D_MODEL} ≈ ${Math.sqrt(D_MODEL).toFixed(2)}) keeps scores from growing with the vector length. Without it, large models would push softmax into picking a single word almost every time.`, `除以 √d（这里是 √${D_MODEL} ≈ ${Math.sqrt(D_MODEL).toFixed(2)}）是为了不让分数随向量长度变大。不除的话，大模型的 softmax 几乎每次都会只选一个词。`)}</p>
        </>
      }
    >
      <Panel title={t('Make “the” attend to “opens”', '让 “the” 关注 “opens”')} aside={t(`goal: weight ≥ ${GOAL}`, `目标：权重 ≥ ${GOAL}`)}>
        <p className="text-sm leading-6 text-muted">
          {t('The query of the last “the” starts at zero, so every score is 0 and softmax splits attention evenly. Change the two query numbers below.', '最后一个 “the” 的 Query 从 0 开始，所以每个分数都是 0，softmax 把注意力平均分掉。调一调下面这两个 Query 数值。')}
        </p>

        <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <div className="space-y-6">
            <Slider id="q3" label={t('query d3 · look for an action', 'Query d3 · 找动作')} hint={t('Only the verb has a large key in d3.', '只有动词的 Key 在 d3 上很大。')} value={action} onChange={(v) => update({ action: v })} />
            <Slider id="q4" label={t('query d4 · look for the agent', 'Query d4 · 找施事者')} hint={t('Only “robot” has a large key in d4.', '只有 “robot” 的 Key 在 d4 上很大。')} value={agent} onChange={(v) => update({ agent: v })} />
            <p className="font-mono text-xs text-faint">q = {vecText(query, 1)}</p>
          </div>

          <div>
            <table className="w-full font-mono text-xs">
              <thead>
                <tr className="text-faint">
                  <th className="pb-2 text-left font-normal">key</th>
                  <th className="pb-2 text-right font-normal">q·k / √d</th>
                  <th className="pb-2 pl-4 text-left font-normal">softmax</th>
                </tr>
              </thead>
              <tbody>
                {CONTEXT.map((tok, j) => (
                  <tr key={j} className="border-t border-line/[0.07]">
                    <td className={`py-2 ${j === TARGET ? 'text-fg' : 'text-muted'}`}>{tok}</td>
                    <td className="py-2 text-right tabular-nums text-muted">{scores[j].toFixed(2)}</td>
                    <td className="py-2 pl-4">
                      <div className="flex items-center gap-2">
                        <div className="h-2 flex-1 rounded-sm bg-line/[0.06]">
                          <div className={`h-full rounded-sm transition-[width] duration-300 ease-out ${j === TARGET ? 'bg-accent' : 'bg-line/30'}`} style={{ width: `${weights[j] * 100}%` }} />
                        </div>
                        <span className="w-9 text-right tabular-nums text-fg">{weights[j].toFixed(2)}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-6">
          <Feedback tone={reached ? 'good' : 'neutral'}>
            {reached
              ? t(`Done: “opens” gets ${weights[TARGET].toFixed(2)} of the attention. Notice that the scores only had to differ by about 2 for softmax to make one word dominate.`, `完成：“opens” 分到了 ${weights[TARGET].toFixed(2)} 的注意力。注意，分数只差 2 左右，softmax 就能让一个词占主导。`)
              : leader !== TARGET && Math.max(...weights) > 0.4
                ? t(`Most attention now goes to “${CONTEXT[leader]}”. That dimension of the query is looking for the wrong thing.`, `现在大部分注意力给了 “${CONTEXT[leader]}”。Query 的这个维度找错了东西。`)
                : t(`“opens” has ${weights[TARGET].toFixed(2)}. Keep going.`, `“opens” 现在是 ${weights[TARGET].toFixed(2)}，继续。`)}
          </Feedback>
        </div>
      </Panel>

      <Panel title={t('The result: a weighted mix of values', '结果：Value 的加权混合')} aside="out = Σ w · v">
        <div className="grid gap-6 sm:grid-cols-2">
          <VectorBars label={t('output for “the”', '“the” 的输出')} values={trace.attentionOut[FOCUS]} tone="v" max={1.2} />
          <p className="text-sm leading-6 text-muted">
            {t('In the next lesson this vector is added back onto “the”. When attention sits on “opens”, the output carries the “open” meaning, and that is what later lets the model guess “door”.', '这个向量现在还没替换任何东西，下一课它会被加回 “the” 身上。当注意力集中在 “opens” 上时，输出里就带着“开”的含义，模型后面正是靠它才猜出 “door”。')}
          </p>
        </div>
        <p className="mt-5 border-t border-line/10 pt-4 font-mono text-xs leading-6 text-faint">
          {t('the model’s own query', '模型自己的 Query')}: q = x · W_Q = {vecText(model.queries[FOCUS])} → {t('weight on “opens”', '“opens” 的权重')} {model.weights[FOCUS][TARGET].toFixed(2)}
        </p>
      </Panel>
    </LessonLayout>
  );
}
