import Link from 'next/link';
import { MapPin, ShieldCheck } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-slate-800/80 bg-surface">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-white">
              <MapPin className="h-5 w-5 text-brand" />
              <span className="text-lg font-bold">GeoSnap</span>
            </div>
            <p className="text-sm text-slate-400">
              Capture the moment. Prove the place. Privacy-first GPS photography and field
              documentation.
            </p>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-400">
              <ShieldCheck className="h-3.5 w-3.5" />
              Local-only storage by default
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">Product</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
              <li><Link href="/features" className="hover:text-white">Features</Link></li>
              <li><Link href="/how-it-works" className="hover:text-white">How It Works</Link></li>
              <li><Link href="/templates" className="hover:text-white">Watermark Templates</Link></li>
              <li><Link href="/use-cases" className="hover:text-white">Use Cases</Link></li>
              <li><Link href="/screenshots" className="hover:text-white">Screenshots</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">Distribution</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
              <li><Link href="/download" className="hover:text-white">Download Android &amp; iOS</Link></li>
              <li><Link href="/releases" className="hover:text-white">Release Notes</Link></li>
              <li><Link href="/faq" className="hover:text-white">FAQ</Link></li>
              <li><Link href="/contact" className="hover:text-white">Contact &amp; Support</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">Legal &amp; Trust</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
              <li><Link href="/privacy" className="hover:text-white">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-white">Terms of Service</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-slate-800 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>&copy; {new Date().getFullYear()} GeoSnap. All rights reserved.</p>
          <p>Android 10+ &amp; iOS 15+ &bull; Built with privacy-first architecture.</p>
        </div>
      </div>
    </footer>
  );
}
