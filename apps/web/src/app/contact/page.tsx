'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bug,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  LifeBuoy,
  Mail,
  MessageSquarePlus,
  Send,
  User,
} from 'lucide-react';

type ContactCategory = 'support' | 'enterprise' | 'bug' | 'feedback';

const CATEGORY_OPTIONS: {
  value: ContactCategory;
  label: string;
  description: string;
  icon: typeof LifeBuoy;
}[] = [
  {
    value: 'support',
    label: 'General Support',
    description: 'Help with APK install, GPS permissions, or exports',
    icon: LifeBuoy,
  },
  {
    value: 'enterprise',
    label: 'Enterprise & Teams',
    description: 'Custom branding, team workspaces & volume rollout',
    icon: Building2,
  },
  {
    value: 'bug',
    label: 'Bug Report',
    description: 'Report a camera, location, or UI issue on your device',
    icon: Bug,
  },
  {
    value: 'feedback',
    label: 'Product Feedback',
    description: 'Suggest a new watermark template or workflow feature',
    icon: MessageSquarePlus,
  },
];

export default function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [category, setCategory] = useState<ContactCategory>('support');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [refId, setRefId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setDropdownOpen(false);
    }
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const selectedCategory =
    CATEGORY_OPTIONS.find((opt) => opt.value === category) ?? CATEGORY_OPTIONS[0]!;
  const SelectedIcon = selectedCategory.icon;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setStatus('submitting');
    setErrorMsg(null);

    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
    try {
      const res = await fetch(`${apiUrl}/api/v1/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, category, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus('error');
        setErrorMsg(data?.error?.message || 'Unable to submit your message.');
        return;
      }
      setStatus('success');
      setRefId(data.referenceId ?? null);
      setName('');
      setEmail('');
      setMessage('');
    } catch {
      setStatus('error');
      setErrorMsg('Contact service is currently unreachable. Please try again later.');
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <div className="space-y-2">
        <span className="inline-flex items-center rounded-full border border-brand/30 bg-brand/10 px-3 py-1 text-xs font-semibold text-brand">
          Support &amp; Enterprise Inquiries
        </span>
        <h1 className="text-4xl font-extrabold tracking-tight text-white">Contact &amp; Support</h1>
        <p className="text-slate-300">
          Reach out for technical help, device bug reports, TestFlight access, or enterprise team
          deployments.
        </p>
      </div>

      {status === 'success' ? (
        <div className="mt-8 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-6 text-emerald-200">
          <div className="flex items-center gap-2 text-lg font-semibold text-white">
            <CheckCircle2 className="h-5 w-5 text-emerald-400" />
            <span>Message Received</span>
          </div>
          <p className="mt-2 text-sm">
            Thank you for contacting GeoSnap. Your reference ID is{' '}
            <span className="font-mono font-bold text-white">{refId}</span>.
          </p>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="mt-8 space-y-6 rounded-2xl border border-slate-700/80 bg-surface p-6 shadow-2xl shadow-black/25 sm:p-8"
        >
          {/* Name Input */}
          <div>
            <label htmlFor="name" className="block text-sm font-semibold text-slate-200">
              Full Name
            </label>
            <div className="relative mt-2">
              <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="name"
                required
                minLength={2}
                placeholder="e.g. Arun Kumar"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-canvas py-3 pr-4 pl-10 text-sm text-white placeholder-slate-500 transition-all focus:border-brand focus:ring-2 focus:ring-brand/25 focus:outline-none"
              />
            </div>
          </div>

          {/* Email Input */}
          <div>
            <label htmlFor="email" className="block text-sm font-semibold text-slate-200">
              Work or Personal Email
            </label>
            <div className="relative mt-2">
              <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="email"
                type="email"
                required
                placeholder="you@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-canvas py-3 pr-4 pl-10 text-sm text-white placeholder-slate-500 transition-all focus:border-brand focus:ring-2 focus:ring-brand/25 focus:outline-none"
              />
            </div>
          </div>

          {/* Custom Animated Dark Dropdown */}
          <div ref={dropdownRef} className="relative">
            <label id="category-label" className="block text-sm font-semibold text-slate-200">
              Category
            </label>
            <button
              type="button"
              aria-haspopup="listbox"
              aria-expanded={dropdownOpen}
              aria-labelledby="category-label"
              onClick={() => setDropdownOpen((v) => !v)}
              className={`mt-2 flex w-full items-center justify-between rounded-xl border bg-canvas px-4 py-3 text-left text-sm transition-all focus:outline-none ${
                dropdownOpen
                  ? 'border-brand ring-2 ring-brand/25'
                  : 'border-slate-700 hover:border-slate-600'
              }`}
            >
              <span className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand/15 text-brand">
                  <SelectedIcon className="h-4 w-4" />
                </span>
                <span>
                  <span className="block font-semibold text-white">{selectedCategory.label}</span>
                  <span className="block text-xs text-slate-400">
                    {selectedCategory.description}
                  </span>
                </span>
              </span>
              <ChevronDown
                className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 ${
                  dropdownOpen ? 'rotate-180 text-brand' : ''
                }`}
              />
            </button>

            <AnimatePresence>
              {dropdownOpen ? (
                <motion.ul
                  role="listbox"
                  aria-labelledby="category-label"
                  initial={{ opacity: 0, y: -6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.98 }}
                  transition={{ duration: 0.15 }}
                  className="absolute z-30 mt-2 w-full space-y-1 rounded-xl border border-slate-700 bg-[#0D1626] p-1.5 shadow-2xl shadow-black/60"
                >
                  {CATEGORY_OPTIONS.map((opt) => {
                    const Icon = opt.icon;
                    const active = opt.value === category;
                    return (
                      <li key={opt.value} role="option" aria-selected={active}>
                        <button
                          type="button"
                          onClick={() => {
                            setCategory(opt.value);
                            setDropdownOpen(false);
                          }}
                          className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left transition-colors ${
                            active
                              ? 'bg-brand/15 text-white'
                              : 'text-slate-200 hover:bg-slate-800/80'
                          }`}
                        >
                          <span className="flex items-center gap-3">
                            <Icon
                              className={`h-4 w-4 shrink-0 ${
                                active ? 'text-brand' : 'text-slate-400'
                              }`}
                            />
                            <span>
                              <span className="block text-sm font-medium">{opt.label}</span>
                              <span className="block text-xs text-slate-400">
                                {opt.description}
                              </span>
                            </span>
                          </span>
                          {active ? <Check className="h-4 w-4 shrink-0 text-brand" /> : null}
                        </button>
                      </li>
                    );
                  })}
                </motion.ul>
              ) : null}
            </AnimatePresence>
          </div>

          {/* Message Textarea */}
          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="message" className="block text-sm font-semibold text-slate-200">
                Message
              </label>
              <span className="font-mono text-[11px] text-slate-400">
                {message.length} chars (min 10)
              </span>
            </div>
            <textarea
              id="message"
              required
              minLength={10}
              rows={5}
              placeholder="Tell us about your project, device model, or question..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="mt-2 w-full resize-y rounded-xl border border-slate-700 bg-canvas px-4 py-3 text-sm leading-relaxed text-white placeholder-slate-500 transition-all focus:border-brand focus:ring-2 focus:ring-brand/25 focus:outline-none"
            />
          </div>

          {status === 'error' && errorMsg && (
            <p className="rounded-xl border border-red-500/30 bg-red-500/10 p-3.5 text-xs text-red-200">
              {errorMsg}
            </p>
          )}

          <button
            type="submit"
            disabled={status === 'submitting'}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3.5 text-sm font-bold text-canvas shadow-lg shadow-brand/20 transition-colors hover:bg-brand-hover disabled:opacity-60"
          >
            <Send className="h-4 w-4" />
            {status === 'submitting' ? 'Sending...' : 'Send Message'}
          </button>
        </form>
      )}
    </div>
  );
}
