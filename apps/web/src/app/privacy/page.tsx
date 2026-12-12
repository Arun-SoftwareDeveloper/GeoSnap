import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'GeoSnap privacy policy, local-only data storage guarantee, permissions disclosure, and user rights.',
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-16 text-slate-300 sm:px-6 lg:px-8">
      <div>
        <h1 className="text-4xl font-extrabold tracking-tight text-white">Privacy Policy</h1>
        <p className="mt-2 text-sm text-slate-400">Effective Date: 2026-12-12</p>
      </div>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-white">1. Local-Only by Default</h2>
        <p className="text-sm leading-relaxed">
          GeoSnap is designed as an offline-first, local-only photography application. Photographs,
          watermark configurations, and GPS coordinates captured in the app are stored strictly on
          your device. GeoSnap never silently uploads your photos, EXIF metadata, or location
          history.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-white">2. Permissions &amp; How They Are Used</h2>
        <ul className="list-disc space-y-2 pl-5 text-sm">
          <li><strong>Camera:</strong> Used solely to preview and capture photographs when you open the camera.</li>
          <li><strong>Location (Fine / Coarse):</strong> Used only while the app is active to read GPS coordinates, altitude, and accuracy for watermarking and EXIF metadata.</li>
          <li><strong>Storage / Photos:</strong> Used only to save or export photographs you choose to keep or share.</li>
        </ul>
        <p className="text-sm leading-relaxed">
          You may revoke any permission at any time in your Android or iOS system settings. GeoSnap
          continues to function without optional permissions.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-white">3. Optional Cloud Services &amp; Contact Forms</h2>
        <p className="text-sm leading-relaxed">
          If you submit an inquiry via our website Contact form, we collect only the name, email
          address, category, and message you provide in order to respond to your request. Future
          optional cloud backup features will require explicit opt-in consent and include full
          export and deletion controls.
        </p>
      </section>
    </div>
  );
}
