export interface SectionHeaderProps {
  id?: string;
  title: string;
  subtitle?: string;
  className?: string;
}

export function SectionHeader({ id, title, subtitle, className = '' }: SectionHeaderProps) {
  return (
    <div className={`text-center mb-8 md:mb-10 ${className}`.trim()}>
      <h2
        id={id}
        className="text-[26px] md:text-[34px] font-semibold leading-[1.3] text-[#8B5A2B]"
      >
        {title}
      </h2>
      <div className="flex items-center justify-center gap-1.5 mt-3" aria-hidden="true">
        <span className="w-4 h-0.5 bg-[#4F6B3A]" />
        <span className="w-12 h-1 rounded-[2px] bg-[#E8A317]" />
        <span className="w-4 h-0.5 bg-[#4F6B3A]" />
      </div>
      {subtitle && (
        <p className="mt-3.5 text-[16px] md:text-[17px] text-[#6E4F33] max-w-[640px] mx-auto">
          {subtitle}
        </p>
      )}
    </div>
  );
}
