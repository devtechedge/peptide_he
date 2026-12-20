import type { Metadata } from 'next';
import './globals.css';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { MotionProvider } from '@/components/MotionProvider';

export const metadata: Metadata = {
  title: 'Kallisto Molecular — The Molecular Atlas for Institutional Peptide Research',
  description:
    'Institution-facing peptide research atlas, primary-source molecular monographs, analytical provenance documentation, and default-deny jurisdiction compliance across US, India, UK, and EU.',
  openGraph: {
    title: 'Kallisto Molecular — The Molecular Atlas',
    description:
      'Every molecule has an identity. Every claim has a source. Institutional peptide research monographs anchored on BPC-157, TB-500, and Thymosin β4.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Kallisto Molecular — The Molecular Atlas',
    description:
      'Every molecule has an identity. Every claim has a source. Institutional peptide research monographs and provenance.',
  },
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
