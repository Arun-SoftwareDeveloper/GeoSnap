import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'FAQ',
  description: 'Frequently asked questions about GeoSnap GPS accuracy, offline usage, privacy, and pricing.',
};

const FAQS = [
  {
    q: 'Does GeoSnap work offline without mobile data or Wi-Fi?',
    a: 'Yes. GPS satellites do not require an internet connection. GeoSnap captures coordinates, altitude, compass bearing, and high-resolution photos completely offline. Street address reverse-geocoding runs when connectivity is available.',
  },
  {
    q: 'Does GeoSnap upload my photos or location history to your servers?',
    a: 'No. GeoSnap is local-only by default. Your photographs and GPS coordinates stay on your device. Future optional cloud backup will require explicit opt-in consent.',
  },
  {
    q: 'What do Fresh, Approximate, Stale, and Unavailable mean?',
    a: 'Fresh means the GPS fix is <= 15 seconds old and accurate within <= 25 meters. Approximate means accuracy is > 25m (or coarse permission only). Stale means the fix is older than 15 seconds. Unavailable means no fix or permission is denied. GeoSnap never labels an inaccurate fix as verified.',
  },
  {
    q: 'Can I keep the original photo without the watermark?',
    a: 'Yes. Enable "Preserve Original Photo" in Settings to save both the clean high-resolution original (with EXIF GPS metadata) and the watermarked copy.',
  },
  {
    q: 'Is the core GPS camera free?',
    a: 'Yes. Essential camera controls, GPS telemetry, watermark templates, and local gallery features are free without mandatory subscriptions or ads.',
  },
];

export default function FaqPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="text-4xl font-extrabold tracking-tight text-white">
        Frequently Asked Questions
      </h1>
      <div className="mt-10 space-y-4">
        {FAQS.map((item) => (
          <div key={item.q} className="rounded-2xl border border-slate-800 bg-surface p-6">
            <h2 className="text-lg font-semibold text-white">{item.q}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">{item.a}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
