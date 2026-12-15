import {
  Camera,
  ShieldCheck,
  MapPin,
  Layers,
  Lock,
  Smartphone,
  CheckCircle2,
  Compass,
  FileCheck2,
} from 'lucide-react';
import { LiveWatermarkPreview } from '@/components/LiveWatermarkPreview';
import { SmartDownloadCta } from '@/components/SmartDownloadCta';
import { FadeInUp, HoverLiftCard } from '@/components/HomeAnimations';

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
      <section className="relative overflow-hidden border-b border-slate-800/80 pt-8 pb-14 sm:pt-10 sm:pb-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-6">
              <FadeInUp immediate>
                <div className="inline-flex items-center gap-2 rounded-full border border-brand/30 bg-brand/10 px-3.5 py-1 text-[11px] font-semibold text-brand sm:text-xs">
                  <span>Android &amp; iOS &bull; 13 Indian Languages</span>
                </div>
              </FadeInUp>

              <FadeInUp immediate delay={0.04}>
                <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
                  Capture the moment.{' '}
                  <span className="text-brand">Prove the place.</span>
                </h1>
              </FadeInUp>

              <FadeInUp immediate delay={0.08}>
                <p className="max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
                  Built for site engineers, property inspectors, delivery teams, and travellers.
                  GeoSnap locks onto real device GPS, resolves your street address, and burns a
                  tamper-evident location card + EXIF coordinates straight into every photograph.
                </p>
              </FadeInUp>

              <FadeInUp immediate delay={0.12}>
                <SmartDownloadCta variant="hero" />
              </FadeInUp>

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
              <div className="overflow-hidden rounded-2xl border border-slate-700/80 bg-surface shadow-2xl shadow-black/40">
                <img
                  src="/images/geosnap-hero-showcase.jpg"
                  alt="GeoSnap Android smartphone capturing an engineering site photo with 2-column GPS watermark card"
                  className="aspect-[16/10] w-full object-cover"
                />
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-700/80 bg-canvas/90 px-4 py-3 text-xs">
                  <span className="font-semibold text-white">
                    Live CameraX Preview + Embedded JPEG Watermark
                  </span>
                  <span className="rounded-full border border-brand/40 bg-brand/15 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-brand">
                    EXIF + Pixel Stamp
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive GPS Watermark Explorer */}
      <section className="border-b border-slate-800/80 bg-surface/30 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-5">
              <span className="text-xs font-bold uppercase tracking-wider text-brand">
                Interactive Telemetry Preview
              </span>
              <h2 className="text-3xl font-bold tracking-tight text-white">
                Transparent GPS integrity, never guessed.
              </h2>
              <p className="text-sm leading-relaxed text-slate-300">
                Switch between Fresh, Approximate, Stale, and Unavailable GPS states or preview
                built-in industry templates. GeoSnap stamps exact coordinates, street address,
                mini-map tile, and GMT timestamp into the photograph itself.
              </p>
            </div>
            <div className="lg:col-span-7">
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
            {PILLARS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <FadeInUp key={item.title} delay={idx * 0.05}>
                  <HoverLiftCard className="h-full rounded-2xl border border-slate-800 bg-surface p-6 transition-colors hover:border-brand/50">
                    <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-brand/15 text-brand">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="text-lg font-semibold text-white">{item.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-400">{item.description}</p>
                  </HoverLiftCard>
                </FadeInUp>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3-Step Field Verification Flow */}
      <section className="border-t border-slate-800/80 bg-surface/40 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FadeInUp>
            <div className="max-w-2xl space-y-3">
              <h2 className="text-3xl font-bold tracking-tight text-white">
                How GeoSnap proves every photo in 3 steps
              </h2>
              <p className="text-slate-400">
                From live shutter press to WhatsApp or project export, location details stay attached to the image itself.
              </p>
            </div>
          </FadeInUp>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {[
              {
                step: '01',
                icon: Compass,
                title: 'Acquire Real Device GPS',
                body: 'Fused Location Provider + native Geocoder resolve your live coordinates, accuracy radius, and street address with clear Fresh / Approximate / Stale status.',
              },
              {
                step: '02',
                icon: Camera,
                title: 'Composite Pixel Watermark',
                body: 'GeoSnap draws the 2-column map tile, city headline, address, latitude/longitude, and local GMT timestamp directly onto the JPEG canvas.',
              },
              {
                step: '03',
                icon: FileCheck2,
                title: 'Save & Share Anywhere',
                body: 'Stored permanently in your device gallery with standard EXIF GPS tags so every recipient sees the full proof card on WhatsApp, Gmail, or reports.',
              },
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <FadeInUp key={item.step} delay={idx * 0.08}>
                  <div className="relative h-full rounded-2xl border border-slate-800 bg-canvas p-6">
                    <span className="font-mono text-xs font-bold text-brand">STEP {item.step}</span>
                    <div className="mt-3 mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-brand/15 text-brand">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="text-lg font-semibold text-white">{item.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-400">{item.body}</p>
                  </div>
                </FadeInUp>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
