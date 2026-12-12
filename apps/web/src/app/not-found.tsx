import Link from 'next/link';

export default function NotFoundPage() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center justify-center px-4 py-24 text-center">
      <p className="font-mono text-sm font-bold text-brand">404</p>
      <h1 className="mt-2 text-3xl font-extrabold text-white">Page Not Found</h1>
      <p className="mt-3 text-sm text-slate-400">
        The page you requested does not exist on GeoSnap.
      </p>
      <Link
        href="/"
        className="mt-6 rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-canvas hover:bg-brand-hover"
      >
        Return Home
      </Link>
    </div>
  );
}
