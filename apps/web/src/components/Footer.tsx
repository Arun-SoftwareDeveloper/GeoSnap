import Link from 'next/link';
import { ShieldCheck } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-slate-800/80 bg-surface">
      <div className="mx-auto max-w-7xl px-4 pt-12 pb-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="space-y-4">
            <Link href="/" className="inline-flex items-center gap-3">
              <img
                src="/brand/geosnap-symbol.svg"
                alt="GeoSnap logo"
                width={40}
                height={40}
                className="h-10 w-10"
              />
              <div>
                <span className="text-xl font-extrabold tracking-tight text-white">
                  Geo<span className="text-brand">Snap</span>
                </span>
                <p className="text-[11px] font-medium tracking-wide text-slate-300">
                  Capture the moment. Prove the place.
                </p>
              </div>
            </Link>
            <p className="text-sm leading-relaxed text-slate-300">
              Privacy-first GPS photography and verifiable field documentation for engineering,
              inspection, and delivery teams.
            </p>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3 py-1 text-xs font-medium text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              Local-only storage by default
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">Product</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
              <li><Link href="/features" className="transition-colors hover:text-white">Features</Link></li>
              <li><Link href="/how-it-works" className="transition-colors hover:text-white">How It Works</Link></li>
              <li><Link href="/templates" className="transition-colors hover:text-white">Watermark Templates</Link></li>
              <li><Link href="/use-cases" className="transition-colors hover:text-white">Use Cases</Link></li>
              <li><Link href="/screenshots" className="transition-colors hover:text-white">Screenshots</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">Distribution</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
              <li><Link href="/download" className="transition-colors hover:text-white">Download Android &amp; iOS</Link></li>
              <li><Link href="/releases" className="transition-colors hover:text-white">Release Notes</Link></li>
              <li><Link href="/faq" className="transition-colors hover:text-white">FAQ</Link></li>
              <li><Link href="/contact" className="transition-colors hover:text-white">Contact &amp; Support</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">Legal &amp; Trust</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
              <li><Link href="/privacy" className="transition-colors hover:text-white">Privacy Policy</Link></li>
              <li><Link href="/terms" className="transition-colors hover:text-white">Terms of Service</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-slate-700/70 pt-6 text-xs text-slate-300 sm:flex-row sm:items-center">
          <p>&copy; {new Date().getFullYear()} GeoSnap. All rights reserved.</p>
          <p>Android 10+ &amp; iOS 15+ &bull; Built with privacy-first architecture.</p>
        </div>
      </div>
    </footer>
  );
}
