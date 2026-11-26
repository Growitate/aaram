export function PageLoader() {
  return (
    <div
      className="flex min-h-[70vh] w-full items-center justify-center bg-sand-50"
      role="status"
      aria-label="Loading page"
    >
      <div className="flex flex-col items-center gap-4">
        <img
          src="/images/aaram-logo-full-dark.webp"
          alt="AARAM — Wear Your Comfort"
          width={1167}
          height={713}
          className="h-20 w-auto"
        />
        <span className="h-0.5 w-16 overflow-hidden rounded-full bg-sand-300">
          <span className="block h-full w-1/2 animate-pulse rounded-full bg-camel-500" />
        </span>
      </div>
    </div>
  );
}
