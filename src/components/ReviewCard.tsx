import { ShieldCheck } from 'lucide-react';

export interface ReviewCardProps {
  name: string;
  rating?: number;
  text: string;
  source: string;
  showStars?: boolean;
  accent?: 'terracotta' | 'teal' | 'ochre';
}

const ACCENT_CLASSES = {
  terracotta: {
    bar: 'bg-terracotta-500',
    tag: 'bg-terracotta-100 text-terracotta-600 border-terracotta-500/25',
    dot: 'bg-terracotta-500',
    icon: 'text-terracotta-500',
  },
  teal: {
    bar: 'bg-teal-600',
    tag: 'bg-teal-100 text-teal-600 border-teal-600/25',
    dot: 'bg-teal-600',
    icon: 'text-teal-600',
  },
  ochre: {
    bar: 'bg-ochre-500',
    tag: 'bg-ochre-100 text-brown-900 border-ochre-500/35',
    dot: 'bg-ochre-500',
    icon: 'text-ochre-500',
  },
};

export function ReviewCard({
  name,
  rating = 5,
  text,
  source,
  showStars = false,
  accent = 'teal',
}: ReviewCardProps) {
  const palette = ACCENT_CLASSES[accent];

  return (
    <article className="relative flex h-full flex-col justify-between overflow-hidden rounded-card border border-sand-300 bg-cream-white p-7 transition-all duration-300 hover:-translate-y-0.5 hover:border-brown-700">
      {/* Top Color Strip */}
      <span aria-hidden="true" className={`absolute inset-x-0 top-0 h-1 ${palette.bar}`} />

      <div>
        {/* Top Row: Mark / Rating left + Woven Garment Tag right */}
        <div className="flex items-center justify-between gap-3 pt-1">
          {showStars ? (
            <div className="flex items-center gap-1" aria-label={`Rated ${rating} out of 5`}>
              {Array.from({ length: 5 }).map((_, i) => (
                <span
                  key={i}
                  className={`inline-block h-2.5 w-2.5 ${
                    i < rating ? palette.dot : 'bg-sand-300'
                  }`}
                  aria-hidden="true"
                />
              ))}
            </div>
          ) : (
            <div className="flex items-center gap-1.5 text-brown-700" aria-hidden="true">
              <ShieldCheck className={`h-4 w-4 ${palette.icon}`} strokeWidth={1.75} />
              <div className="flex items-center gap-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <span key={i} className={`h-1.5 w-1.5 ${palette.dot}`} />
                ))}
              </div>
            </div>
          )}

          <span
            className={`micro-label inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[10px] font-semibold ${palette.tag}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${palette.dot}`} aria-hidden="true" />
            {source}
          </span>
        </div>

        {/* Heading & Verifiable Copy */}
        <h3 className="mt-6 font-display text-xl font-bold tracking-tight text-brown-900">
          {name}
        </h3>
        <p className="mt-3 text-sm leading-relaxed text-brown-700">{text}</p>
      </div>
    </article>
  );
}
