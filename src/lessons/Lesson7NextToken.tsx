import { useMemo, useState } from 'react';
import { levels } from '../data/levels';
import { useProgressStore } from '../store/progressStore';
import { LessonLayout } from '../components/LessonLayout';
import { Panel } from '../components/Panel';
import { Feedback } from '../components/Feedback';
import { VectorBars } from '../components/VectorBars';
import { VERBS, contextFor, runModel, topPrediction } from '../lib/model';
import type { Verb } from '../lib/model';
import { useI18n } from '../lib/i18n';
import type { Localized } from '../types';

const TARGET = 'dog';
const LAST = 3;

function Bars({ items, highlight }: { items: { label: string; value: number; text: string }[]; highlight?: string }) {
  const max = Math.max(...items.map((i) => Math.abs(i.value)), 1e-9);
  const signed = items.some((i) => i.value < 0);
  return (
    <div className="grid grid-cols-[auto_1fr_auto] items-center gap-x-3 gap-y-1.5 font-mono text-xs">
      {items.map((item) => (
        <div key={item.label} className="contents">
          <span className={item.label === highlight ? 'text-fg' : 'text-muted'}>{item.label}</span>
          <span className="relative h-2 rounded-sm bg-line/[0.06]">
            {signed && <span className="absolute inset-y-0 left-1/2 w-px bg-line/20" />}
            <span
              className={`absolute inset-y-0 rounded-sm transition-all duration-300 ease-out ${item.label === highlight ? 'bg-accent' : 'bg-line/30'}`}
              style={
                signed
                  ? { width: `${(Math.abs(item.value) / max) * 50}%`, left: item.value >= 0 ? '50%' : `${50 - (Math.abs(item.value) / max) * 50}%` }
                  : { width: `${(item.value / max) * 100}%`, left: 0 }
              }
            />
          </span>
          <span className="w-12 text-right tabular-nums text-fg">{item.text}</span>
        </div>
      ))}
    </div>
  );
}

export function Lesson7NextToken() {
  const { t, tl } = useI18n();
  const completeLevel = useProgressStore((s) => s.completeLevel);
  const [verb, setVerb] = useState<Verb>('opens');
  const trace = useMemo(() => runModel(contextFor(verb)), [verb]);
  const top = topPrediction(trace);
  const [tried, setTried] = useState<Verb[]>([]);

  const choose = (v: Verb) => {
    setVerb(v);
    if (!tried.includes(v)) setTried([...tried, v]);
    if (topPrediction(runModel(contextFor(v))).token === TARGET) completeLevel(7);
  };

  const stages: { name: Localized; formula: string; body: JSX.Element }[] = [
    {
      name: { en: 'Input', zh: '输入' },
      formula: 'x = embed(the) + pos(3)',
      body: <VectorBars values={trace.inputs[LAST]} max={2} compact />
    },
    {
      name: { en: 'Attention weights', zh: '注意力权重' },
      formula: t('softmax(q·kᵀ / √d), causal', 'softmax(q·kᵀ / √d)，因果遮罩'),
      body: <Bars items={trace.tokens.map((tok, j) => ({ label: tok, value: trace.weights[LAST][j], text: trace.weights[LAST][j].toFixed(2) }))} highlight={verb} />
    },
    {
      name: { en: 'Attention output', zh: '注意力输出' },
      formula: 'Σ w · v',
      body: <VectorBars values={trace.attentionOut[LAST]} tone="v" max={2} compact />
    },
    {
      name: { en: 'Add & norm', zh: '相加并归一化' },
      formula: 'LN(x + attn)',
      body: <VectorBars values={trace.norm1[LAST]} max={2} compact />
    },
    {
      name: { en: 'Feed-forward, add & norm', zh: '前馈、相加并归一化' },
      formula: 'h = LN(n + FFN(n))',
      body: <VectorBars values={trace.hidden[LAST]} max={2} compact />
    },
    {
      name: { en: 'Logits', zh: 'Logits' },
      formula: 'z = W_out · h',
      body: <Bars items={trace.prediction.map((p) => ({ label: p.token, value: p.logit, text: p.logit.toFixed(2) }))} highlight={top.token} />
    },
    {
      name: { en: 'Probabilities', zh: '概率' },
      formula: 'softmax(z)',
      body: <Bars items={trace.prediction.map((p) => ({ label: p.token, value: p.probability, text: `${(p.probability * 100).toFixed(1)}%` }))} highlight={top.token} />
    }
  ];

  return (
    <LessonLayout
      level={levels[7]}
      notes={
        <>
          <p>{t('Only three candidate words are scored here. A real model scores every token in its vocabulary, often 50,000 to 200,000 of them, and then samples one.', '这里只给 3 个候选词打分。真实模型会给词表里的每个 token 打分，通常有 5 万到 20 万个，然后从中抽一个。')}</p>
          <p>{t('Everything on this page comes from one pass through a single block with hand-set weights. Nothing was trained, so the model only “knows” what its weights were set to encode.', '这一页上的所有数字，都来自一个手工设定权重的单层块跑一遍的结果。模型没经过训练，所以它“知道”的只有权重里写进去的东西。')}</p>
        </>
      }
    >
      <Panel title={t(`Make the model say “${TARGET}”`, `让模型说出 “${TARGET}”`)}>
        <p className="text-sm leading-6 text-muted">
          {t('Change one word in the context. The whole computation below reruns immediately.', '改掉上下文里的一个词，下面整条计算会立刻重新跑一遍。')}
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-3 font-serif text-2xl text-fg sm:text-3xl">
          <span>The robot</span>
          <span className="inline-flex rounded-lg border border-line/15 p-0.5 font-mono text-sm" role="radiogroup" aria-label={t('Verb', '动词')}>
            {VERBS.map((v) => (
              <button
                key={v}
                role="radio"
                aria-checked={verb === v}
                onClick={() => choose(v)}
                className={`focus-ring rounded-md px-3 py-1.5 transition-colors duration-150 ${verb === v ? 'bg-accent text-[rgb(var(--on-accent))]' : 'text-muted hover:text-fg'}`}
              >
                {v}
              </button>
            ))}
          </span>
          <span>the</span>
          <span className="min-w-[4.5rem] border-b-2 border-accent/50 px-1 text-accent">{top.token}</span>
        </div>
        <div className="mt-5">
          <Feedback tone={top.token === TARGET ? 'good' : tried.length > 0 ? 'bad' : 'neutral'}>
            {top.token === TARGET
              ? t(`“the” attends to “walks”, copies its meaning, and the output layer turns that into ${(top.probability * 100).toFixed(0)}% for “dog”.`, `“the” 关注 “walks”，把它的含义复制过来，输出层再把这变成 “dog” 的 ${(top.probability * 100).toFixed(0)}%。`)
              : tried.length > 0
                ? t(`With “${verb}”, the model says “${top.token}”. Which verb goes with “${TARGET}”?`, `用 “${verb}” 时，模型说的是 “${top.token}”。哪个动词和 “${TARGET}” 搭配？`)
                : t(`Right now it predicts “${top.token}” with ${(top.probability * 100).toFixed(0)}%.`, `现在它预测的是 “${top.token}”，概率 ${(top.probability * 100).toFixed(0)}%。`)}
          </Feedback>
        </div>
      </Panel>

      <Panel title={t('The forward pass for the last position', '最后一个位置的前向计算')}>
        <ol className="divide-y divide-line/[0.07]">
          {stages.map((stage, i) => (
            <li key={i} className="grid gap-3 py-4 first:pt-0 last:pb-0 sm:grid-cols-[200px_minmax(0,1fr)] sm:gap-6">
              <div>
                <div className="flex items-baseline gap-2">
                  <span className="font-mono text-xs text-faint">{i + 1}</span>
                  <span className="text-sm font-medium text-fg">{tl(stage.name)}</span>
                </div>
                <div className="mt-1 pl-4 font-mono text-[11px] text-faint">{stage.formula}</div>
              </div>
              <div className="max-w-md">{stage.body}</div>
            </li>
          ))}
        </ol>
      </Panel>
    </LessonLayout>
  );
}
