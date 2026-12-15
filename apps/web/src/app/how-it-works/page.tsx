import type { Metadata } from 'next';
import { Camera, Compass, FolderKanban, ShieldCheck } from 'lucide-react';
import { FadeInUp, HoverLiftCard } from '@/components/HomeAnimations';

export const metadata: Metadata = {
  title: 'How It Works',
  description:
    'Understand GeoSnap’s progressive permissions, GPS integrity evaluation, and non-destructive capture pipeline.',
};

const STEPS = [
  {
    step: '01',
    badge: 'Permissions',
    icon: ShieldCheck,
    title: 'Progressive Permissions',
    detail:
      'GeoSnap explains why Camera and Location access are needed before prompting. If you decline Location, you can still take photos — GeoSnap honestly marks them as Location Unavailable.',
  },
  {
    step: '02',
    badge: 'Fused GPS',
    icon: Compass,
    title: 'Live GPS Integrity Evaluation',
    detail:
      'Fused Location Provider (Android) and Core Location (iOS) stream coordinates and horizontal accuracy. Fresh, Approximate, Stale, and Unavailable states keep telemetry transparent.',
  },
  {
    step: '03',
    badge: 'JPEG + EXIF',
    icon: Camera,
    title: 'Non-Destructive Capture & Watermark',
    detail:
      'When you tap the shutter, GeoSnap captures the full-resolution frame, writes standard EXIF GPS tags, and composites the 2-column map + location card straight into the JPEG.',
  },
  {
    step: '04',
    badge: 'Local Archive',
    icon: FolderKanban,
    title: 'Local Gallery, Filters & Share',
    detail:
      'Photos are stored permanently in AsyncStorage and MediaStore Pictures/GeoSnap. Filter by date, city, radius, or project collection, inspect coordinates, and share anywhere.',
  },
];

export default function HowItWorksPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <FadeInUp immediate>
        <div className="max-w-3xl space-y-2.5">
          <span className="inline-flex items-center rounded-full border border-brand/30 bg-brand/10 px-3 py-1 text-xs font-semibold text-brand">
            Capture Architecture
          </span>
          <h1 className="text-4xl font-extrabold tracking-tight text-white">How GeoSnap Works</h1>
          <p className="text-base leading-relaxed text-slate-300 sm:text-lg">
            From shutter press to verified local archive in four transparent steps.
          </p>
        </div>
      </FadeInUp>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        {STEPS.map((s, idx) => {
          const Icon = s.icon;
          return (
            <FadeInUp key={s.step} delay={idx * 0.06}>
              <HoverLiftCard className="flex h-full flex-col rounded-2xl border border-slate-700/80 bg-surface p-6 shadow-lg shadow-black/20 transition-colors hover:border-brand/50">
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand/15 text-brand">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="rounded-full border border-slate-700 bg-canvas px-3 py-0.5 font-mono text-xs font-bold text-brand">
                    STEP {s.step} &bull; {s.badge}
                  </span>
                </div>
                <h2 className="text-lg font-bold text-white">{s.title}</h2>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-300">{s.detail}</p>
              </HoverLiftCard>
            </FadeInUp>
          );
        })}
      </div>
    </div>
  );
}
