interface SectionHeadingProps {
  lines: string[];
  microLabel?: string;
  align?: 'left' | 'center';
  tone?: 'dark' | 'light';
  as?: 'h1' | 'h2' | 'h3';
  className?: string;
}

export function SectionHeading({
  lines,
  microLabel,
  align = 'left',
  tone = 'dark',
  as: Tag = 'h2',
  className = '',
}: SectionHeadingProps) {
  const alignClass = align === 'center' ? 'text-center items-center' : 'text-left items-start';
  const textTone = tone === 'light' ? 'text-cream-white' : 'text-brown-900';
  const microTone = tone === 'light' ? 'text-sand-300' : 'text-brown-700';

  return (
    <div className={`flex flex-col ${alignClass} ${className}`}>
      {microLabel ? (
        <span className={`micro-label mb-3 ${microTone}`}>{microLabel}</span>
      ) : null}
      <Tag
        className={`font-display font-bold uppercase tracking-display leading-[0.98] text-[clamp(32px,5vw,72px)] ${textTone}`}
      >
        {lines.map((line, index) => (
          <span key={`${line}-${index}`} className="block">
            {line}
          </span>
        ))}
      </Tag>
    </div>
  );
}
