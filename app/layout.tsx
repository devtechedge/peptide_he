import type { Metadata } from 'next';
import { Cormorant_Garamond, IBM_Plex_Mono, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { MotionProvider } from '@/components/MotionProvider';

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-cormorant',
  display: 'swap',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jakarta',
  display: 'swap',
});

const ibmMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-ibm-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Kallisto Molecular — Institutional Peptide Research & Provenance',
  description:
    'Institution-facing peptide research catalogue, verified molecular dossiers, analytical provenance, and jurisdiction-gated compliance platform.',
  openGraph: {
    title: 'Kallisto Molecular — Institutional Peptide Research & Provenance',
    description:
      'Institution-facing peptide research catalogue, verified molecular dossiers, analytical provenance, and jurisdiction-gated compliance platform.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Kallisto Molecular',
    description:
      'Institution-facing peptide research catalogue, verified molecular dossiers, analytical provenance, and jurisdiction-gated compliance platform.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${jakarta.variable} ${ibmMono.variable}`}
    >
      <body
        suppressHydrationWarning
        className="min-h-screen flex flex-col bg-[#08101c] text-[#161d27] antialiased"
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
