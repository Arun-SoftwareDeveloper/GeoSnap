import type { Metadata } from 'next';
import {
  Building2,
  Compass,
  HardHat,
  Mountain,
  PackageCheck,
  Wrench,
} from 'lucide-react';
import { FadeInUp, HoverLiftCard } from '@/components/HomeAnimations';

export const metadata: Metadata = {
  title: 'Use Cases',
  description:
    'How construction, real estate, field service, delivery, surveying, and travel teams use GeoSnap.',
};

const USE_CASES = [
  {
    badge: 'Site Logs',
    icon: HardHat,
    sector: 'Construction & Engineering',
    summary:
      'Document concrete pours, rebar inspections, and site milestones with altitude, compass bearing, and local GMT timestamps.',
  },
  {
    badge: 'Appraisals',
    icon: Building2,
    sector: 'Real Estate & Property',
    summary:
      'Capture clean exterior appraisals and move-in/move-out condition reports with company branding and street addresses.',
  },
  {
    badge: 'Offline Audits',
    icon: Wrench,
    sector: 'Field Service & Utilities',
    summary:
      'Record equipment repairs, meter readings, and pole/tower audits offline in remote zones without losing GPS precision.',
  },
  {
    badge: 'Proof of Delivery',
    icon: PackageCheck,
    sector: 'Delivery & Logistics',
    summary:
      'Fast, low-friction proof of delivery with clear address, timestamp, and accuracy badge ready to share on WhatsApp.',
  },
  {
    badge: 'Geo Telemetry',
    icon: Compass,
    sector: 'Surveying & Environmental',
    summary:
      'Log terrain samples and boundary markers with coordinates, compass azimuth, and preserved raw originals.',
  },
  {
    badge: 'Zero Ads',
    icon: Mountain,
    sector: 'Travel & Outdoor',
    summary:
      'Preserve full-resolution travel photography with clean 2-column location cards and zero ads or cloud lock-in.',
  },
];

export default function UseCasesPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <FadeInUp immediate>
        <div className="max-w-3xl space-y-2.5">
          <span className="inline-flex items-center rounded-full border border-brand/30 bg-brand/10 px-3 py-1 text-xs font-semibold text-brand">
            Industry Workflows
          </span>
          <h1 className="text-4xl font-extrabold tracking-tight text-white">Use Cases</h1>
          <p className="text-base leading-relaxed text-slate-300 sm:text-lg">
            Designed for professionals who need verifiable visual proof and travellers who value
            privacy.
          </p>
        </div>
      </FadeInUp>

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {USE_CASES.map((uc, idx) => {
          const Icon = uc.icon;
          return (
            <FadeInUp key={uc.sector} delay={idx * 0.05}>
              <HoverLiftCard className="flex h-full flex-col rounded-2xl border border-slate-700/80 bg-surface p-6 shadow-lg shadow-black/20 transition-colors hover:border-brand/50">
                <div className="mb-4 flex items-center justify-between gap-2">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand/15 text-brand">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="rounded-full border border-slate-700 bg-canvas px-2.5 py-0.5 text-[11px] font-semibold text-slate-300">
                    {uc.badge}
                  </span>
                </div>
                <h2 className="text-lg font-bold text-white">{uc.sector}</h2>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-300">{uc.summary}</p>
              </HoverLiftCard>
            </FadeInUp>
          );
        })}
      </div>
    </div>
  );
}
