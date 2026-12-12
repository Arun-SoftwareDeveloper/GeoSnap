import type { Metadata } from 'next';
import { getAllReleasesForPlatform } from '@/lib/releases';

export const metadata: Metadata = {
  title: 'Release Notes',
  description: 'GeoSnap version history, SHA-256 checksums, and release notes for Android and iOS.',
};

export const dynamic = 'force-dynamic';

export default async function ReleasesPage() {
  const [android, ios] = await Promise.all([
    getAllReleasesForPlatform('android'),
    getAllReleasesForPlatform('ios'),
  ]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="space-y-3">
        <h1 className="text-4xl font-extrabold tracking-tight text-white">Release Notes</h1>
        <p className="text-lg text-slate-300">
          Publicly audited release records from the central GeoSnap release manifest.
        </p>
      </div>

      <div className="mt-12 space-y-10">
        <section>
          <h2 className="text-2xl font-bold text-white">Android Releases</h2>
          {android.length === 0 ? (
            <p className="mt-3 rounded-xl border border-slate-800 bg-surface p-5 text-sm text-slate-400">
              No stable Android releases have been published yet. Development and release pipeline
              preparation are in progress.
            </p>
          ) : (
            <div className="mt-4 space-y-4">
              {android.map((r) => (
                <div key={r.versionCode} className="rounded-xl border border-slate-800 bg-surface p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-lg font-bold text-white">
                      v{r.version} ({r.channel})
                    </span>
                    <span className="font-mono text-xs text-slate-400">{r.releaseDate}</span>
                  </div>
                  <ul className="mt-3 space-y-1 text-sm text-slate-300">
                    {r.releaseNotes.map((n) => (
                      <li key={n}>&bull; {n}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </section>

        <section>
          <h2 className="text-2xl font-bold text-white">iOS Releases</h2>
          {ios.length === 0 ? (
            <p className="mt-3 rounded-xl border border-slate-800 bg-surface p-5 text-sm text-slate-400">
              No TestFlight or App Store releases have been published yet.
            </p>
          ) : (
            <div className="mt-4 space-y-4">
              {ios.map((r) => (
                <div key={r.versionCode} className="rounded-xl border border-slate-800 bg-surface p-5">
                  <span className="font-mono text-lg font-bold text-white">v{r.version}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
