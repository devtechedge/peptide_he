import Link from 'next/link';
import { Hexagon } from 'lucide-react';

export function SiteFooter() {
  return (
    <footer className="bg-[#06080d] text-slate-300 border-t border-[#1b2434]">
      <div className="mx-auto max-w-[1360px] px-6 md:px-10 py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 pb-12 border-b border-[#1b2434]">
          <div className="md:col-span-5 space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5 font-display text-3xl text-white tracking-tight">
              <Hexagon aria-hidden="true" className="h-5 w-5 stroke-[1.5] text-[#22d3ee]" />
              <span>Kallisto Molecular</span>
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed max-w-md">
              Independent institutional peptide research, scientific dossier curation, analytical provenance, and jurisdiction-gated compliance architecture.
            </p>
            <p className="text-xs text-slate-400 leading-relaxed max-w-md">
              Research institutions only. A &ldquo;Research Use Only&rdquo; label is not a legal exemption under US FDA, India CDSCO Drugs &amp; Cosmetics Act (1940), UK MHRA, or EU legislation. Unapproved peptides are prohibited in sport under WADA rules. No therapeutic claims, consumer supply, or dosing instructions are provided. Records marked Synthetic Demo are non-genuine.
            </p>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h2 className="text-xs font-medium tracking-wide text-white">Science</h2>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li><Link href="/catalogue" className="hover:text-white transition-colors">Research Catalogue</Link></li>
              <li><Link href="/compare" className="hover:text-white transition-colors">Compare Molecules</Link></li>
              <li><Link href="/intelligence" className="hover:text-white transition-colors">Scientific Intelligence</Link></li>
              <li><Link href="/provenance" className="hover:text-white transition-colors">Quality &amp; Provenance</Link></li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h2 className="text-xs font-medium tracking-wide text-white">Priority Dossiers</h2>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li><Link href="/compounds/bpc-157" className="hover:text-white transition-colors">BPC-157</Link></li>
              <li><Link href="/compounds/tb-500" className="hover:text-white transition-colors">TB-500 (Ac-LKKTETQ)</Link></li>
              <li><Link href="/compounds/thymosin-beta-4" className="hover:text-white transition-colors">Thymosin β4 (43 aa)</Link></li>
              <li><Link href="/compounds/retatrutide" className="hover:text-white transition-colors">Retatrutide</Link></li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h2 className="text-xs font-medium tracking-wide text-white">Governance</h2>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li><Link href="/access" className="hover:text-white transition-colors">Institutional Access</Link></li>
              <li><Link href="/procurement" className="hover:text-white transition-colors">Procurement Workspace</Link></li>
              <li><Link href="/admin" className="hover:text-white transition-colors">Compliance Console</Link></li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-400">
          <p>© 2026 Kallisto Molecular. All rights reserved.</p>
          <p>Scientific literature &amp; regulatory baselines reviewed 20 December 2026 · US · IN · UK · EU</p>
        </div>
      </div>
    </footer>
  );
}
