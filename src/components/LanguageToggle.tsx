import { useI18n } from '../lib/i18n';
import type { Lang } from '../lib/i18n';

const options: { value: Lang; label: string }[] = [
  { value: 'en', label: 'EN' },
  { value: 'zh', label: '中文' }
];

export function LanguageToggle() {
  const { lang, setLang } = useI18n();
  return (
    <div className="flex items-center rounded-lg border border-line/10 p-0.5 text-xs" role="group" aria-label="Language">
      {options.map((option) => (
        <button
          key={option.value}
          lang={option.value}
          aria-pressed={lang === option.value}
          onClick={() => setLang(option.value)}
          className={`focus-ring rounded-md px-2.5 py-1 transition-colors duration-150 ease-out ${
            lang === option.value ? 'bg-line/[0.07] font-medium text-fg' : 'text-faint hover:text-muted'
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
