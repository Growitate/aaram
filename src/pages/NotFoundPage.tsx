import { Button } from '../components/Button';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

export default function NotFoundPage() {
  useDocumentMeta({
    title: 'Page Not Found — AARAM',
    description: 'Return to AARAM storefront.',
  });

  return (
    <div className="flex min-h-[75vh] flex-col items-center justify-center bg-sand-50 px-5 pt-24 text-center">
      <p className="micro-label text-brown-700">404 / Not Found</p>
      <h1 className="mt-3 font-display text-4xl font-bold uppercase tracking-display text-brown-900 md:text-6xl">
        Page Not Found
      </h1>
      <p className="mt-3 max-w-md text-sm text-brown-700">
        The page you requested does not exist. Return home or browse our T-shirts and caps.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button to="/" variant="dark">
          Back Home
        </Button>
        <Button to="/shop" variant="light" className="border border-sand-300">
          Shop All
        </Button>
      </div>
    </div>
  );
}
