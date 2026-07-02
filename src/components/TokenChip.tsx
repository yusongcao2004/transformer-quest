import { motion } from 'framer-motion';

interface TokenChipProps {
  label: string;
  active?: boolean;
  disabled?: boolean;
  onClick?: () => void;
}

export function TokenChip({ label, active, disabled, onClick }: TokenChipProps) {
  return (
    <motion.button
      whileTap={{ scale: 0.95 }}
      whileHover={disabled ? undefined : { y: -2 }}
      disabled={disabled}
      onClick={onClick}
      className={`chip focus-ring ${active ? 'border-emerald-300 bg-emerald-400/20' : ''} ${disabled ? 'opacity-45' : ''}`}
    >
      {label}
    </motion.button>
  );
}
