import type { Language } from '../../content/translations';

export interface LanguageToggleProps {
  lang: Language;
  onChange: (lang: Language) => void;
}

export function LanguageToggle({ lang, onChange }: LanguageToggleProps) {
  return (
    <div
      role="group"
      aria-label="Language switcher"
      className="inline-flex items-center rounded-[2px] bg-[#E5D4B3]/50 p-0.5 border border-[#8B5A2B]/40 shrink-0"
    >
      <button
        type="button"
        onClick={() => onChange('en')}
        aria-pressed={lang === 'en'}
        className={`h-7 px-2.5 rounded-[2px] text-[14px] font-medium leading-none transition-colors whitespace-nowrap cursor-pointer ${
          lang === 'en'
            ? 'bg-[#E8A317] text-[#2D1B10] font-semibold'
            : 'text-[#4D321F] hover:text-[#7A2E1D]'
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => onChange('mr')}
        aria-pressed={lang === 'mr'}
        className={`h-7 px-2.5 rounded-[2px] text-[14px] font-medium leading-none transition-colors whitespace-nowrap cursor-pointer ${
          lang === 'mr'
            ? 'bg-[#E8A317] text-[#2D1B10] font-semibold'
            : 'text-[#4D321F] hover:text-[#7A2E1D]'
        }`}
      >
        मराठी
      </button>
    </div>
  );
}
