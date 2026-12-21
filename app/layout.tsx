import type { Metadata } from 'next';
import { Fraunces, IBM_Plex_Mono, Manrope } from 'next/font/google';
import './globals.css';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { MotionProvider } from '@/components/MotionProvider';

const fraunces = Fraunces({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  style: ['normal', 'italic'],
  variable: '--font-fraunces',
  display: 'swap',
});

const manrope = Manrope({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-manrope',
  display: 'swap',
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-ibm-mono',
  display: 'swap',
});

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
    <html
      lang="en"
      className={`${fraunces.variable} ${manrope.variable} ${ibmPlexMono.variable}`}
    >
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
