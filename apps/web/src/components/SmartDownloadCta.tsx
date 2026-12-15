'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Apple,
  ArrowRight,
  CheckCircle2,
  Download,
  FileArchive,
  Info,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';

export type DetectedOs = 'android' | 'ios' | 'desktop';
export type TargetPlatform = 'android' | 'ios';

interface OsInfo {
  os: DetectedOs;
  label: string;
}

const ANDROID_APK_URL =
  'https://github.com/Arun-SoftwareDeveloper/GeoSnap/releases/download/latest-dev/geosnap.apk';
const ANDROID_ZIP_URL =
  'https://github.com/Arun-SoftwareDeveloper/GeoSnap/releases/download/latest-dev/geosnap-android-latest.zip';
const RELEASES_URL = 'https://github.com/Arun-SoftwareDeveloper/GeoSnap/releases';

function detectVisitorOs(): OsInfo {
  if (typeof navigator === 'undefined') {
    return { os: 'desktop', label: 'Detecting device...' };
  }
  const ua = navigator.userAgent || '';
  const androidMatch = ua.match(/Android\s+([0-9.]+)/i);
  if (androidMatch) {
    return { os: 'android', label: `Android ${androidMatch[1]}` };
  }
  if (/Android/i.test(ua)) {
    return { os: 'android', label: 'Android' };
  }
  const iosMatch = ua.match(/OS\s+([0-9_]+)\s+like\s+Mac\s+OS\s+X/i);
  if (/iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) {
    const ver = iosMatch?.[1] ? ` ${iosMatch[1].replace(/_/g, '.')}` : '';
    return { os: 'ios', label: `iOS${ver}` };
  }
  if (/Windows/i.test(ua)) return { os: 'desktop', label: 'Windows Desktop' };
  if (/Mac/i.test(ua)) return { os: 'desktop', label: 'macOS Desktop' };
  if (/Linux/i.test(ua)) return { os: 'desktop', label: 'Linux Desktop' };
  return { os: 'desktop', label: 'Web Browser' };
}

export function SmartDownloadCta({
  variant = 'hero',
}: {
  variant?: 'hero' | 'full';
}) {
  const [osInfo, setOsInfo] = useState<OsInfo>({ os: 'desktop', label: 'Detecting device...' });
  const [selectedPlatform, setSelectedPlatform] = useState<TargetPlatform>('android');
  const [downloadStarted, setDownloadStarted] = useState(false);
  const [showIosNotice, setShowIosNotice] = useState(false);

  useEffect(() => {
    const detected = detectVisitorOs();
    setOsInfo(detected);
    if (detected.os === 'ios') {
      setSelectedPlatform('ios');
    } else {
      setSelectedPlatform('android');
    }
  }, []);

  const handlePrimaryDownload = () => {
    if (selectedPlatform === 'android') {
      setShowIosNotice(false);
      setDownloadStarted(true);
      const anchor = document.createElement('a');
      anchor.href = ANDROID_APK_URL;
      anchor.download = 'geosnap.apk';
      anchor.rel = 'noopener noreferrer';
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
    } else {
      setDownloadStarted(false);
      setShowIosNotice(true);
    }
  };

  return (
    <div className={variant === 'full' ? 'w-full rounded-2xl border border-slate-700/80 bg-surface p-6 sm:p-8' : 'space-y-4'}>
      {/* Detected OS + Platform Switcher */}
      <div className="flex flex-wrap items-center gap-2.5">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3 py-1 text-xs font-medium text-emerald-200">
          <Smartphone className="h-3.5 w-3.5" />
          Detected: {osInfo.label}
        </span>

        <div
          className="inline-flex rounded-xl border border-slate-700/80 bg-canvas/90 p-1"
          role="group"
          aria-label="Choose mobile platform"
        >
          <button
            type="button"
            onClick={() => {
              setSelectedPlatform('android');
              setShowIosNotice(false);
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
              selectedPlatform === 'android'
                ? 'bg-brand text-canvas shadow-sm'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Smartphone className="h-3.5 w-3.5" />
            Android APK
          </button>
          <button
            type="button"
            onClick={() => {
              setSelectedPlatform('ios');
              setDownloadStarted(false);
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
              selectedPlatform === 'ios'
                ? 'bg-brand text-canvas shadow-sm'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Apple className="h-3.5 w-3.5" />
            iOS / iPadOS
          </button>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center gap-3 pt-2">
        <motion.button
          type="button"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handlePrimaryDownload}
          className="inline-flex items-center gap-2.5 rounded-xl bg-brand px-6 py-3.5 text-sm font-bold text-canvas shadow-lg shadow-brand/25 transition-colors hover:bg-brand-hover"
        >
          {selectedPlatform === 'android' ? (
            <>
              <Download className="h-4 w-4" />
              Download GeoSnap APK (Android)
            </>
          ) : (
            <>
              <Apple className="h-4 w-4" />
              View iOS &amp; TestFlight Status
            </>
          )}
        </motion.button>

        {selectedPlatform === 'android' ? (
          <a
            href={ANDROID_ZIP_URL}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-surface px-4 py-3.5 text-sm font-medium text-slate-200 transition-colors hover:border-slate-500 hover:text-white"
          >
            <FileArchive className="h-4 w-4 text-brand" />
            ZIP Archive
          </a>
        ) : null}

        {variant === 'hero' ? (
          <Link
            href="/features"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-surface px-5 py-3.5 text-sm font-semibold text-slate-200 transition-colors hover:border-slate-500 hover:text-white"
          >
            Explore Features
            <ArrowRight className="h-4 w-4" />
          </Link>
        ) : null}
      </div>

      {/* Feedback Panels */}
      <AnimatePresence mode="wait">
        {downloadStarted && selectedPlatform === 'android' ? (
          <motion.div
            key="android-dl"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs text-emerald-100"
          >
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              <div className="space-y-1">
                <p className="font-semibold text-white">
                  Downloading <span className="font-mono">geosnap.apk</span> (arm64-v8a)
                </p>
                <p className="text-emerald-200/90">
                  If your browser asks for permission, allow &ldquo;Install unknown apps&rdquo; for your
                  browser or Files app. Need the compressed bundle?{' '}
                  <a href={ANDROID_ZIP_URL} className="underline hover:text-white">
                    Download ZIP
                  </a>{' '}
                  or view{' '}
                  <a href={RELEASES_URL} target="_blank" rel="noreferrer" className="underline hover:text-white">
                    SHA-256 Checksums
                  </a>.
                </p>
              </div>
            </div>
          </motion.div>
        ) : null}

        {showIosNotice && selectedPlatform === 'ios' ? (
          <motion.div
            key="ios-notice"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="rounded-xl border border-sky-500/30 bg-sky-500/10 p-4 text-xs text-sky-100"
          >
            <div className="flex items-start gap-2.5">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
              <div className="space-y-1.5">
                <p className="font-semibold text-white">
                  GeoSnap for iOS &amp; iPadOS (App Store / TestFlight)
                </p>
                <p className="text-sky-200/90 leading-relaxed">
                  GeoSnap&apos;s Core Location &amp; AVFoundation architecture is ready for iPhone and iPad.
                  Apple restricts direct sideloading outside TestFlight and the App Store — we never
                  distribute unverified `.ipa` files.
                </p>
                <div className="flex flex-wrap gap-3 pt-1">
                  <Link
                    href="/contact"
                    className="inline-flex items-center gap-1 font-semibold text-sky-300 underline hover:text-white"
                  >
                    Request TestFlight Access
                  </Link>
                  <a
                    href={RELEASES_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-sky-300 underline hover:text-white"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    View Release Roadmap
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
