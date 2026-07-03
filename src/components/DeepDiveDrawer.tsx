import { useState } from 'react';
import type { ReactNode } from 'react';
import { useI18n } from '../lib/i18n';

export function DeepDiveDrawer({ title, children }: { title: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const { t } = useI18n();
  return (
    <div className="rounded-md border border-white/10 bg-white/5">
      <button className="flex w-full items-center justify-between px-4 py-3 text-left text-sm font-semibold text-cyanline" onClick={() => setOpen(!open)}>
        {title}
        <span>{open ? t('Collapse', '收起') : t('Expand', '展开')}</span>
      </button>
      {open && <div className="border-t border-white/10 px-4 py-3 text-sm leading-6 text-slate-200">{children}</div>}
    </div>
  );
}
