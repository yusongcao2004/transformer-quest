import { DIMENSIONS } from '../lib/model';
import { useI18n } from '../lib/i18n';

type Tone = 'accent' | 'q' | 'k' | 'v' | 'fg';

const toneVar: Record<Tone, string> = { accent: '--accent', q: '--q', k: '--k', v: '--v', fg: '--fg' };

interface VectorBarsProps {
  values: number[];
  tone?: Tone;
  /** Absolute value that fills a bar completely. */
  max?: number;
  /** Row labels: dimension names, plain indices, or none. */
  labels?: 'names' | 'index' | false;
  label?: string;
  compact?: boolean;
}

/** A vector drawn as one small diverging bar per dimension, with the number beside it. */
export function VectorBars({ values, tone = 'accent', max, labels = 'names', label, compact }: VectorBarsProps) {
  const { tl } = useI18n();
  const limit = max ?? Math.max(1, ...values.map((v) => Math.abs(v)));
  return (
    <figure className="min-w-0">
      {label && <figcaption className="mb-1.5 font-mono text-xs text-muted">{label}</figcaption>}
      <div className={`grid gap-y-1 ${compact ? 'text-[11px]' : 'text-xs'}`} style={{ gridTemplateColumns: labels ? 'auto 1fr auto' : '1fr auto' }}>
        {values.map((value, i) => {
          const width = `${Math.min(1, Math.abs(value) / limit) * 50}%`;
          return (
            <div key={i} className="contents">
              {labels && <span className="pr-2 text-faint">{labels === 'names' && DIMENSIONS[i] ? tl(DIMENSIONS[i]) : `d${i}`}</span>}
              <span className="relative my-auto h-2 rounded-sm bg-line/[0.06]">
                <span className="absolute inset-y-0 left-1/2 w-px bg-line/20" />
                <span
                  className="absolute inset-y-0 rounded-sm transition-all duration-300 ease-out"
                  style={{
                    width,
                    left: value >= 0 ? '50%' : `calc(50% - ${width})`,
                    backgroundColor: `rgb(var(${toneVar[tone]}))`
                  }}
                />
              </span>
              <span className="w-12 pl-2 text-right font-mono tabular-nums text-muted">{value.toFixed(2)}</span>
            </div>
          );
        })}
      </div>
    </figure>
  );
}

export function vecText(values: number[], digits = 2) {
  return `[${values.map((v) => (Object.is(v, -0) ? 0 : v).toFixed(digits)).join(', ')}]`;
}
