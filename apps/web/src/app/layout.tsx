import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const jetbrainsMono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono' });

export const metadata: Metadata = {
  title: {
    default: 'GeoSnap — Capture the moment. Prove the place.',
    template: '%s | GeoSnap',
  },
  description:
    'Enterprise-grade, privacy-first GPS camera platform for Android and iOS. Capture high-resolution photos with honest GPS accuracy, custom watermarks, and preserved EXIF metadata.',
  openGraph: {
    title: 'GeoSnap — Enterprise-Grade GPS Camera Platform',
    description: 'Capture the moment. Prove the place.',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <body className="flex min-h-screen flex-col bg-canvas font-sans text-slate-100 antialiased">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
