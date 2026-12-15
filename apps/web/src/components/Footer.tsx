import Link from 'next/link';
import { ArrowUpRight, Download, ShieldCheck, Sparkles } from 'lucide-react';

export function Footer() {
  return (
    <footer className="relative border-t border-slate-800/80 bg-[#0D1626]">
      {/* Subtle top teal glow accent */}
      <div className="pointer-events-none h-px w-full bg-gradient-to-r from-transparent via-brand/50 to-transparent" />

      <div className="mx-auto max-w-7xl px-4 pt-12 pb-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          {/* Brand & Quick Actions Column */}
          <div className="space-y-5 lg:col-span-5">
            <Link href="/" className="inline-flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-700/80 bg-surface shadow-md shadow-black/30">
                <img
                  src="/brand/geosnap-symbol.svg"
                  alt="GeoSnap logo"
                  width={28}
                  height={28}
                  className="h-7 w-7"
                />
              </div>
              <div>
                <span className="text-xl font-extrabold tracking-tight text-white">
                  Geo<span className="text-brand">Snap</span>
                </span>
                <p className="text-[11px] font-medium tracking-wide text-slate-300">
                  Capture the moment. Prove the place.
                </p>
              </div>
            </Link>

            <p className="max-w-sm text-sm leading-relaxed text-slate-300">
              Enterprise-grade GPS photography and verifiable field documentation for engineering,
              inspection, real estate, and delivery teams.
            </p>

            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-3 py-1 text-xs font-medium text-emerald-200">
                <ShieldCheck className="h-3.5 w-3.5" />
                Local-only by default
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-brand/35 bg-brand/10 px-3 py-1 text-xs font-medium text-brand">
                <Sparkles className="h-3.5 w-3.5" />
                13 Indian Languages
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/download"
                className="inline-flex items-center gap-2 rounded-xl bg-brand px-4 py-2 text-xs font-bold text-canvas shadow-sm transition-colors hover:bg-brand-hover"
              >
                <Download className="h-3.5 w-3.5" />
                Download APK
              </Link>
              <a
                href="https://github.com/Arun-SoftwareDeveloper/GeoSnap"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-surface/80 px-4 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-slate-500 hover:text-white"
              >
                GitHub Repo
                <ArrowUpRight className="h-3.5 w-3.5 text-brand" />
              </a>
            </div>
          </div>

          {/* Navigation Columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-white">Product</h3>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
                <li><Link href="/features" className="transition-colors hover:text-brand">Features</Link></li>
                <li><Link href="/how-it-works" className="transition-colors hover:text-brand">How It Works</Link></li>
                <li><Link href="/templates" className="transition-colors hover:text-brand">Watermark Templates</Link></li>
                <li><Link href="/use-cases" className="transition-colors hover:text-brand">Use Cases</Link></li>
                <li><Link href="/screenshots" className="transition-colors hover:text-brand">Screenshots</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-white">Distribution</h3>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
                <li><Link href="/download" className="transition-colors hover:text-brand">Download Android &amp; iOS</Link></li>
                <li><Link href="/releases" className="transition-colors hover:text-brand">Release Notes</Link></li>
                <li><Link href="/faq" className="transition-colors hover:text-brand">FAQ</Link></li>
                <li><Link href="/contact" className="transition-colors hover:text-brand">Contact &amp; Support</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-white">Legal &amp; Trust</h3>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
                <li><Link href="/privacy" className="transition-colors hover:text-brand">Privacy Policy</Link></li>
                <li><Link href="/terms" className="transition-colors hover:text-brand">Terms of Service</Link></li>
                <li><Link href="/pricing" className="transition-colors hover:text-brand">Pricing</Link></li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-slate-800/80 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center">
          <p>&copy; {new Date().getFullYear()} GeoSnap. All rights reserved.</p>
          <p>Android 10+ &amp; iOS 15+ &bull; Built with privacy-first architecture.</p>
        </div>
      </div>
    </footer>
  );
}
