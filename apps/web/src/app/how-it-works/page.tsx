import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'How It Works',
  description: 'Understand GeoSnap’s progressive permissions, GPS integrity evaluation, and non-destructive capture pipeline.',
};

const STEPS = [
  {
    step: '01',
    title: 'Progressive Permissions',
    detail:
      'GeoSnap explains why Camera and Location access are needed before prompting. If you decline Location, you can still take photos—GeoSnap honestly marks them as Location Unavailable.',
  },
  {
    step: '02',
    title: 'Live GPS Integrity Evaluation',
    detail:
      'Fused Location Provider (Android) and Core Location (iOS) stream coordinates and horizontal accuracy. Fixes <= 25m and <= 15s old are marked Fresh; wider or older fixes are clearly labelled Approximate or Stale.',
  },
  {
    step: '03',
    title: 'Non-Destructive Capture & EXIF',
    detail:
      'When you tap the shutter, GeoSnap captures the full-resolution frame, writes standard EXIF GPS metadata, optionally preserves the clean original, and composites your chosen watermark template.',
  },
  {
    step: '04',
    title: 'Local Gallery, Map & Export',
    detail:
      'Photos are indexed in an encrypted-ready local SQLite database. Filter by date, city, or project collection, inspect coordinates on a map, and export or share when you choose.',
  },
];

export default function HowItWorksPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="space-y-3">
        <h1 className="text-4xl font-extrabold tracking-tight text-white">How GeoSnap Works</h1>
        <p className="text-lg text-slate-300">
          From shutter press to verified local archive in four transparent steps.
        </p>
      </div>

      <div className="mt-12 space-y-6">
        {STEPS.map((s) => (
          <div
            key={s.step}
            className="flex flex-col gap-4 rounded-2xl border border-slate-800 bg-surface p-6 sm:flex-row sm:items-start"
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand/15 font-mono text-lg font-bold text-brand">
              {s.step}
            </div>
            <div>
              <h2 className="text-xl font-semibold text-white">{s.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">{s.detail}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
