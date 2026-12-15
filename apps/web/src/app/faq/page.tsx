import type { Metadata } from 'next';
import { FaqAccordion, type FaqItem } from '@/components/FaqAccordion';

export const metadata: Metadata = {
  title: 'FAQ',
  description:
    'Frequently asked questions about GeoSnap GPS accuracy, 2-column watermarks, offline capture, 13 Indian languages, and privacy.',
};

const FAQS: FaqItem[] = [
  {
    tag: 'Offline & GPS',
    q: 'Does GeoSnap work offline without mobile data or Wi-Fi?',
    a: 'Yes. GPS satellites do not require mobile data or Wi-Fi. GeoSnap acquires your latitude, longitude, accuracy radius, and altitude completely offline and stamps the photograph immediately. Street address reverse-geocoding runs automatically whenever connectivity is available.',
  },
  {
    tag: 'Watermark & Sharing',
    q: 'Will my GPS details stay visible when I share a photo on WhatsApp or Gmail?',
    a: 'Yes. GeoSnap composites the 2-column location card (mini-map tile, city headline, street address, latitude/longitude, and local GMT timestamp) directly into the saved JPEG pixels, and also writes standard EXIF GPS tags so every shared image shows full location proof.',
  },
  {
    tag: 'Location Honesty',
    q: 'What do Fresh, Approximate, Stale, and Unavailable mean?',
    a: 'GeoSnap never labels a weak or outdated reading as verified. Fresh means a live, recent GPS fix within high/good accuracy thresholds; Approximate means coarse accuracy or wide radius; Stale means the cached fix is older than the freshness window; Unavailable means GPS is off or permission was denied.',
  },
  {
    tag: 'Privacy & Storage',
    q: 'Does GeoSnap upload my photos or location history to external servers?',
    a: 'No. All photographs, gallery metadata, and preferences stay locally on your device in Pictures/GeoSnap and AsyncStorage. There are zero ad SDKs or silent background uploads. Live location sharing is strictly opt-in and time-limited.',
  },
  {
    tag: 'Templates & Controls',
    q: 'Can I customize or hide the watermark title (such as Site Progress Log)?',
    a: 'Yes. Custom titles are disabled by default so your watermark stays clean and focused on location, coordinates, and time. You can toggle the custom title on/off or switch between Construction, Field Inspection, Real Estate, Delivery, Travel, and Minimal templates anytime.',
  },
  {
    tag: 'Languages & Themes',
    q: 'Which Indian languages and appearance modes are supported?',
    a: 'GeoSnap supports 13 languages across the entire app: English (India), Hindi, Tamil, Telugu, Kannada, Malayalam, Bengali, Marathi, Gujarati, Punjabi, Odia, Urdu (with full RTL layout), and Assamese — plus Light, Dark, and System Default themes.',
  },
  {
    tag: 'Android & iOS',
    q: 'How do I install GeoSnap on Android or iPhone?',
    a: 'On Android 10+, click Download GeoSnap APK on the homepage or Download page to get geosnap.apk directly from our GitHub Releases. For iPhone & iPad (iOS 15+), TestFlight and App Store distribution will open once Apple review is complete.',
  },
  {
    tag: 'Pricing',
    q: 'Is the core GPS camera free to use?',
    a: 'Yes. Core camera controls, live GPS telemetry, built-in watermark templates, EXIF preservation, and local gallery management are free with zero ads.',
  },
];

export default function FaqPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <div className="space-y-2">
        <span className="inline-flex items-center rounded-full border border-brand/30 bg-brand/10 px-3 py-1 text-xs font-semibold text-brand">
          Help &amp; Documentation
        </span>
        <h1 className="text-4xl font-extrabold tracking-tight text-white">
          Frequently Asked Questions
        </h1>
        <p className="text-base text-slate-300">
          Clear answers about GeoSnap&apos;s GPS integrity, watermark compositing, offline support,
          and privacy-first design.
        </p>
      </div>

      <div className="mt-8">
        <FaqAccordion items={FAQS} />
      </div>
    </div>
  );
}
