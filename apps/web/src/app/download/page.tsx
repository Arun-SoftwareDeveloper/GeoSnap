import type { Metadata } from 'next';
import { formatBytes } from '@geosnap/shared';
import { getLatestReleaseForPlatform } from '@/lib/releases';
import { Download, ShieldCheck, Smartphone, AlertCircle } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Download GeoSnap',
  description: 'Download the latest verified, signed GeoSnap release for Android (APK / Google Play) and iOS (App Store / TestFlight).',
};

export const dynamic = 'force-dynamic';

export default async function DownloadPage() {
  const [androidRelease, iosRelease] = await Promise.all([
    getLatestReleaseForPlatform('android', 'stable'),
    getLatestReleaseForPlatform('ios', 'stable'),
  ]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="max-w-3xl space-y-3">
        <h1 className="text-4xl font-extrabold tracking-tight text-white">Download GeoSnap</h1>
        <p className="text-lg text-slate-300">
          All production releases are digitally signed, checksum-verified, and served strictly over
          HTTPS. We never publish unsigned or development builds on this page.
        </p>
      </div>

      <div className="mt-12 grid gap-8 lg:grid-cols-2">
        {/* Android Card */}
        <section className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-surface p-6 sm:p-8">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Smartphone className="h-6 w-6 text-emerald-400" />
                <h2 className="text-2xl font-bold text-white">Android</h2>
              </div>
              <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
                Primary Release Target
              </span>
            </div>

            {androidRelease ? (
              <div className="space-y-4">
                <dl className="grid grid-cols-2 gap-3 rounded-xl border border-slate-800 bg-canvas p-4 text-xs">
                  <div>
                    <dt className="text-slate-400">Version</dt>
                    <dd className="mt-0.5 font-mono text-sm font-semibold text-white">
                      v{androidRelease.version} (Build {androidRelease.versionCode})
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-400">Release Date</dt>
                    <dd className="mt-0.5 font-mono text-sm text-white">
                      {androidRelease.releaseDate}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-400">APK Size</dt>
                    <dd className="mt-0.5 font-mono text-sm text-white">
                      {formatBytes(androidRelease.fileSizeBytes)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-400">Minimum OS</dt>
                    <dd className="mt-0.5 font-mono text-sm text-white">
                      {androidRelease.minimumOS}
                    </dd>
                  </div>
                </dl>

                <div className="rounded-xl border border-slate-800 bg-canvas p-3">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Verified SHA-256 Checksum
                  </p>
                  <p className="mt-1 break-all font-mono text-xs text-emerald-300">
                    {androidRelease.sha256}
                  </p>
                </div>

                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Release Notes
                  </h3>
                  <ul className="mt-2 space-y-1 text-sm text-slate-300">
                    {androidRelease.releaseNotes.map((note) => (
                      <li key={note}>&bull; {note}</li>
                    ))}
                  </ul>
                </div>

                <a
                  href={androidRelease.downloadUrl}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-brand-hover"
                >
                  <Download className="h-4 w-4" />
                  Download Signed APK (v{androidRelease.version})
                </a>
              </div>
            ) : (
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-200">
                <div className="flex items-start gap-2.5">
                  <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
                  <div>
                    <p className="font-semibold">Signed Release Build Pending</p>
                    <p className="mt-1 text-xs leading-relaxed text-amber-200/80">
                      No signed stable Android APK has been published to{' '}
                      <code className="font-mono text-amber-100">releases/android.json</code> yet.
                      GeoSnap never serves unsigned, development, or placeholder APK files.
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-amber-200/80">
                      To enable this production download button, run{' '}
                      <code className="font-mono text-amber-100">android-release.yml</code> with
                      release keystore secrets and publish the signed APK URL and SHA-256 checksum
                      to <code className="font-mono text-amber-100">releases/android.json</code>.
                    </p>
                    <a
                      href="https://github.com/Arun-SoftwareDeveloper/GeoSnap/actions/workflows/android-dev-apk.yml"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-flex items-center gap-2 rounded-lg border border-amber-400/40 bg-amber-500/20 px-3.5 py-2 text-xs font-semibold text-amber-100 transition-colors hover:bg-amber-500/30"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Download Automated Dev Debug APK (GitHub Actions)
                    </a>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="mt-6 border-t border-slate-800 pt-4 text-xs leading-relaxed text-slate-400">
            <p className="font-semibold text-slate-200">Direct APK Installation Guide:</p>
            <p className="mt-1">
              When installing an APK outside Google Play, Android will ask you to grant &ldquo;Install
              unknown apps&rdquo; permission for your browser. Verify the SHA-256 checksum before
              installing, and revoke the permission afterwards if desired.
            </p>
          </div>
        </section>

        {/* iOS Card */}
        <section className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-surface p-6 sm:p-8">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Smartphone className="h-6 w-6 text-brand" />
                <h2 className="text-2xl font-bold text-white">iPhone &amp; iPad (iOS)</h2>
              </div>
              <span className="rounded-full border border-slate-700 bg-elevated px-3 py-1 text-xs font-medium text-slate-300">
                App Store &amp; TestFlight
              </span>
            </div>

            {iosRelease ? (
              <div className="space-y-4">
                <p className="text-sm text-slate-300">
                  Version {iosRelease.version} ({iosRelease.minimumOS})
                </p>
                <a
                  href={iosRelease.downloadUrl}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-5 py-3.5 text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-200"
                >
                  Open in Apple App Store / TestFlight
                </a>
              </div>
            ) : (
              <div className="rounded-xl border border-slate-700 bg-canvas p-4 text-sm text-slate-300">
                <p className="font-semibold text-white">Official Apple Channels Only</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">
                  GeoSnap for iPhone and iPad (iOS 15.0+) will be distributed exclusively via Apple
                  TestFlight (beta) and the Apple App Store once Apple Developer review is complete.
                  We never distribute sideloaded iOS builds or enterprise certificates to public
                  users.
                </p>
              </div>
            )}
          </div>

          <div className="mt-6 flex items-center gap-2 border-t border-slate-800 pt-4 text-xs text-slate-400">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            <span>Supports iPhone &amp; iPad with Core Location &amp; Keychain protection.</span>
          </div>
        </section>
      </div>
    </div>
  );
}
