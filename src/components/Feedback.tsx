import type { ReactNode } from 'react';

type Tone = 'neutral' | 'good' | 'bad';

export function Feedback({ tone = 'neutral', children }: { tone?: Tone; children: ReactNode }) {
  const styles: Record<Tone, string> = {
    neutral: 'border-line/10 text-muted',
    good: 'border-good/40 text-fg',
    bad: 'border-bad/40 text-fg'
  };
  return (
    <div role="status" aria-live="polite" className={`border-l-2 py-1 pl-3 text-sm leading-6 transition-colors duration-200 ${styles[tone]}`}>
      {children}
    </div>
  );
}
