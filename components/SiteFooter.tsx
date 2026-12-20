import Link from 'next/link';
import { Hexagon } from 'lucide-react';

export function SiteFooter() {
  return (
    <footer className="bg-[#08101c] text-[#c3cedc] border-t border-[#1e3047]">
      <div className="mx-auto max-w-[1360px] px-6 md:px-10 py-16 lg:py-20">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 pb-12 border-b border-[#1e3047]">
          <div className="md:col-span-5 space-y-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 font-display text-3xl text-[#faf9f6] tracking-tight"
            >
              <Hexagon aria-hidden="true" className="h-5 w-5 stroke-[1.5] text-[#4ec3c7]" />
              <span>Kallisto Molecular</span>
            </Link>
            <p className="text-sm text-[#a6b5c7] leading-[1.65] max-w-md">
              Independent institutional peptide research, scientific dossier curation, analytical provenance, and jurisdiction-gated compliance architecture.
            </p>
            <p className="text-xs text-[#94a6bc] leading-[1.65] max-w-md">
              Research institutions only. A &ldquo;Research Use Only&rdquo; label is not a legal exemption under US FDA, India CDSCO Drugs &amp; Cosmetics Act (1940), UK MHRA, or EU legislation. BPC-157 is prohibited in sport under WADA S0; Thymosin-β4 and TB-500 are prohibited under WADA S2.3. No therapeutic claims, consumer supply, or dosing instructions are provided.
            </p>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h2 className="text-xs font-medium tracking-[0.06em] uppercase text-[#faf9f6]">
              Research
            </h2>
            <ul className="space-y-2.5 text-sm text-[#a6b5c7]">
              <li><Link href="/catalogue" className="hover:text-[#faf9f6] transition-colors">Molecular Catalogue</Link></li>
              <li><Link href="/compare" className="hover:text-[#faf9f6] transition-colors">Compare Molecules</Link></li>
              <li><Link href="/intelligence" className="hover:text-[#faf9f6] transition-colors">Research Intelligence</Link></li>
              <li><Link href="/provenance" className="hover:text-[#faf9f6] transition-colors">Quality &amp; Provenance</Link></li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h2 className="text-xs font-medium tracking-[0.06em] uppercase text-[#faf9f6]">
              Core Monographs
            </h2>
            <ul className="space-y-2.5 text-sm text-[#a6b5c7]">
              <li><Link href="/compounds/bpc-157" className="hover:text-[#faf9f6] transition-colors">BPC-157</Link></li>
              <li><Link href="/compounds/tb-500" className="hover:text-[#faf9f6] transition-colors">TB-500 (Ac-LKKTETQ)</Link></li>
              <li><Link href="/compounds/thymosin-beta-4" className="hover:text-[#faf9f6] transition-colors">Thymosin β4 (43 aa)</Link></li>
              <li><Link href="/compounds/retatrutide" className="hover:text-[#faf9f6] transition-colors">Retatrutide</Link></li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h2 className="text-xs font-medium tracking-[0.06em] uppercase text-[#faf9f6]">
              Institution
            </h2>
            <ul className="space-y-2.5 text-sm text-[#a6b5c7]">
              <li><Link href="/about" className="hover:text-[#faf9f6] transition-colors">About &amp; Standards</Link></li>
              <li><Link href="/access" className="hover:text-[#faf9f6] transition-colors">Institutional Access</Link></li>
              <li><Link href="/procurement" className="hover:text-[#faf9f6] transition-colors">Procurement Workspace</Link></li>
            </ul>
            <p className="pt-2 text-[11px] text-[#8fa2b8] leading-relaxed">
              Demo Mode: workflow state uses a local file-backed JSON store; records labelled Synthetic Demo are illustrative non-genuine records.
            </p>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#94a6bc]">
          <p>© 2026 Kallisto Molecular. All rights reserved.</p>
          <p>Scientific literature &amp; regulatory baselines reviewed 20 December 2026 · US · IN · UK · EU</p>
        </div>
      </div>
    </footer>
  );
}
