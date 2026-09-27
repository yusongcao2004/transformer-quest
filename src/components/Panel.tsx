import type { ReactNode } from 'react';

export function Panel({ title, aside, children, className = '' }: { title?: ReactNode; aside?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`panel p-5 sm:p-6 ${className}`}>
      {(title || aside) && (
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          {title && <h2 className="text-base font-medium text-fg">{title}</h2>}
          {aside && <div className="font-mono text-xs text-faint">{aside}</div>}
        </div>
      )}
      {children}
    </section>
  );
}
