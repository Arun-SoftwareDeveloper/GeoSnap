'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, ChevronsUpDown } from 'lucide-react';

export interface FaqItem {
  q: string;
  a: string;
  tag: string;
}

export function FaqAccordion({ items }: { items: FaqItem[] }) {
  const [openIndices, setOpenIndices] = useState<number[]>([0]);

  const toggleIndex = (idx: number) => {
    setOpenIndices((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx],
    );
  };

  const allOpen = openIndices.length === items.length;

  const toggleAll = () => {
    if (allOpen) {
      setOpenIndices([]);
    } else {
      setOpenIndices(items.map((_, i) => i));
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={toggleAll}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-surface px-3.5 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-brand/50 hover:text-white"
        >
          <ChevronsUpDown className="h-3.5 w-3.5 text-brand" />
          {allOpen ? 'Collapse All' : 'Expand All'}
        </button>
      </div>

      <div className="space-y-3">
        {items.map((item, idx) => {
          const isOpen = openIndices.includes(idx);
          return (
            <div
              key={item.q}
              className={`overflow-hidden rounded-2xl border transition-colors ${
                isOpen
                  ? 'border-brand/45 bg-surface shadow-lg shadow-black/20'
                  : 'border-slate-800 bg-surface/80 hover:border-slate-700'
              }`}
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => toggleIndex(idx)}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left sm:px-6 sm:py-5"
              >
                <div className="space-y-1">
                  <span className="inline-block rounded-full border border-brand/30 bg-brand/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-brand">
                    {item.tag}
                  </span>
                  <h2 className="text-base font-bold text-white sm:text-lg">{item.q}</h2>
                </div>
                <motion.span
                  animate={{ rotate: isOpen ? 180 : 0 }}
                  transition={{ duration: 0.2, ease: 'easeInOut' }}
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${
                    isOpen
                      ? 'border-brand/40 bg-brand/15 text-brand'
                      : 'border-slate-700 bg-canvas text-slate-300'
                  }`}
                >
                  <ChevronDown className="h-4 w-4" />
                </motion.span>
              </button>

              <AnimatePresence initial={false}>
                {isOpen ? (
                  <motion.div
                    key="content"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden"
                  >
                    <div className="border-t border-slate-700/60 px-5 pt-3.5 pb-5 text-sm leading-relaxed text-slate-300 sm:px-6">
                      {item.a}
                    </div>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </div>
  );
}
