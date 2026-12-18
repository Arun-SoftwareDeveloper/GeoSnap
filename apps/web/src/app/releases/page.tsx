import type { Metadata } from 'next';
import Link from 'next/link';
import { getAllReleasesForPlatform } from '@/lib/releases';
import {
  Apple,
  CheckCircle2,
  Download,
  FileArchive,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';

export const metadata: Metadata = {
  title: 'Release Notes',
  description: 'GeoSnap version history, SHA-256 checksums, and release notes for Android and iOS.',
};

export const dynamic = 'force-dynamic';

const LATEST_DEV_HIGHLIGHTS = [
  '2-column GeoSnap GPS watermark compositing burned directly into captured JPEGs (mini-map tile + address + coordinates + GMT timestamp + GeoSnap badge).',
  'Native Kotlin CameraX + FusedLocationProvider + Geocoder integration with indoor Wi-Fi/cell fallback and honest Fresh / Approximate / Stale / Unavailable GPS status.',
  'Reliable runtime Camera & Location permission detection on Hermes/Android with automatic refresh when returning from device Settings.',
  'Vector camera controls (Flash, hardware-clamped Zoom & Exposure EV, Front/Rear Flip, 3x3 Grid, 0s/3s/5s/10s Timer) and auto-return to camera after saving.',
  'Permanent local gallery & project persistence via AsyncStorage and MediaStore Pictures/GeoSnap export + FileProvider sharing.',
  '13 Indian languages (Hindi, Tamil, Telugu, Kannada, Malayalam, Bengali, Marathi, Gujarati, Punjabi, Odia, Urdu RTL, Assamese, English India) + Light/Dark/System themes.',
];

export default async function ReleasesPage() {
  const [android, ios] = await Promise.all([
    getAllReleasesForPlatform('android'),
    getAllReleasesForPlatform('ios'),
  ]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <div className="space-y-2">
        <span className="inline-flex items-center rounded-full border border-brand/30 bg-brand/10 px-3 py-1 text-xs font-semibold text-brand">
          Changelog &amp; Checksums
        </span>
        <h1 className="text-4xl font-extrabold tracking-tight text-white">Release Notes</h1>
        <p className="text-base text-slate-300 sm:text-lg">
          Verified build history, SHA-256 checksums, and platform release status for Android and iOS.
        </p>
      </div>

      <div className="mt-8 space-y-8">
        {/* Android Releases */}
        <section className="space-y-4">
          <div className="flex items-center gap-2.5">
            <Smartphone className="h-6 w-6 text-emerald-400" />
            <h2 className="text-2xl font-bold text-white">Android Releases</h2>
          </div>

          {/* Active Standalone Dev Build */}
          <div className="rounded-2xl border border-emerald-500/35 bg-surface p-6 shadow-xl shadow-black/20">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="font-mono text-lg font-bold text-white">
                  geosnap.apk (latest-dev)
                </span>
                <span className="rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3 py-0.5 text-xs font-semibold text-emerald-200">
                  Standalone arm64-v8a &bull; Android 10+
                </span>
              </div>
              <span className="font-mono text-xs text-slate-300">Size: 68.9 MB</span>
            </div>

            <div className="mt-4 rounded-xl border border-slate-700/80 bg-canvas p-3">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                SHA-256 Checksum
              </p>
              <p className="mt-1 break-all font-mono text-xs text-emerald-300">
                0FE617E6AA15A6601F9EC75C29BA4ADA084C38E53D47C66E6F2FB71A62F2985E
              </p>
            </div>

            <h3 className="mt-5 text-xs font-bold uppercase tracking-wider text-slate-300">
              What&apos;s Included
            </h3>
            <ul className="mt-2.5 space-y-2 text-sm text-slate-200">
              {LATEST_DEV_HIGHLIGHTS.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="mt-6 flex flex-wrap gap-3 border-t border-slate-700/70 pt-5">
              <a
                href="https://github.com/Arun-SoftwareDeveloper/GeoSnap/releases/download/latest-dev/geosnap.apk"
                download="geosnap.apk"
                className="inline-flex items-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-xs font-bold text-canvas transition-colors hover:bg-brand-hover"
              >
                <Download className="h-4 w-4" />
                Download geosnap.apk
              </a>
              <a
                href="https://github.com/Arun-SoftwareDeveloper/GeoSnap/releases/download/latest-dev/geosnap-android-latest.zip"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-600 bg-canvas px-4 py-2.5 text-xs font-semibold text-slate-200 transition-colors hover:border-slate-400 hover:text-white"
              >
                <FileArchive className="h-4 w-4 text-brand" />
                Download ZIP Archive
              </a>
            </div>
          </div>

          {android.map((r) => (
            <div key={r.versionCode} className="rounded-xl border border-slate-800 bg-surface p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-lg font-bold text-white">
                  v{r.version} ({r.channel})
                </span>
                <span className="font-mono text-xs text-slate-400">{r.releaseDate}</span>
              </div>
              <ul className="mt-3 space-y-1 text-sm text-slate-300">
                {r.releaseNotes.map((n) => (
                  <li key={n}>&bull; {n}</li>
                ))}
              </ul>
            </div>
          ))}
        </section>

        {/* iOS Releases */}
        <section className="space-y-4">
          <div className="flex items-center gap-2.5">
            <Apple className="h-6 w-6 text-brand" />
            <h2 className="text-2xl font-bold text-white">iOS &amp; iPadOS Releases</h2>
          </div>

          {ios.length === 0 ? (
            <div className="rounded-2xl border border-slate-700/80 bg-surface p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-base font-bold text-white">
                  App Store &amp; TestFlight (Upcoming)
                </span>
                <span className="rounded-full border border-sky-400/30 bg-sky-500/15 px-3 py-0.5 text-xs font-semibold text-sky-200">
                  Architected for iOS 15.0+
                </span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                GeoSnap for iPhone and iPad is architected with Core Location, AVFoundation, and iOS
                Keychain protection. Public builds will appear here once TestFlight and App Store
                review are complete.
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-700/70 pt-4 text-xs text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-brand" />
                  Official Apple distribution channels only
                </span>
                <Link href="/contact" className="font-semibold text-brand hover:underline">
                  Request TestFlight notification &rarr;
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {ios.map((r) => (
                <div key={r.versionCode} className="rounded-xl border border-slate-800 bg-surface p-5">
                  <span className="font-mono text-lg font-bold text-white">v{r.version}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
