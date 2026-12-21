import type { Metadata, Viewport } from 'next';
import './globals.css';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { MotionProvider } from '@/components/MotionProvider';

const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : process.env.APP_URL || 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Kallisto Molecular — The Molecular Atlas for Institutional Peptide Research',
    template: '%s · Kallisto Molecular',
  },
  description:
    'Institution-facing peptide research atlas, primary-source molecular monographs, analytical provenance documentation, and default-deny jurisdiction compliance across US, India, UK, and EU.',
  applicationName: 'Kallisto Molecular',
  icons: {
    icon: [{ url: '/favicon.svg', type: 'image/svg+xml' }],
    shortcut: '/favicon.svg',
    apple: '/favicon.svg',
  },
  robots: { index: true, follow: true },
  alternates: { canonical: '/' },
  openGraph: {
    url: '/',
    siteName: 'Kallisto Molecular',
    title: 'Kallisto Molecular — The Molecular Atlas',
    description:
      'Every molecule has an identity. Every claim has a source. Institutional peptide research monographs anchored on BPC-157, TB-500, and Thymosin β4.',
    type: 'website',
    images: [
      {
        url: '/social-preview.png',
        width: 1280,
        height: 640,
        alt: 'Kallisto Molecular institutional peptide research atlas',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Kallisto Molecular — The Molecular Atlas',
    description:
      'Every molecule has an identity. Every claim has a source. Institutional peptide research monographs and provenance.',
    images: ['/social-preview.png'],
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#111c25',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400..600;1,9..144,400..600&family=IBM+Plex+Mono:wght@400;500&family=Manrope:wght@400..700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body
        suppressHydrationWarning
        className="min-h-screen flex flex-col bg-paper text-primary antialiased"
      >
        <MotionProvider>
          <SiteHeader />
          <main className="flex-1">{children}</main>
          <SiteFooter />
        </MotionProvider>
      </body>
    </html>
  );
}
