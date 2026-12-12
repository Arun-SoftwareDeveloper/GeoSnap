import type { Metadata } from 'next';
import { BUILTIN_WATERMARK_TEMPLATES, type WatermarkTemplateId } from '@geosnap/shared';

export const metadata: Metadata = {
  title: 'Watermark Templates',
  description: 'Explore GeoSnap built-in watermark templates for construction, inspection, real estate, delivery, and travel.',
};

export default function TemplatesPage() {
  const templates = Object.keys(BUILTIN_WATERMARK_TEMPLATES) as WatermarkTemplateId[];

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="max-w-3xl space-y-3">
        <h1 className="text-4xl font-extrabold tracking-tight text-white">Watermark Templates</h1>
        <p className="text-lg text-slate-300">
          Start with an industry-tailored preset and customise fonts, opacity, map style, company
          logos, and coordinate formats.
        </p>
      </div>

      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {templates.map((id) => {
          const tpl = BUILTIN_WATERMARK_TEMPLATES[id];
          return (
            <div key={id} className="rounded-2xl border border-slate-800 bg-surface p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-white">{tpl.name}</h2>
                <span className="rounded-md bg-elevated px-2.5 py-1 font-mono text-xs text-brand">
                  {tpl.coordinateFormat}
                </span>
              </div>
              <dl className="mt-4 space-y-2 text-xs text-slate-400">
                <div className="flex justify-between">
                  <dt>Position</dt>
                  <dd className="font-mono text-slate-200">{tpl.position}</dd>
                </div>
                <div className="flex justify-between">
                  <dt>Map Thumbnail</dt>
                  <dd className="font-mono text-slate-200">{tpl.mapStyle}</dd>
                </div>
                <div className="flex justify-between">
                  <dt>Typography</dt>
                  <dd className="font-mono text-slate-200">{tpl.fontFamily}</dd>
                </div>
                <div className="flex justify-between">
                  <dt>Telemetry Fields</dt>
                  <dd className="text-slate-200">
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
            </div>
          );
        })}
      </div>
    </div>
  );
}
