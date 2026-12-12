import type { Metadata } from 'next';
import { Camera, Compass, FileCheck2, FolderKanban, Lock, Sliders } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Features',
  description: 'Explore GeoSnap camera controls, GPS integrity states, watermark designer, EXIF metadata, and local gallery.',
};

const FEATURE_GROUPS = [
  {
    icon: Camera,
    title: 'Pro Camera Controls',
    items: [
      'Front & rear lens switching with CameraX (Android) and AVFoundation (iOS)',
      'Flash (Auto / On / Off / Torch), pinch & slider zoom, tap-to-focus, exposure compensation',
      'Resolution presets without forced compression, plus interruption recovery',
    ],
  },
  {
    icon: Compass,
    title: 'GPS & Orientation Telemetry',
    items: [
      'Latitude, Longitude (DD, DMS), Altitude, Compass Bearing, and Horizontal Accuracy (meters)',
      'Explicit Fresh, Approximate, Stale, and Unavailable integrity indicators',
      'Offline-ready coordinate capture with optional reverse geocoding when online',
    ],
  },
  {
    icon: Sliders,
    title: 'Watermark Designer',
    items: [
      '6 built-in templates: Construction, Inspection, Real Estate, Delivery, Travel, Minimal',
      'Custom text, company name, logo upload, font family, opacity, and alignment',
      'Toggleable map thumbnail style, date/timezone format, altitude, compass, and weather',
    ],
  },
  {
    icon: FileCheck2,
    title: 'Non-Destructive Image & EXIF Pipeline',
    items: [
      'Preserves original unwatermarked high-resolution JPEG alongside watermarked export',
      'Embeds standard EXIF GPSLatitude, GPSLongitude, GPSAltitude, GPSImgDirection, and DateTimeOriginal',
      'Atomic file writes to prevent corrupt saves during low battery or interruptions',
    ],
  },
  {
    icon: FolderKanban,
    title: 'Local Gallery & Project Collections',
    items: [
      'SQLite-backed local gallery with date, city/location, and project filters',
      'Interactive map view, full metadata inspector, and batch share/export',
      'Tablet split-screen inspector for rapid field review',
    ],
  },
  {
    icon: Lock,
    title: 'Security & Privacy Architecture',
    items: [
      'Local-only storage by default; zero silent coordinate or photo uploads',
      'Android Keystore and iOS Keychain for sensitive local secrets',
      'Progressive permissions — app stays usable even if optional permissions are declined',
    ],
  },
];

export default function FeaturesPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="max-w-3xl space-y-3">
        <h1 className="text-4xl font-extrabold tracking-tight text-white">Features</h1>
        <p className="text-lg text-slate-300">
          Every capability in GeoSnap is engineered for reliable field documentation, photographic
          clarity, and strict user privacy.
        </p>
      </div>

      <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {FEATURE_GROUPS.map((group) => {
          const Icon = group.icon;
          return (
            <div key={group.title} className="rounded-2xl border border-slate-800 bg-surface p-6">
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-brand/15 text-brand">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="text-lg font-semibold text-white">{group.title}</h2>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
                {group.items.map((item) => (
                  <li key={item} className="flex gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
}
