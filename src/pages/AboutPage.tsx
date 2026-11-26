import { SectionHeading } from '../components/SectionHeading';
import { ClipReveal, FadeUp } from '../components/Reveal';
import { Button } from '../components/Button';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

export default function AboutPage() {
  useDocumentMeta({
    title: 'About — AARAM | Wear Your Comfort',
    description:
      'Learn about AARAM, our unisex comfort-first streetwear philosophy, combed cotton standards, and honest pricing.',
  });

  return (
    <div className="bg-sand-50 pt-24 md:pt-28">
      <section className="border-b border-sand-300 bg-terracotta-100 py-14 md:py-20">
        <div className="container-site">
          <FadeUp>
            <SectionHeading
              microLabel="ABOUT AARAM"
              lines={['WEAR YOUR', 'COMFORT']}
            />
            <p className="mt-6 max-w-xl text-base leading-relaxed text-brown-700 md:text-lg">
              AARAM creates unisex everyday apparel built around comfort, material longevity, and contemporary simplicity.
            </p>
          </FadeUp>
        </div>
      </section>

      <section className="section-pad">
        <div className="container-site grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <ClipReveal>
              <div className="aspect-[3/4] overflow-hidden rounded-media bg-sand-100">
                <img
                  src="/images/brand-story.webp"
                  alt="AARAM heavyweight cotton T-shirt editorial studio portrait"
                  width={896}
                  height={1200}
                  className="h-full w-full object-cover object-top"
                />
              </div>
            </ClipReveal>
          </div>

          <div className="flex flex-col justify-center lg:col-span-7">
            <FadeUp>
              <p className="micro-label text-brown-700">Philosophy</p>
              <h2 className="mt-2 font-display text-3xl font-bold uppercase tracking-display text-brown-900 md:text-4xl">
                Quiet Confidence in Every Seam
              </h2>

              <div className="mt-6 space-y-4 text-base leading-relaxed text-brown-700">
                <p>
                  Comfort is not a secondary detail—it is the reason you reach for the same tee every morning. At AARAM, we focus strictly on essential silhouettes that do their job well: heavyweight combed cotton T-shirts and structured everyday caps.
                </p>
                <p>
                  Every piece is cut with balanced unisex proportions in muted, wearable earth tones so items pair cleanly across seasons without chasing short-lived trends.
                </p>
              </div>

              <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div className="relative overflow-hidden rounded-card border border-sand-300 bg-cream-white p-6">
                  <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-terracotta-500" />
                  <span className="font-display text-3xl font-bold text-terracotta-500">01</span>
                  <h3 className="mt-4 font-display text-lg font-bold text-brown-900">
                    Combed Cotton First
                  </h3>
                  <p className="mt-2 text-sm text-brown-700">
                    210 to 240 GSM fabrics tested for soft touch, clean structure, and breathable all-day wear.
                  </p>
                </div>

                <div className="relative overflow-hidden rounded-card border border-sand-300 bg-cream-white p-6">
                  <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-teal-600" />
                  <span className="font-display text-3xl font-bold text-teal-600">02</span>
                  <h3 className="mt-4 font-display text-lg font-bold text-brown-900">
                    Honest Pricing
                  </h3>
                  <p className="mt-2 text-sm text-brown-700">
                    Direct-to-wearer pricing from ₹499 to ₹899 without inflated seasonal retail layers.
                  </p>
                </div>
              </div>

              <div className="mt-10 flex flex-wrap gap-3">
                <Button to="/shop" variant="terracotta">
                  Explore Collection
                </Button>
                <Button to="/contact" variant="teal">
                  Contact Us
                </Button>
              </div>
            </FadeUp>
          </div>
        </div>
      </section>
    </div>
  );
}
