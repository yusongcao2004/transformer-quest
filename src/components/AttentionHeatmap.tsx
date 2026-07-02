interface AttentionHeatmapProps {
  tokens: string[];
  weights: number[][];
  masked?: boolean;
}

export function AttentionHeatmap({ tokens, weights, masked }: AttentionHeatmapProps) {
  return (
    <div className="overflow-hidden rounded-md border border-white/10">
      <div className="grid" style={{ gridTemplateColumns: `80px repeat(${tokens.length}, minmax(42px, 1fr))` }}>
        <div className="bg-white/10 p-2 text-xs text-slate-300">from/to</div>
        {tokens.map((token) => (
          <div key={token} className="bg-white/10 p-2 text-center text-xs text-slate-200">
            {token}
          </div>
        ))}
        {tokens.map((rowToken, rowIndex) => (
          <Fragment key={`${rowToken}-${rowIndex}`}>
            <div key={`${rowToken}-label`} className="border-t border-white/10 p-2 text-xs text-slate-200">
              {rowToken}
            </div>
            {tokens.map((_, colIndex) => {
              const isMasked = masked && colIndex > rowIndex;
              const value = weights[rowIndex]?.[colIndex] ?? 0;
              const opacity = isMasked ? 0.08 : Math.max(0.08, value);
              return (
                <div
                  key={`${rowToken}-${colIndex}`}
                  className="border-l border-t border-white/10 p-2 text-center text-xs"
                  style={{ backgroundColor: `rgba(123, 223, 242, ${opacity})` }}
                >
                  {isMasked ? '×' : value.toFixed(2)}
                </div>
              );
            })}
          </Fragment>
        ))}
      </div>
    </div>
  );
}
import { Fragment } from 'react';
