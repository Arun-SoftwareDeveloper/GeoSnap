import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Terms of Service',
  description: 'Terms of Service for using GeoSnap mobile applications and website.',
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-16 text-slate-300 sm:px-6 lg:px-8">
      <div>
        <h1 className="text-4xl font-extrabold tracking-tight text-white">Terms of Service</h1>
        <p className="mt-2 text-sm text-slate-400">Last Updated: 2026-12-12</p>
      </div>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-white">1. Acceptance of Terms</h2>
        <p className="text-sm leading-relaxed">
          By downloading or using GeoSnap, you agree to these Terms of Service. You retain full
          ownership and copyright of all photographs and metadata you capture.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-white">2. GPS Accuracy &amp; Field Disclaimer</h2>
        <p className="text-sm leading-relaxed">
          GPS accuracy depends on device hardware, satellite visibility, atmospheric conditions, and
          local interference. GeoSnap displays honest accuracy indicators (Fresh, Approximate,
          Stale, Unavailable) to help you assess reliability, but cannot guarantee physical
          positioning precision in obstructed environments.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-white">3. Acceptable Use</h2>
        <p className="text-sm leading-relaxed">
          You agree not to redistribute modified or unsigned binaries pretending to be official
          GeoSnap releases, and to comply with applicable local privacy and photography laws.
        </p>
      </section>
    </div>
  );
}
