'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Briefcase,
  ChevronRight,
  CreditCard,
  Download,
  HelpCircle,
  History,
  Layers,
  Mail,
  Menu,
  Sparkles,
  Workflow,
  X,
} from 'lucide-react';

const NAV_LINKS = [
  { href: '/features', label: 'Features', icon: Sparkles },
  { href: '/how-it-works', label: 'How It Works', icon: Workflow },
  { href: '/templates', label: 'Templates', icon: Layers },
  { href: '/use-cases', label: 'Use Cases', icon: Briefcase },
  { href: '/pricing', label: 'Pricing', icon: CreditCard },
  { href: '/releases', label: 'Releases', icon: History },
  { href: '/faq', label: 'FAQ', icon: HelpCircle },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 border-b border-slate-800/80 bg-canvas/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link href="/" onClick={() => setOpen(false)} className="flex items-center gap-2.5 text-white">
          <img
            src="/brand/geosnap-symbol.svg"
            alt="GeoSnap logo"
            width={36}
            height={36}
            className="h-9 w-9"
          />
          <div>
            <span className="text-lg font-bold tracking-tight">
              Geo<span className="text-brand">Snap</span>
            </span>
            <span className="ml-2 hidden rounded-full border border-slate-700 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-slate-300 sm:inline-block">
              GPS Camera
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-5 lg:flex" aria-label="Primary navigation">
          {NAV_LINKS.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-lg px-2.5 py-1.5 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-brand/15 font-semibold text-brand'
                    : 'text-slate-300 hover:bg-surface/60 hover:text-white'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <Link
            href="/contact"
            className={`rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
              pathname === '/contact'
                ? 'bg-brand/15 font-semibold text-brand'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Contact
          </Link>
          <Link
            href="/download"
            className={`inline-flex items-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-sm font-bold text-canvas shadow-sm transition-colors hover:bg-brand-hover ${
              pathname === '/download' ? 'ring-2 ring-white/50' : ''
            }`}
          >
            <Download className="h-4 w-4" />
            Download
          </Link>
        </div>

        {/* Mobile / Tablet Hamburger */}
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="rounded-xl border border-slate-700/80 bg-surface/70 p-2 text-slate-200 transition-colors hover:border-brand/50 hover:text-white lg:hidden"
          aria-label="Toggle navigation menu"
          aria-expanded={open}
        >
          {open ? <X className="h-5 w-5 text-brand" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Animated Mobile / Tablet Drawer */}
      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-slate-800 bg-[#0D1626] shadow-2xl lg:hidden"
          >
            <div className="mx-auto max-w-7xl space-y-1.5 px-4 py-4 sm:px-6">
              {NAV_LINKS.map((link) => {
                const Icon = link.icon;
                const active = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                      active
                        ? 'border border-brand/35 bg-brand/15 font-semibold text-brand'
                        : 'text-slate-200 hover:bg-surface/80 hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon className={`h-4 w-4 ${active ? 'text-brand' : 'text-slate-400'}`} />
                      {link.label}
                    </span>
                    <ChevronRight className="h-4 w-4 text-slate-500" />
                  </Link>
                );
              })}

              <Link
                href="/contact"
                onClick={() => setOpen(false)}
                className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  pathname === '/contact'
                    ? 'border border-brand/35 bg-brand/15 font-semibold text-brand'
                    : 'text-slate-200 hover:bg-surface/80 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Mail className={`h-4 w-4 ${pathname === '/contact' ? 'text-brand' : 'text-slate-400'}`} />
                  Contact &amp; Support
                </span>
                <ChevronRight className="h-4 w-4 text-slate-500" />
              </Link>

              <div className="pt-2">
                <Link
                  href="/download"
                  onClick={() => setOpen(false)}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 py-3 text-sm font-bold text-canvas shadow-lg shadow-brand/20 transition-colors hover:bg-brand-hover"
                >
                  <Download className="h-4 w-4" />
                  Download GeoSnap
                </Link>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
