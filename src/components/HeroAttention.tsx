import { useMemo, useState } from 'react';
import { VERBS, contextFor, runModel } from '../lib/model';
import type { Verb } from '../lib/model';
import { useI18n } from '../lib/i18n';

const BASE_Y = 96;

function arcPath(from: number, to: number) {
  const lift = 22 + Math.abs(to - from) * 0.32;
  const mid = (from + to) / 2;
  return `M ${from} ${BASE_Y} Q ${mid} ${BASE_Y - lift * 2} ${to} ${BASE_Y}`;
}

export function HeroAttention() {
  const { t } = useI18n();
  const [verb, setVerb] = useState<Verb>('opens');
  const [focus, setFocus] = useState(3);
  const trace = useMemo(() => runModel(contextFor(verb)), [verb]);
  const tokens = trace.tokens;
  const row = trace.weights[focus];
  const span = 400 / tokens.length;
  const centre = (i: number) => span * i + span / 2;
  const best = Math.max(...trace.prediction.map((p) => p.probability));

  return (
    <figure className="panel p-5 sm:p-6">
      <div className="flex items-baseline justify-between gap-4">
        <div className="eyebrow">{t('Live model', '实时模型')}</div>
        <div className="font-mono text-[11px] text-faint">softmax(QKᵀ / √d)</div>
      </div>
      <p className="mt-3 text-[15px] leading-6 text-fg">
        {t('Where does ', '')}
        <span className="rounded bg-q/10 px-1 font-mono text-[14px] text-q">{tokens[focus]}</span>
        {t(' look?', ' 在看哪里？')}
      </p>

      <div className="mt-3">
        <svg viewBox={`0 0 400 ${BASE_Y}`} preserveAspectRatio="none" className="block h-24 w-full overflow-visible" aria-hidden>
          {row.map((weight, index) =>
            index >= focus ? null : (
              <path
                key={`${focus}-${index}`}
                d={arcPath(centre(focus), centre(index))}
                fill="none"
                stroke="rgb(var(--accent))"
                strokeWidth={1 + weight * 7}
                strokeOpacity={0.2 + 0.8 * weight}
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
                style={{ transition: 'stroke-width 260ms cubic-bezier(0.23,1,0.32,1), stroke-opacity 260ms cubic-bezier(0.23,1,0.32,1)' }}
              />
            )
          )}
        </svg>
        <div className="grid" style={{ gridTemplateColumns: `repeat(${tokens.length}, minmax(0, 1fr))` }} role="radiogroup" aria-label={t('Choose a word', '选择一个词')}>
          {tokens.map((token, index) => {
            const selected = index === focus;
            const future = index > focus;
            return (
              <div key={index} className="flex flex-col items-center gap-2 px-1">
                <button
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setFocus(index)}
                  className={`chip focus-ring w-full max-w-[112px] truncate px-1 text-center text-[12px] sm:px-2.5 sm:text-[13px] ${
                    selected ? 'border-q/50 bg-q/[0.08] text-q' : 'hover:border-line/30 hover:bg-line/[0.03]'
                  } ${future ? 'opacity-40' : ''}`}
                >
                  {token}
                </button>
                <span className={`font-mono text-xs tabular-nums ${future ? 'text-faint' : 'text-muted'}`}>{future ? '—' : row[index].toFixed(2)}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-5 border-t border-line/10 pt-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-[13px] text-muted">{t('Next word after “the”', '“the” 后面的下一个词')}</span>
          <div className="inline-flex rounded-lg border border-line/15 p-0.5 font-mono text-xs" role="radiogroup" aria-label={t('Verb', '动词')}>
            {VERBS.map((v) => (
              <button
                key={v}
                role="radio"
                aria-checked={verb === v}
                onClick={() => setVerb(v)}
                className={`focus-ring rounded-md px-2.5 py-1 transition-colors duration-150 ${verb === v ? 'bg-line/[0.08] text-fg' : 'text-faint hover:text-muted'}`}
              >
                {v}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-3 grid grid-cols-[4.5rem_1fr_3rem] items-center gap-x-3 gap-y-1.5 font-mono text-xs">
          {trace.prediction.map((p) => (
            <div key={p.token} className="contents">
              <span className={p.probability === best ? 'text-fg' : 'text-muted'}>{p.token}</span>
              <span className="h-2 rounded-sm bg-line/[0.06]">
                <span className={`block h-full rounded-sm transition-[width] duration-300 ease-out ${p.probability === best ? 'bg-accent' : 'bg-line/25'}`} style={{ width: `${p.probability * 100}%` }} />
              </span>
              <span className="text-right tabular-nums text-fg">{(p.probability * 100).toFixed(0)}%</span>
            </div>
          ))}
        </div>
      </div>

      <figcaption className="mt-4 text-[13px] leading-6 text-faint">
        {t(
          'A five-dimensional, one-block model running in your browser. Words can only look back, never ahead. Switch the verb and watch the last word change where it looks and what comes next.',
          '一个 5 维、单层的小模型，直接在浏览器里运行。每个词只能往前看，不能往后看。换一个动词，看看最后一个词的注意力和下一个词怎么变。'
        )}
      </figcaption>
    </figure>
  );
}
