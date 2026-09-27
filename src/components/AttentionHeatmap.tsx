import { useI18n } from '../lib/i18n';

interface AttentionHeatmapProps {
  tokens: string[];
  weights: number[][];
  /** Cells whose score was set to −∞ before softmax. */
  blocked?: boolean[][];
  /** Makes cells clickable, e.g. for placing a mask by hand. */
  onToggle?: (row: number, col: number) => void;
  /** Cells that cannot be toggled. */
  locked?: (row: number, col: number) => boolean;
  highlightRow?: number;
  /** Cells to outline, e.g. places where information leaks. */
  flagged?: (row: number, col: number) => boolean;
}

export function AttentionHeatmap({ tokens, weights, blocked, onToggle, locked, highlightRow, flagged }: AttentionHeatmapProps) {
  const { t } = useI18n();
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[320px] border-separate border-spacing-[3px] font-mono text-xs">
        <caption className="sr-only">{t('Attention weights. Each row is a position looking at the columns.', '注意力权重。每一行是一个位置，看向各列。')}</caption>
        <thead>
          <tr>
            <th scope="col" className="w-16 whitespace-nowrap px-1 pb-1 text-left text-[10px] font-normal text-faint">
              {t('row → col', '行 → 列')}
            </th>
            {tokens.map((token, j) => (
              <th key={j} scope="col" className="px-1 pb-1 text-center font-normal text-muted">
                {token}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {tokens.map((rowToken, i) => (
            <tr key={i} className={highlightRow !== undefined && highlightRow !== i ? 'opacity-45 transition-opacity' : 'transition-opacity'}>
              <th scope="row" className="px-1 text-left font-normal text-muted">
                {rowToken}
              </th>
              {tokens.map((colToken, j) => {
                const isBlocked = blocked?.[i]?.[j] ?? false;
                const value = weights[i]?.[j] ?? 0;
                const isLocked = locked?.(i, j) ?? false;
                const isFlagged = flagged?.(i, j) ?? false;
                const style = isBlocked
                  ? { backgroundImage: 'repeating-linear-gradient(135deg, rgb(var(--line) / 0.10) 0 1px, transparent 1px 6px)' }
                  : { backgroundColor: `rgb(var(--accent) / ${Math.min(0.9, 0.05 + value * 0.85).toFixed(3)})` };
                const text = isBlocked ? '−∞' : value.toFixed(2);
                const color = isBlocked ? 'text-faint' : value >= 0.55 ? 'text-[rgb(var(--on-accent))]' : 'text-fg';
                const ring = isFlagged ? 'ring-2 ring-inset ring-bad' : '';
                const base = `h-9 min-w-[44px] rounded-[4px] text-center tabular-nums transition-colors duration-200 ease-out ${color} ${ring}`;
                return (
                  <td key={j} className="p-0">
                    {onToggle ? (
                      <button
                        type="button"
                        disabled={isLocked}
                        aria-pressed={isBlocked}
                        aria-label={`${rowToken} → ${colToken}: ${isBlocked ? t('blocked', '已遮住') : value.toFixed(2)}`}
                        onClick={() => onToggle(i, j)}
                        className={`focus-ring w-full ${base} ${isLocked ? 'cursor-not-allowed' : 'cursor-pointer hover:outline hover:outline-1 hover:outline-line/30'}`}
                        style={style}
                      >
                        {text}
                      </button>
                    ) : (
                      <div className={`flex items-center justify-center ${base}`} style={style}>
                        {text}
                      </div>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
