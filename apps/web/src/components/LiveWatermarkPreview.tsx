'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  BUILTIN_WATERMARK_TEMPLATES,
  type WatermarkTemplateId,
  type LocationStatus,
} from '@geosnap/shared';
import { Compass, MapPin, ShieldAlert, ShieldCheck, Clock } from 'lucide-react';

const STATUS_BADGES: Record<
  LocationStatus,
  { label: string; colorClass: string; icon: typeof ShieldCheck }
> = {
  FRESH: {
    label: 'Fresh GPS Lock (±4m)',
    colorClass: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300',
    icon: ShieldCheck,
  },
  APPROXIMATE: {
    label: 'Approximate Location (±45m)',
    colorClass: 'border-amber-500/40 bg-amber-500/15 text-amber-300',
    icon: ShieldAlert,
  },
  STALE: {
    label: 'Stale Fix (42s ago)',
    colorClass: 'border-orange-500/40 bg-orange-500/15 text-orange-300',
    icon: Clock,
  },
  UNAVAILABLE: {
    label: 'Location Unavailable',
    colorClass: 'border-red-500/40 bg-red-500/15 text-red-300',
    icon: ShieldAlert,
  },
};

export function LiveWatermarkPreview() {
  const [templateId, setTemplateId] = useState<WatermarkTemplateId>('construction');
  const [gpsStatus, setGpsStatus] = useState<LocationStatus>('FRESH');

  const tpl = BUILTIN_WATERMARK_TEMPLATES[templateId];
  const badge = STATUS_BADGES[gpsStatus];
  const StatusIcon = badge.icon;

  return (
    <div className="rounded-2xl border border-slate-800 bg-surface p-4 shadow-2xl sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {(Object.keys(BUILTIN_WATERMARK_TEMPLATES) as WatermarkTemplateId[]).map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => setTemplateId(id)}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                templateId === id
                  ? 'bg-brand text-canvas font-bold'
                  : 'bg-elevated text-slate-200 hover:text-white'
              }`}
            >
              {BUILTIN_WATERMARK_TEMPLATES[id].name}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          {(['FRESH', 'APPROXIMATE', 'STALE', 'UNAVAILABLE'] as LocationStatus[]).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setGpsStatus(s)}
              className={`rounded-md px-2 py-1 text-[11px] font-medium transition-colors ${
                gpsStatus === s
                  ? 'bg-slate-700 text-white ring-1 ring-slate-400'
                  : 'text-slate-300 hover:bg-elevated hover:text-white'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Simulated Camera Viewfinder */}
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-slate-700/80 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-950">
        {/* Subtle architectural grid */}
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'linear-gradient(to right, #334155 1px, transparent 1px), linear-gradient(to bottom, #334155 1px, transparent 1px)',
            backgroundSize: '36px 36px',
          }}
        />

        {/* Top Telemetry Bar */}
        <div className="relative z-10 flex items-center justify-between p-3 sm:p-4">
          <div
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium backdrop-blur-md ${badge.colorClass}`}
          >
            <StatusIcon className="h-3.5 w-3.5" />
            <span>{badge.label}</span>
          </div>

          <div className="flex items-center gap-2 rounded-full border border-slate-700/70 bg-canvas/75 px-2.5 py-1 font-mono text-xs text-slate-200 backdrop-blur-md">
            <Compass className="h-3.5 w-3.5 text-brand" />
            <span className="tabular-nums">248° WSW</span>
          </div>
        </div>

        {/* Live Watermark Overlay */}
        <motion.div
          key={`${templateId}-${gpsStatus}`}
          initial={{ opacity: 0.7, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18 }}
          style={{ opacity: tpl.opacity }}
          className={`absolute bottom-3 left-3 right-3 z-10 rounded-xl border border-slate-700/80 bg-canvas/85 p-3 backdrop-blur-md sm:bottom-4 sm:left-4 sm:right-4 sm:p-4 ${
            tpl.alignment === 'right' ? 'text-right' : 'text-left'
          }`}
        >
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div className="space-y-1">
              {tpl.customText && (
                <p className="text-[11px] font-bold uppercase tracking-wider text-brand">
                  {tpl.customText}
                </p>
              )}
              {tpl.showCoordinates && (
                <p className="font-mono text-xs font-semibold text-white tabular-nums sm:text-sm">
                  {gpsStatus === 'UNAVAILABLE'
                    ? 'Coordinates Unavailable (Permission / Signal Missing)'
                    : '37.774929° N, 122.419416° W'}
                </p>
              )}
              {tpl.showAddress && gpsStatus !== 'UNAVAILABLE' && (
                <p className="flex items-center gap-1 text-xs text-slate-300">
                  <MapPin className="h-3 w-3 shrink-0 text-brand" />
                  <span>Market St &amp; 8th St, San Francisco, CA, USA</span>
                </p>
              )}
            </div>

            <div className="flex flex-wrap gap-3 font-mono text-[11px] text-slate-400 tabular-nums">
              {tpl.showAltitude && gpsStatus !== 'UNAVAILABLE' && <span>ALT 18.4 m</span>}
              {tpl.showAccuracy && gpsStatus !== 'UNAVAILABLE' && (
                <span>ACC {gpsStatus === 'FRESH' ? '±4 m' : gpsStatus === 'APPROXIMATE' ? '±45 m' : '±180 m'}</span>
              )}
              <span>2026-12-12 10:59:25 UTC</span>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
