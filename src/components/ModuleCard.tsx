interface ModuleCardProps {
  title: string;
  subtitle: string;
  unlocked: boolean;
}

export function ModuleCard({ title, subtitle, unlocked }: ModuleCardProps) {
  return (
    <div className={`rounded-md border p-3 ${unlocked ? 'border-cyanline bg-cyanline/12' : 'border-white/10 bg-white/5'}`}>
      <div className="text-sm font-semibold text-white">{title}</div>
      <div className="mt-1 text-xs text-slate-300">{subtitle}</div>
      <div className={`mt-3 h-1.5 rounded-full ${unlocked ? 'bg-cyanline' : 'bg-white/15'}`} />
    </div>
  );
}
