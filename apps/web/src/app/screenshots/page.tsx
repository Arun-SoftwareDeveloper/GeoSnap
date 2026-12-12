import type { Metadata } from 'next';
import { LiveWatermarkPreview } from '@/components/LiveWatermarkPreview';

export const metadata: Metadata = {
  title: 'Product Screenshots',
  description: 'Preview GeoSnap camera viewfinder, watermark designer, and tablet-optimised layouts.',
};

export default function ScreenshotsPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="max-w-3xl space-y-3">
        <h1 className="text-4xl font-extrabold tracking-tight text-white">Product Previews</h1>
        <p className="text-lg text-slate-300">
          Interactive preview of GeoSnap&apos;s live camera telemetry bar and watermark overlay
          engine. Device screenshots from physical Android &amp; iOS builds will be published
          alongside the v1.0.0 release.
        </p>
      </div>

      <div className="mt-10">
        <LiveWatermarkPreview />
      </div>
    </div>
  );
}
