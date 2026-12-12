import Link from 'next/link';
import {
  Camera,
  ShieldCheck,
  MapPin,
  Layers,
  Lock,
  Smartphone,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import { LiveWatermarkPreview } from '@/components/LiveWatermarkPreview';

const PILLARS = [
  {
    icon: MapPin,
    title: 'Honest GPS Integrity',
    description:
      'Explicitly distinguishes Fresh, Approximate, Stale, and Unavailable fixes. Never labels an inaccurate location as verified.',
  },
  {
    icon: Lock,
    title: 'Privacy-First by Default',
    description:
      'All photos and coordinates stay locally on your device. Zero silent uploads, zero ad SDKs, and optional cloud backup only with explicit consent.',
  },
  {
    icon: Camera,
    title: 'Full-Resolution & EXIF',
    description:
      'Captures high-resolution photographs via CameraX & AVFoundation, preserving original unwatermarked files and standard EXIF GPS tags.',
  },
  {
    icon: Layers,
    title: 'Professional Watermark Designer',
    description:
      'Built-in templates for Construction, Inspection, Real Estate, Delivery, and Travel with custom logos, fonts, compass, and altitude.',
  },
  {
    icon: Smartphone,
    title: 'Phone & Tablet Optimised',
    description:
      'Dedicated landscape camera controls and split-screen gallery/editor layouts for Android tablets and iPads.',
  },
  {
    icon: ShieldCheck,
    title: 'Verified Signed Releases',
    description:
      'Every Android release is digitally signed, checksum-verified with SHA-256, and distributed via official channels and HTTPS.',
  },
];

export default function HomePage() {
  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-800/80 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-brand/30 bg-brand/10 px-3.5 py-1 text-xs font-semibold text-brand">
                <span>Android &amp; iOS GPS Camera Platform</span>
              </div>

              <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
                Capture the moment.{' '}
                <span className="text-brand">Prove the place.</span>
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
                GeoSnap is an enterprise-grade, privacy-first GPS camera for field engineers,
                inspectors, real estate teams, delivery drivers, and travellers. High-resolution
                photography with honest location telemetry and customisable visual watermarks.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  href="/download"
                  className="inline-flex items-center gap-2 rounded-xl bg-brand px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-brand/20 transition-colors hover:bg-brand-hover"
                >
                  Download for Android &amp; iOS
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/features"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-surface px-6 py-3.5 text-sm font-semibold text-slate-200 transition-colors hover:border-slate-500 hover:text-white"
                >
                  Explore Features
                </Link>
              </div>

              <div className="flex flex-wrap gap-x-6 gap-y-2 pt-2 text-xs text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  100% Offline-Capable
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  No Ads or Trackers
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  Core Camera Always Free
                </span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <LiveWatermarkPreview />
            </div>
          </div>
        </div>
      </section>

      {/* Core Pillars */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-3">
            <h2 className="text-3xl font-bold tracking-tight text-white">
              Built for real fieldwork, not ad-supported clones.
            </h2>
            <p className="text-slate-400">
              Every module in GeoSnap prioritises security, location honesty, and non-destructive
              image quality.
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {PILLARS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-slate-800 bg-surface p-6 transition-colors hover:border-slate-700"
                >
                  <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-brand/15 text-brand">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-lg font-semibold text-white">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">{item.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
