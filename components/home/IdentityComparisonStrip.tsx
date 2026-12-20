'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { ScaleBar } from '@/components/MotionPrimitives';

type TabKey = 'mass' | 'architecture' | 'evidence';

const TABS: { id: TabKey; label: string }[] = [
  { id: 'mass', label: 'Molecular Mass Scale' },
  { id: 'architecture', label: 'Residue Architecture' },
  { id: 'evidence', label: 'Evidence & WADA Status' },
];

const MASS_ROWS = [
  {
    name: 'TB-500 (Free Base)',
    formula: 'Ac-LKKTETQ · C₃₈H₆₈N₁₀O₁₄',
    mw: 889.02,
    display: '889.02 g/mol',
    colorClass: 'bg-metal',
    note: 'Monomeric heptapeptide fragment (residues 17–23 of TB-4)',
  },
  {
    name: 'TB-500 (Acetate Salt)',
    formula: 'C₃₈H₆₈N₁₀O₁₄ · CH₃COOH',
    mw: 949.1,
    display: '~949.1 g/mol',
    colorClass: 'bg-metal-deep',
    note: 'Salt form specified in October 2026 HHS Appendix A policy',
  },
  {
    name: 'BPC-157 (Free Base)',
    formula: 'GEPPG… · C₆₂H₉₈N₁₆O₂₂',
    mw: 1419.55,
    display: '1,419.55 g/mol',
    colorClass: 'bg-petrol',
    note: '15-residue synthetic pentadecapeptide',
  },
  {
    name: 'Thymosin β4 (Full-Length)',
    formula: 'C₂₁₂H₃₅₀N₅₆O₇₈S',
    mw: 4963.55,
    display: '4,963.55 g/mol',
    colorClass: 'bg-sage-deep',
    note: '43-residue endogenous polypeptide (5.58× TB-500 free base)',
  },
] as const;

const ARCH_ROWS = [
  {
    name: 'BPC-157',
    length: '15 aa',
    origin: 'Synthetic sequence (gastric pentadecapeptide)',
    nTerm: 'Free Gly (NH₂-G)',
    keyMotifs: 'Proline-rich core (P-P-P); no disulfide bond',
    uniprot: 'None (synthetic)',
  },
  {
    name: 'TB-500',
    length: '7 aa',
    origin: 'Synthetic fragment of TB-4 residues 17–23',
    nTerm: 'N-acetylated Leu (Ac-L)',
    keyMotifs: 'Contains actin-binding LKKTETQ only; lacks Ac-SDKP',
    uniprot: 'Fragment of P62328',
  },
  {
    name: 'Thymosin β4',
    length: '43 aa',
    origin: 'Endogenous human polypeptide',
    nTerm: 'N-acetylated Ser (Ac-S)',
    keyMotifs: 'Contains Ac-SDKP (1–4) and LKKTETQ (17–23)',
    uniprot: 'P62328',
  },
] as const;

const EVIDENCE_ROWS = [
  {
    name: 'BPC-157',
    human: '3 small non-randomized reports (N = 30), 0 RCTs',
    grade: 'Very Low (PMID 42885452)',
    wada: 'S0 — Non-Approved Substances',
    usStatus: 'HHS Oct 2026 interim 503A policy (acetate); not FDA-approved',
  },
  {
    name: 'TB-500',
    human: 'No completed Phase 2/3 clinical efficacy trials',
    grade: 'Preclinical / Unverified',
    wada: 'S2.3 — Explicitly listed ("e.g. TB-500")',
    usStatus: 'HHS Oct 2026 interim 503A policy (acetate, SC/IM only)',
  },
  {
    name: 'Thymosin β4',
    human: 'Early-stage RGN-259 ophthalmic & RGN-352 investigations',
    grade: 'Investigational / Unapproved',
    wada: 'S2.3 — Explicitly listed ("Thymosin-β4")',
    usStatus: 'Not in HHS Appendix A; investigational status only',
  },
] as const;

export function IdentityComparisonStrip() {
  const [activeTab, setActiveTab] = useState<TabKey>('mass');
  const maxMw = 4963.55;

  return (
    <section
      data-header-surface="light"
      className="bg-paper text-primary border-b border-hairline"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-20 lg:py-24">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="space-y-3 max-w-2xl">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-petrol">
              Comparative Verification
            </p>
            <h2 className="font-serif text-[clamp(1.9rem,3.2vw,2.75rem)] leading-[1.12] tracking-[-0.02em] text-ink">
              Why salt form &amp; length cannot be skipped.
            </h2>
          </div>
          <Link
            href="/compare"
            className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 text-[13px] font-medium text-petrol hover:text-ink transition-colors group"
          >
            <span>Open full 18-compound matrix</span>
            <ArrowRight
              className="h-4 w-4 transition-transform group-hover:translate-x-1"
              aria-hidden="true"
            />
          </Link>
        </div>

        {/* Clean Underline Tab Bar */}
        <div
          role="tablist"
          aria-label="Core molecule comparison dimensions"
          className="mt-10 flex flex-wrap gap-6 border-b border-hairline-strong"
        >
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`relative pb-3.5 text-[14px] font-medium transition-colors cursor-pointer ${
                  active ? 'text-ink' : 'text-muted hover:text-secondary'
                }`}
              >
                {tab.label}
                {active && (
                  <motion.span
                    layoutId="identity-tab-underline"
                    transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute inset-x-0 -bottom-px h-[2px] bg-petrol"
                  />
                )}
              </button>
            );
          })}
        </div>

        <div className="pt-8 min-h-[280px]">
          <AnimatePresence mode="wait">
            {activeTab === 'mass' && (
              <motion.div
                key="mass"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-6"
              >
                {MASS_ROWS.map((row, idx) => (
                  <div
                    key={row.name}
                    className="grid grid-cols-1 gap-2.5 md:grid-cols-12 md:items-center md:gap-6"
                  >
                    <div className="md:col-span-4 space-y-0.5">
                      <p className="font-medium text-[15px] text-ink">{row.name}</p>
                      <p className="font-mono text-[11px] text-muted">{row.formula}</p>
                    </div>
                    <div className="md:col-span-5">
                      <ScaleBar
                        fraction={row.mw / maxMw}
                        colorClass={row.colorClass}
                        trackClass="bg-mineral"
                        heightClass="h-3"
                        delay={idx * 0.05}
                        label={`${row.name} molecular weight ${row.display}`}
                      />
                      <p className="mt-1.5 text-[12px] text-secondary">{row.note}</p>
                    </div>
                    <div className="md:col-span-3 md:text-right font-mono text-[15px] font-medium text-ink tabular-nums">
                      {row.display}
                    </div>
                  </div>
                ))}
              </motion.div>
            )}

            {activeTab === 'architecture' && (
              <motion.div
                key="architecture"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-x-auto"
              >
                <table className="w-full min-w-[680px] border-collapse text-left">
                  <thead>
                    <tr className="border-b border-hairline-strong font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                      <th className="py-3 pr-4 font-medium">Molecule</th>
                      <th className="py-3 px-4 font-medium">Length</th>
                      <th className="py-3 px-4 font-medium">N-Terminus</th>
                      <th className="py-3 px-4 font-medium">Key Domains / Structure</th>
                      <th className="py-3 pl-4 font-medium">UniProt</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-hairline text-[14px]">
                    {ARCH_ROWS.map((row) => (
                      <tr key={row.name}>
                        <td className="py-4 pr-4 font-serif text-[19px] text-ink">
                          {row.name}
                        </td>
                        <td className="py-4 px-4 font-mono text-[13px] text-ink tabular-nums">
                          {row.length}
                        </td>
                        <td className="py-4 px-4 text-secondary">{row.nTerm}</td>
                        <td className="py-4 px-4 text-secondary">{row.keyMotifs}</td>
                        <td className="py-4 pl-4 font-mono text-[12px] text-petrol">
                          {row.uniprot}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </motion.div>
            )}

            {activeTab === 'evidence' && (
              <motion.div
                key="evidence"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-x-auto"
              >
                <table className="w-full min-w-[700px] border-collapse text-left">
                  <thead>
                    <tr className="border-b border-hairline-strong font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                      <th className="py-3 pr-4 font-medium">Molecule</th>
                      <th className="py-3 px-4 font-medium">Human Clinical Record</th>
                      <th className="py-3 px-4 font-medium">WADA 2026 Class</th>
                      <th className="py-3 pl-4 font-medium">U.S. Status Note</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-hairline text-[14px]">
                    {EVIDENCE_ROWS.map((row) => (
                      <tr key={row.name}>
                        <td className="py-4 pr-4 font-serif text-[19px] text-ink">
                          {row.name}
                        </td>
                        <td className="py-4 px-4 text-secondary">
                          <span className="block text-ink font-medium">{row.human}</span>
                          <span className="font-mono text-[11px] text-muted">
                            {row.grade}
                          </span>
                        </td>
                        <td className="py-4 px-4 font-medium text-blocked">{row.wada}</td>
                        <td className="py-4 pl-4 text-secondary">{row.usStatus}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
