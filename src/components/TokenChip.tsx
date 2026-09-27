interface TokenChipProps {
  label: string;
  active?: boolean;
  disabled?: boolean;
  onClick?: () => void;
}

export function TokenChip({ label, active, disabled, onClick }: TokenChipProps) {
  const interactive = Boolean(onClick) && !disabled;
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      aria-pressed={active}
      className={`chip focus-ring ${active ? 'border-accent/40 bg-accent/[0.08] text-accent' : ''} ${
        interactive ? 'hover:border-line/30 hover:bg-line/[0.03] active:scale-[0.97]' : 'cursor-default'
      } ${disabled ? 'opacity-40' : ''}`}
    >
      {label}
    </button>
  );
}
