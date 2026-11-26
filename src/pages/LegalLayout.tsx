import { SectionHeading } from '../components/SectionHeading';

export interface LegalSection {
  id: string;
  heading: string;
  paragraphs: string[];
}

interface LegalLayoutProps {
  microLabel: string;
  titleLines: string[];
  updatedDate: string;
  intro: string;
  sections: LegalSection[];
}

export function LegalLayout({
  microLabel,
  titleLines,
  updatedDate,
  intro,
  sections,
}: LegalLayoutProps) {
  return (
    <div className="bg-sand-50 pt-24 md:pt-28">
      <section className="border-b border-sand-300 bg-sand-100 py-14 md:py-20">
        <div className="container-site">
          <SectionHeading microLabel={microLabel} lines={titleLines} />
          <p className="mt-4 text-xs uppercase tracking-[0.14em] text-brown-700">
            Last updated: {updatedDate}
          </p>
        </div>
      </section>

      <section className="section-pad">
        <div className="container-site grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Sticky Desktop Table of Contents */}
          <aside className="lg:col-span-4 lg:sticky lg:top-28 lg:self-start" aria-label="Table of contents">
            <div className="rounded-card border border-sand-300 bg-cream-white p-6">
              <p className="micro-label mb-4 text-brown-700">Contents</p>
              <nav>
                <ol className="space-y-2.5 text-sm text-brown-700">
                  {sections.map((section, idx) => (
                    <li key={section.id}>
                      <a
                        href={`#${section.id}`}
                        className="inline-flex items-baseline gap-2.5 py-0.5 transition-colors hover:text-brown-900"
                      >
                        <span className="text-xs tabular-nums text-camel-500">
                          0{idx + 1}
                        </span>
                        <span>{section.heading}</span>
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            </div>
          </aside>

          {/* Reading Column (max-width 720px) */}
          <div className="lg:col-span-8">
            <article className="max-w-reading">
              <p className="text-base leading-relaxed text-brown-700 md:text-lg">
                {intro}
              </p>

              <div className="mt-10 space-y-10 divide-y divide-sand-300">
                {sections.map((section, idx) => (
                  <section
                    key={section.id}
                    id={section.id}
                    className="scroll-mt-28 pt-8 first:pt-0"
                  >
                    <p className="micro-label text-camel-500">Section 0{idx + 1}</p>
                    <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-brown-900">
                      {section.heading}
                    </h2>
                    <div className="mt-4 space-y-3 text-base leading-relaxed text-brown-700">
                      {section.paragraphs.map((p, pIdx) => (
                        <p key={pIdx}>{p}</p>
                      ))}
                    </div>
                  </section>
                ))}
              </div>
            </article>
          </div>
        </div>
      </section>
    </div>
  );
}
