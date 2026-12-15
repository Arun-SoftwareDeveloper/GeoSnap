import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  Compass,
  Download,
  FileCheck2,
  FolderKanban,
  Lock,
  Sliders,
} from 'lucide-react';
import { FadeInUp, HoverLiftCard } from '@/components/HomeAnimations';

export const metadata: Metadata = {
  title: 'Features',
  description:
    'Explore GeoSnap camera controls, GPS integrity states, 2-column watermark designer, EXIF metadata, and local gallery.',
};

const FEATURE_GROUPS = [
  {
    badge: 'CameraX & AVFoundation',
    icon: Camera,
    title: 'Pro Camera Controls',
    items: [
      'Front & rear lens flip with hardware-clamped Zoom and Exposure (EV) controls',
      'Flash modes (Auto / On / Off), 3x3 composition grid, and 0s / 3s / 5s / 10s timer',
      'Auto-return to live camera after saving with safe interruption recovery',
    ],
  },
  {
    badge: 'Fused Location',
    icon: Compass,
    title: 'GPS & Orientation Telemetry',
    items: [
      'Latitude, Longitude, Altitude, Compass Bearing, and Horizontal Accuracy (meters)',
      'Honest Fresh, Approximate, Stale, and Unavailable integrity indicators',
      'Offline-ready coordinate capture with native reverse geocoding when online',
    ],
  },
  {
    badge: '2-Column Stamp',
    icon: Sliders,
    title: 'Watermark Designer',
    items: [
      '6 built-in templates: Construction, Inspection, Real Estate, Delivery, Travel, Minimal',
      '2-column layout with mini-map tile, city headline, address, coordinates, and GMT time',
      'Optional custom title toggle (disabled by default) plus opacity & overlay controls',
    ],
  },
  {
    badge: 'JPEG + EXIF',
    icon: FileCheck2,
    title: 'Non-Destructive Image Pipeline',
    items: [
      'Composites crisp GPS watermark directly onto full-resolution JPEG pixels',
      'Writes standard EXIF GPSLatitude, GPSLongitude, GPSAltitude, and DateTimeOriginal',
      'Atomic file writes and upright EXIF orientation handling prevent corrupt saves',
    ],
  },
  {
    badge: 'Persistent Storage',
    icon: FolderKanban,
    title: 'Local Gallery & Projects',
    items: [
      'Permanent AsyncStorage gallery & MediaStore Pictures/GeoSnap export',
      'Filter by city, radius, date range, GPS availability, and project collections',
      'One-tap native Share via FileProvider URI to WhatsApp, Gmail, and reports',
    ],
  },
  {
    badge: '13 Languages & Security',
    icon: Lock,
    title: 'Localization & Privacy',
    items: [
      '13 Indian languages including Hindi, Tamil, Telugu, Urdu (RTL), and English (India)',
      'Light, Dark, and System Default themes with zero-flash startup',
      'Local-only storage by default; progressive permissions keep the app usable',
    ],
  },
];

export default function FeaturesPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <FadeInUp immediate>
        <div className="max-w-3xl space-y-2.5">
          <span className="inline-flex items-center rounded-full border border-brand/30 bg-brand/10 px-3 py-1 text-xs font-semibold text-brand">
            Platform Capabilities
          </span>
          <h1 className="text-4xl font-extrabold tracking-tight text-white">Features</h1>
          <p className="text-base leading-relaxed text-slate-300 sm:text-lg">
            Every capability in GeoSnap is engineered for reliable field documentation, photographic
            clarity, and strict user privacy.
          </p>
        </div>
      </FadeInUp>

      <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {FEATURE_GROUPS.map((group, idx) => {
          const Icon = group.icon;
          return (
            <FadeInUp key={group.title} delay={idx * 0.05}>
              <HoverLiftCard className="flex h-full flex-col rounded-2xl border border-slate-700/80 bg-surface p-6 shadow-lg shadow-black/20 transition-colors hover:border-brand/50">
                <div className="mb-4 flex items-center justify-between gap-2">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand/15 text-brand">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="rounded-full border border-slate-700 bg-canvas px-2.5 py-0.5 text-[11px] font-semibold text-slate-300">
                    {group.badge}
                  </span>
                </div>
                <h2 className="text-lg font-bold text-white">{group.title}</h2>
                <ul className="mt-4 space-y-3 text-sm leading-relaxed text-slate-300">
                  {group.items.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </HoverLiftCard>
            </FadeInUp>
          );
        })}
      </div>

      {/* Bottom CTA Strip */}
      <FadeInUp delay={0.1}>
        <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-2xl border border-brand/30 bg-gradient-to-r from-surface via-surface to-[#122C42] p-6 sm:flex-row sm:items-center sm:p-8">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-white">Ready to test GeoSnap in the field?</h2>
            <p className="text-sm text-slate-300">
              Download the standalone Android APK or explore our built-in watermark templates.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/download"
              className="inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-bold text-canvas transition-colors hover:bg-brand-hover"
            >
              <Download className="h-4 w-4" />
              Download APK
            </Link>
            <Link
              href="/templates"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-600 bg-canvas px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:border-slate-400"
            >
              View Templates
              <ArrowRight className="h-4 w-4 text-brand" />
            </Link>
          </div>
        </div>
      </FadeInUp>
    </div>
  );
}
