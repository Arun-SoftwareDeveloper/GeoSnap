'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { Menu, X } from 'lucide-react';

const NAV_LINKS = [
  { href: '/features', label: 'Features' },
  { href: '/how-it-works', label: 'How It Works' },
  { href: '/templates', label: 'Templates' },
  { href: '/use-cases', label: 'Use Cases' },
  { href: '/pricing', label: 'Pricing' },
  { href: '/releases', label: 'Releases' },
  { href: '/faq', label: 'FAQ' },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 border-b border-slate-800/80 bg-canvas/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5 text-white">
          <img
            src="/brand/geosnap-symbol.svg"
            alt="GeoSnap logo"
            width={36}
            height={36}
            className="h-9 w-9"
          />
          <div>
            <span className="text-lg font-bold tracking-tight">GeoSnap</span>
            <span className="ml-2 hidden rounded-full border border-slate-700 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-slate-400 sm:inline-block">
              GPS Camera
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-6 md:flex" aria-label="Primary navigation">
          {NAV_LINKS.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-medium transition-colors ${
                  active ? 'text-brand font-semibold' : 'text-slate-300 hover:text-white'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <Link
            href="/contact"
            className={`rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
              pathname === '/contact' ? 'text-brand font-semibold' : 'text-slate-300 hover:text-white'
            }`}
          >
            Contact
          </Link>
          <Link
            href="/download"
            className={`rounded-lg bg-brand px-4 py-2 text-sm font-bold text-canvas shadow-sm transition-colors hover:bg-brand-hover ${
              pathname === '/download' ? 'ring-2 ring-white/50' : ''
            }`}
          >
            Download
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="rounded-lg p-2 text-slate-300 hover:bg-surface hover:text-white md:hidden"
          aria-label="Toggle navigation menu"
          aria-expanded={open}
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-slate-800 bg-surface px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-200 hover:bg-elevated"
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/contact"
              onClick={() => setOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-200 hover:bg-elevated"
            >
              Contact
            </Link>
            <Link
              href="/download"
              onClick={() => setOpen(false)}
              className="mt-1 rounded-lg bg-brand px-4 py-2.5 text-center text-sm font-bold text-canvas"
            >
              Download GeoSnap
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
