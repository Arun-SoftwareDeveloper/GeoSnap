import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Use Cases',
  description: 'How construction, real estate, field service, delivery, surveying, and travel teams use GeoSnap.',
};

const USE_CASES = [
  {
    sector: 'Construction & Engineering',
    summary: 'Document concrete pours, rebar inspections, and site milestones with altitude, compass bearing, and ISO timestamps.',
  },
  {
    sector: 'Real Estate & Property Management',
    summary: 'Capture clean exterior appraisals and move-in/move-out condition reports with company branding and street addresses.',
  },
  {
    sector: 'Field Service & Utilities',
    summary: 'Record equipment repairs, meter readings, and pole/tower audits offline in remote zones without losing GPS precision.',
  },
  {
    sector: 'Delivery & Logistics',
    summary: 'Fast, low-friction proof of delivery with clear address, timestamp, and accuracy badge.',
  },
  {
    sector: 'Surveying & Environmental',
    summary: 'Log terrain samples and boundary markers with DMS/DD coordinates, compass azimuth, and preserved raw originals.',
  },
  {
    sector: 'Travel & Outdoor Documentation',
    summary: 'Preserve full-resolution travel photography with subtle terrain watermarks and zero ads or cloud lock-in.',
  },
];

export default function UseCasesPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="max-w-3xl space-y-3">
        <h1 className="text-4xl font-extrabold tracking-tight text-white">Use Cases</h1>
        <p className="text-lg text-slate-300">
          Designed for professionals who need verifiable visual proof and travellers who value
          privacy.
        </p>
      </div>

      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {USE_CASES.map((uc) => (
          <div key={uc.sector} className="rounded-2xl border border-slate-800 bg-surface p-6">
            <h2 className="text-lg font-semibold text-white">{uc.sector}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">{uc.summary}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
