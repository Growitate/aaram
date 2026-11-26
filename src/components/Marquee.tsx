interface MarqueeItem {
  label: string;
  tag?: string;
  accent?: 'terracotta' | 'teal' | 'ochre' | 'olive' | 'espresso';
}

interface MarqueeProps {
  items: MarqueeItem[];
  heading?: string;
  className?: string;
}

const PILL_STYLES: Record<
  NonNullable<MarqueeItem['accent']>,
  { outer: string; chip: string }
> = {
  terracotta: {
    outer: 'border-terracotta-500/25 bg-terracotta-100/85 text-brown-900',
    chip: 'bg-terracotta-500 text-cream-white',
  },
  teal: {
    outer: 'border-teal-600/25 bg-teal-100/85 text-brown-900',
    chip: 'bg-teal-600 text-cream-white',
  },
  ochre: {
    outer: 'border-ochre-500/40 bg-ochre-100/90 text-brown-900',
    chip: 'bg-ochre-500 text-brown-900',
  },
  olive: {
    outer: 'border-olive-600/25 bg-olive-100/85 text-brown-900',
    chip: 'bg-olive-600 text-cream-white',
  },
  espresso: {
    outer: 'border-sand-300 bg-cream-white text-brown-900',
    chip: 'bg-brown-900 text-ochre-500',
  },
};

export function Marquee({ items, heading, className = '' }: MarqueeProps) {
  const paletteOrder: NonNullable<MarqueeItem['accent']>[] = [
    'terracotta',
    'teal',
    'ochre',
    'olive',
    'espresso',
  ];

  return (
    <div className={`w-full overflow-hidden ${className}`}>
      {heading ? (
        <p className="micro-label mb-3.5 text-center text-brown-700">{heading}</p>
      ) : null}
      <div
        className="marquee-wrapper relative flex w-full overflow-hidden py-1.5"
        style={{
          maskImage:
            'linear-gradient(to right, transparent, black 6%, black 94%, transparent)',
          WebkitMaskImage:
            'linear-gradient(to right, transparent, black 6%, black 94%, transparent)',
        }}
      >
        <div className="animate-marquee flex items-center gap-3.5">
          {[0, 1].map((dupIndex) => (
            <div
              key={dupIndex}
              aria-hidden={dupIndex === 1 ? 'true' : undefined}
              className="flex shrink-0 items-center gap-3.5 pr-3.5"
            >
              {items.map((item, idx) => {
                const accent = item.accent ?? paletteOrder[idx % paletteOrder.length];
                const styles = PILL_STYLES[accent];
                return (
                  <div
                    key={`${dupIndex}-${item.label}-${idx}`}
                    className={`inline-flex items-center gap-2.5 rounded-full border p-1 pr-4 shadow-[0_2px_8px_rgba(43,29,20,0.04)] transition-transform duration-200 hover:-translate-y-0.5 ${styles.outer}`}
                  >
                    {item.tag ? (
                      <span
                        className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] ${styles.chip}`}
                      >
                        {item.tag}
                      </span>
                    ) : (
                      <span
                        className={`ml-1.5 h-2.5 w-2.5 rounded-full ${styles.chip}`}
                        aria-hidden="true"
                      />
                    )}
                    <span className="whitespace-nowrap text-xs font-semibold uppercase tracking-[0.12em]">
                      {item.label}
                    </span>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
