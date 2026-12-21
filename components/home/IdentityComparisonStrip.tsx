'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { ScaleBar } from '@/components/MotionPrimitives';
import { Tb500AlignmentDiagram } from '@/components/MolecularDiagrams';
import {
  formatMass,
  formatMolecularFormula,
  getCoreTriad,
} from '@/lib/domain/chemistry';

type TabKey = 'mass' | 'architecture' | 'evidence';

const TABS: { id: TabKey; label: string }[] = [
  { id: 'mass', label: 'Molecular Mass Scale' },
  { id: 'architecture', label: 'Alignment & Architecture' },
  { id: 'evidence', label: 'Evidence & WADA Status' },
];

export function IdentityComparisonStrip() {
  const [activeTab, setActiveTab] = useState<TabKey>('mass');

  const triad = useMemo(() => getCoreTriad(), []);
  const { bpc157, tb500, tb4, tb4ToTb500MassRatio, tb500AcetateApproxMw, tb500OffsetInTb4, tb500EndInTb4 } = triad;
  const maxMw = tb4.molecularWeight;

  const massRows = [
    {
      name: `${tb500.name} (Free Base)`,
      formula: `${tb500.sequenceOneLetter} · ${formatMolecularFormula(tb500.molecularFormula)}`,
      mw: tb500.molecularWeight,
      display: formatMass(tb500.molecularWeight),
      colorClass: 'bg-metal',
      note: `Monomeric ${tb500.residueCount}-residue fragment (positions ${tb500OffsetInTb4}–${tb500EndInTb4} of TB-4)`,
    },
    {
      name: `${tb500.name} (Acetate Salt)`,
      formula: `${formatMolecularFormula(tb500.molecularFormula)} · CH₃COOH`,
      mw: tb500AcetateApproxMw,
      display: `~${tb500AcetateApproxMw.toFixed(1)} g/mol`,
      colorClass: 'bg-metal-deep',
      note: 'Salt form specified in October 2026 HHS Appendix A policy',
    },
    {
      name: `${bpc157.name} (Free Base)`,
      formula: `${formatMolecularFormula(bpc157.molecularFormula)} · ${bpc157.residueCount} aa`,
      mw: bpc157.molecularWeight,
      display: formatMass(bpc157.molecularWeight),
      colorClass: 'bg-petrol',
      note: `${bpc157.residueCount}-residue synthetic pentadecapeptide`,
    },
    {
      name: `${tb4.name} (Full-Length)`,
      formula: `${formatMolecularFormula(tb4.molecularFormula)} · ${tb4.residueCount} aa`,
      mw: tb4.molecularWeight,
      display: formatMass(tb4.molecularWeight),
      colorClass: 'bg-sage-deep',
      note: `Endogenous polypeptide (${tb4ToTb500MassRatio}× TB-500 free base)`,
    },
  ];

  const archRows = [
    {
      name: bpc157.name,
      href: `/compounds/${bpc157.slug}`,
      length: `${bpc157.residueCount} aa`,
      nTerm: 'Free Gly (NH₂-G)',
      keyMotifs: 'Proline-rich core (P3–P5); no disulfide bond',
      uniprot: bpc157.uniprotId ?? 'None (synthetic)',
    },
    {
      name: tb500.name,
      href: `/compounds/${tb500.slug}`,
      length: `${tb500.residueCount} aa`,
      nTerm: 'N-acetylated Leu (Ac-L)',
      keyMotifs: 'Actin-binding LKKTETQ only; lacks Ac-SDKP (1–4)',
      uniprot: `Fragment of ${tb4.uniprotId}`,
    },
    {
      name: tb4.name,
      href: `/compounds/${tb4.slug}`,
      length: `${tb4.residueCount} aa`,
      nTerm: 'N-acetylated Ser (Ac-S)',
      keyMotifs: `Contains Ac-SDKP (1–4) and LKKTETQ (${tb500OffsetInTb4}–${tb500EndInTb4})`,
      uniprot: tb4.uniprotId ?? 'P62328',
    },
  ];

  const evidenceRows = [
    {
      name: bpc157.name,
      href: `/compounds/${bpc157.slug}`,
      human: '3 small non-randomized reports (N = 30), 0 RCTs',
      grade: 'Very Low (PMID 42885452)',
      wada: bpc157.wadaClass,
      usStatus: bpc157.jurisdictionNotes.US.classification,
    },
    {
      name: tb500.name,
      href: `/compounds/${tb500.slug}`,
      human: 'No completed Phase 2/3 clinical efficacy trials',
      grade: tb500.evidenceTier,
      wada: tb500.wadaClass,
      usStatus: tb500.jurisdictionNotes.US.classification,
    },
    {
      name: tb4.name,
      href: `/compounds/${tb4.slug}`,
      human: 'Early-stage RGN-259 ophthalmic & RGN-352 investigations',
      grade: tb4.evidenceTier,
      wada: tb4.wadaClass,
      usStatus: tb4.jurisdictionNotes.US.classification,
    },
  ];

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
                {massRows.map((row, idx) => (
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
                className="space-y-8"
              >
                <div className="border border-hairline-strong bg-surface rounded-[2px] p-5 sm:p-6">
                  <Tb500AlignmentDiagram variant="light" />
                </div>

                <div className="divide-y divide-hairline border-t border-b border-hairline-strong">
                  {archRows.map((row) => (
                    <div
                      key={row.name}
                      className="grid grid-cols-1 gap-3 py-5 md:grid-cols-12 md:items-center md:gap-6"
                    >
                      <div className="md:col-span-3 flex items-baseline justify-between md:block">
                        <Link
                          href={row.href}
                          className="font-serif text-[21px] text-ink hover:text-petrol transition-colors"
                        >
                          {row.name}
                        </Link>
                        <p className="font-mono text-[12px] text-muted tabular-nums">
                          {row.length}
                        </p>
                      </div>
                      <p className="md:col-span-3 text-[13px] text-secondary">
                        {row.nTerm}
                      </p>
                      <p className="md:col-span-4 text-[13px] text-secondary">
                        {row.keyMotifs}
                      </p>
                      <p className="md:col-span-2 md:text-right font-mono text-[12px] text-petrol">
                        {row.uniprot}
                      </p>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {activeTab === 'evidence' && (
              <motion.div
                key="evidence"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="divide-y divide-hairline border-t border-b border-hairline-strong"
              >
                {evidenceRows.map((row) => (
                  <div
                    key={row.name}
                    className="grid grid-cols-1 gap-3 py-5 md:grid-cols-12 md:items-start md:gap-6"
                  >
                    <div className="md:col-span-2">
                      <Link
                        href={row.href}
                        className="font-serif text-[21px] text-ink hover:text-petrol transition-colors"
                      >
                        {row.name}
                      </Link>
                    </div>
                    <div className="md:col-span-4 space-y-1">
                      <p className="text-[14px] font-medium text-ink">{row.human}</p>
                      <p className="font-mono text-[11px] text-muted">{row.grade}</p>
                    </div>
                    <div className="md:col-span-3 text-[13px] font-medium text-blocked">
                      {row.wada}
                    </div>
                    <div className="md:col-span-3 text-[13px] text-secondary">
                      {row.usStatus}
                    </div>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
