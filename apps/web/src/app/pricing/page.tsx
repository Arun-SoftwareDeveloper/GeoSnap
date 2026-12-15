import type { Metadata } from 'next';
import Link from 'next/link';
import { CheckCircle2 } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Pricing',
  description: 'Transparent GeoSnap pricing for individuals, field professionals, and enterprise teams. Core GPS camera features are always free.',
};

const TIERS = [
  {
    name: 'Free',
    price: '$0',
    period: 'Forever',
    description: 'Essential GPS photography and local documentation without ads.',
    features: [
      'Full-resolution in-app camera',
      'Live GPS accuracy & integrity badges',
      'Standard watermark templates',
      'Local gallery & EXIF GPS metadata',
      '100% offline capture',
    ],
    cta: 'Download Free',
    href: '/download',
    highlighted: false,
  },
  {
    name: 'Pro',
    price: 'Planned',
    period: 'Via Google Play / App Store',
    description: 'Advanced branding, batch workflows, and structured PDF reporting.',
    features: [
      'Custom company logos & watermark designer',
      'Batch export & location-stripped sharing',
      'Structured PDF field reports',
      'Priority support',
    ],
    cta: 'View Download Status',
    href: '/download',
    highlighted: true,
  },
  {
    name: 'Business',
    price: 'Custom',
    period: 'Per organisation',
    description: 'Standardized templates, project collections, and team administration.',
    features: [
      'Shared organisation watermark templates',
      'Project-wise team reporting',
      'Optional encrypted cloud backup',
      'Role-based access control',
    ],
    cta: 'Contact Sales',
    href: '/contact',
    highlighted: false,
  },
];

export default function PricingPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <div className="max-w-3xl space-y-2.5">
        <span className="inline-flex items-center rounded-full border border-brand/30 bg-brand/10 px-3 py-1 text-xs font-semibold text-brand">
          Transparent Plans
        </span>
        <h1 className="text-4xl font-extrabold tracking-tight text-white">Pricing</h1>
        <p className="text-lg text-slate-300">
          Essential camera, GPS, and local gallery features are never locked behind a mandatory
          subscription.
        </p>
      </div>

      <div className="mt-12 grid gap-8 lg:grid-cols-3">
        {TIERS.map((tier) => (
          <div
            key={tier.name}
            className={`flex flex-col justify-between rounded-2xl border p-8 ${
              tier.highlighted
                ? 'border-brand bg-surface shadow-xl shadow-brand/10'
                : 'border-slate-800 bg-surface'
            }`}
          >
            <div>
              <h2 className="text-xl font-bold text-white">{tier.name}</h2>
              <div className="mt-4 flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-white">{tier.price}</span>
                <span className="text-xs text-slate-400">{tier.period}</span>
              </div>
              <p className="mt-3 text-sm text-slate-300">{tier.description}</p>
              <ul className="mt-6 space-y-3 text-sm text-slate-300">
                {tier.features.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Link
              href={tier.href}
              className={`mt-8 inline-flex items-center justify-center rounded-xl px-5 py-3 text-sm font-bold transition-colors ${
                tier.highlighted
                  ? 'bg-brand text-canvas hover:bg-brand-hover'
                  : 'border border-slate-700 bg-canvas text-white hover:border-slate-500'
              }`}
            >
              {tier.cta}
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
