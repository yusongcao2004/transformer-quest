import { useState } from 'react';
import type { ReactNode } from 'react';

export function DeepDiveDrawer({ title, children }: { title: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-md border border-white/10 bg-white/5">
      <button className="flex w-full items-center justify-between px-4 py-3 text-left text-sm font-semibold text-cyanline" onClick={() => setOpen(!open)}>
        {title}
        <span>{open ? '收起' : '展开'}</span>
      </button>
      {open && <div className="border-t border-white/10 px-4 py-3 text-sm leading-6 text-slate-200">{children}</div>}
    </div>
  );
}
