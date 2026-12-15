import type { Metadata } from 'next';
import { BUILTIN_WATERMARK_TEMPLATES, type WatermarkTemplateId } from '@geosnap/shared';
import { Layers } from 'lucide-react';
import { FadeInUp, HoverLiftCard } from '@/components/HomeAnimations';

export const metadata: Metadata = {
  title: 'Watermark Templates',
  description:
    'Explore GeoSnap built-in watermark templates for construction, inspection, real estate, delivery, and travel.',
};

export default function TemplatesPage() {
  const templates = Object.keys(BUILTIN_WATERMARK_TEMPLATES) as WatermarkTemplateId[];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <FadeInUp immediate>
        <div className="max-w-3xl space-y-2.5">
          <span className="inline-flex items-center rounded-full border border-brand/30 bg-brand/10 px-3 py-1 text-xs font-semibold text-brand">
            6 Built-In Presets
          </span>
          <h1 className="text-4xl font-extrabold tracking-tight text-white">Watermark Templates</h1>
          <p className="text-base leading-relaxed text-slate-300 sm:text-lg">
            Start with an industry-tailored preset and customise fonts, opacity, map style, and
            coordinate formats.
          </p>
        </div>
      </FadeInUp>

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {templates.map((id, idx) => {
          const tpl = BUILTIN_WATERMARK_TEMPLATES[id];
          return (
            <FadeInUp key={id} delay={idx * 0.05}>
              <HoverLiftCard className="flex h-full flex-col rounded-2xl border border-slate-700/80 bg-surface p-6 shadow-lg shadow-black/20 transition-colors hover:border-brand/50">
                <div className="mb-4 flex items-center justify-between gap-2">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand/15 text-brand">
                    <Layers className="h-5 w-5" />
                  </div>
                  <span className="rounded-full border border-slate-700 bg-canvas px-2.5 py-0.5 font-mono text-[11px] font-bold text-brand">
                    {tpl.coordinateFormat}
                  </span>
                </div>
                <h2 className="text-lg font-bold text-white">{tpl.name}</h2>
                <dl className="mt-4 space-y-2.5 border-t border-slate-700/60 pt-4 text-xs text-slate-300">
                  <div className="flex justify-between">
                    <dt className="text-slate-400">Position</dt>
                    <dd className="font-mono font-semibold text-white">{tpl.position}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-400">Map Thumbnail</dt>
                    <dd className="font-mono font-semibold text-white">{tpl.mapStyle}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-400">Typography</dt>
                    <dd className="font-mono font-semibold text-white">{tpl.fontFamily}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="shrink-0 text-slate-400">Fields</dt>
                    <dd className="text-right text-slate-200">
                      {[
                        tpl.showCoordinates && 'Coords',
                        tpl.showAddress && 'Address',
                        tpl.showAltitude && 'Alt',
                        tpl.showCompass && 'Compass',
                        tpl.showAccuracy && 'Acc',
                        tpl.showWeather && 'Weather',
                      ]
                        .filter(Boolean)
                        .join(', ')}
                    </dd>
                  </div>
                </dl>
              </HoverLiftCard>
            </FadeInUp>
          );
        })}
      </div>
    </div>
  );
}
