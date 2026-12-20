'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowUpRight, Check, Copy } from 'lucide-react';
import { LazyMolecularScene } from './LazyMolecularScene';
import { HplcChart, MassSpecChart } from './AnalyticalCharts';
import { EligibilityText, RegulatoryClassLabel } from './ComplianceChip';
import type {
  BatchLot,
  Compound,
  JurisdictionEligibility,
  SupplierRecord,
} from '@/lib/domain/types';

function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={copied ? `Copied ${label}` : `Copy ${label}`}
      className="inline-flex items-center gap-1 text-[11px] font-medium text-[#5d6774] hover:text-[#0e6f75] transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0e6f75]"
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5 text-[#155e42]" />
          <span className="text-[#155e42]">Copied</span>
        </>
      ) : (
        <>
          <Copy className="h-3.5 w-3.5" />
          <span className="sr-only sm:not-sr-only">Copy</span>
        </>
      )}
    </button>
  );
}

const DOSSIER_TABS = [
  { id: 'all', label: 'Full Monograph' },
  { id: 'identity', label: 'Identity & Sequence' },
  { id: 'evidence', label: 'Evidence & Trials' },
  { id: 'regulatory', label: 'Regulatory & WADA' },
  { id: 'provenance', label: 'Analytical Provenance' },
  { id: 'references', label: 'References' },
] as const;

type DossierTabId = (typeof DOSSIER_TABS)[number]['id'];

export function DossierClient({
  compound,
  eligibility,
  lots,
  globalEmergencyHold,
}: {
  compound: Compound;
  eligibility: JurisdictionEligibility[];
  lots: (BatchLot & { supplier: SupplierRecord | null })[];
  globalEmergencyHold: boolean;
}) {
  const [activeTab, setActiveTab] = useState<DossierTabId>('all');

  const isWadaProhibited =
    /S0|S1|S2|S4|S5|Prohibited/i.test(compound.wadaClass) ||
    /Prohibited/i.test(compound.wadaStatus);

  const showSection = (id: Exclude<DossierTabId, 'all'>) =>
    activeTab === 'all' || activeTab === id;

  return (
    <div className="bg-[#faf9f6] min-h-screen text-[#161d27]">
      {/* Dark Monograph Hero */}
      <section className="bg-[#08101c] text-[#f5f3ee] border-b border-[#1e3047] py-14 lg:py-20">
        <div className="mx-auto max-w-[1360px] px-6 md:px-10">
          <Link
            href="/catalogue"
            className="inline-flex items-center gap-2 text-xs text-[#9fb0c5] hover:text-[#faf9f6] transition-colors mb-10"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Molecular Catalogue</span>
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#4ec3c7]">
                <span className="font-mono-data">{compound.code}</span>
                <span aria-hidden="true">·</span>
                <span>{compound.category}</span>
                <span aria-hidden="true">·</span>
                <span>{RegulatoryClassLabel(compound.regulatoryClass)}</span>
              </div>

              <h1 className="font-display text-5xl sm:text-6xl font-medium tracking-tight leading-none text-[#faf9f6]">
                {compound.name}
              </h1>
              <p className="text-lg text-[#d4dce6] leading-relaxed">
                {compound.fullName}
              </p>
              <p className="text-sm text-[#a6b5c7] leading-[1.7] max-w-xl">
                {compound.summary}
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 pt-6 border-t border-[#1e3047] text-xs">
                <div>
                  <span className="block text-[#9fb0c5]">Molecular Weight</span>
                  <span className="font-mono-data text-base text-[#faf9f6] mt-1 block">
                    {compound.molecularWeight.toFixed(2)} Da
                  </span>
                </div>
                <div>
                  <span className="block text-[#9fb0c5]">CAS (Free Base)</span>
                  <span className="font-mono-data text-base text-[#faf9f6] mt-1 block">
                    {compound.casFreeBase}
                  </span>
                </div>
                <div>
                  <span className="block text-[#9fb0c5]">Residues</span>
                  <span className="font-mono-data text-base text-[#faf9f6] mt-1 block">
                    {compound.residueCount} aa
                  </span>
                </div>
                <div>
                  <span className="block text-[#9fb0c5]">PubChem CID</span>
                  <span className="font-mono-data text-base text-[#faf9f6] mt-1 block">
                    {compound.pubchemCid}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-4">
                <Link
                  href={`/compare?compounds=${compound.slug},tb-500,thymosin-beta-4`}
                  className="px-5 py-2.5 bg-[#faf9f6] text-[#08101c] text-xs font-medium hover:bg-[#e8e3d9] transition-colors"
                >
                  Compare Molecule
                </Link>
                <Link
                  href={`/procurement?compound=${compound.slug}`}
                  className="text-xs font-medium text-[#d4dce6] border-b border-[#4c627d] hover:border-[#4ec3c7] hover:text-[#4ec3c7] pb-1 transition-colors"
                >
                  Check Procurement Eligibility
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6 flex flex-col">
              <div className="h-[320px] sm:h-[380px] border border-[#1e3047] bg-[#0b1524] relative">
                <LazyMolecularScene
                  motif={compound.visualMotif}
                  accentHex="#4ec3c7"
                  residueCount={compound.residueCount}
                  label={`Representative conceptual 3D conformation of ${compound.name}`}
                />
                <div className="sr-only">
                  Representative conceptual model of {compound.name} ({compound.residueCount} residues, molecular weight {compound.molecularWeight.toFixed(2)} daltons). Not experimentally determined coordinates.
                </div>
              </div>
              <p className="mt-2 text-[11px] font-mono-data text-[#9fb0c5]">
                Representative conceptual visualisation · not experimentally determined coordinates
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Distinct Identity & Anti-Doping Notices */}
      {(compound.distinctIdentityNote || isWadaProhibited) && (
        <section className="bg-[#f2f0eb] border-b border-[#ded9cf] py-5">
          <div className="mx-auto max-w-[1360px] px-6 md:px-10 space-y-2.5 text-sm text-[#161d27] leading-relaxed">
            {compound.distinctIdentityNote && (
              <p>
                <strong className="font-semibold">Molecular Identity Notice: </strong>
                {compound.distinctIdentityNote}
              </p>
            )}
            {isWadaProhibited && (
              <p className="text-xs text-[#252c36]">
                <strong className="font-semibold text-[#08101c]">Not for Athletic Use · WADA 2026: </strong>
                {compound.wadaClass} — {compound.wadaStatus}.
              </p>
            )}
          </div>
        </section>
      )}

      {/* Sticky Editorial Section Tabs */}
      <nav
        aria-label="Monograph sections"
        className="sticky top-16 z-20 bg-[#faf9f6]/95 border-b border-[#ded9cf]"
      >
        <div className="mx-auto max-w-[1360px] px-6 md:px-10 flex items-center gap-6 overflow-x-auto">
          {DOSSIER_TABS.map((t) => {
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`relative py-4 text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0e6f75] ${
                  active ? 'text-[#08101c]' : 'text-[#5d6774] hover:text-[#08101c]'
                }`}
              >
                {t.label}
                {active && (
                  <motion.span
                    layoutId="dossier-active-tab"
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute left-0 right-0 bottom-0 h-[2px] bg-[#0e6f75]"
                  />
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Main Content Grid */}
      <div className="mx-auto max-w-[1360px] px-6 md:px-10 py-16 space-y-20">
        {showSection('identity') && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-4 space-y-2">
              <h2 className="font-display text-3xl sm:text-4xl text-[#08101c]">
                Molecular Identity
              </h2>
              <p className="text-sm text-[#47505c] leading-relaxed">
                Verified primary sequence, formula, identifiers, and compendial standing reviewed {compound.reviewedAt}.
              </p>
            </div>
            <div className="lg:col-span-8 space-y-6">
              <div className="border border-[#ded9cf] bg-[#f2f0eb] p-6 space-y-2">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-xs text-[#47505c]">One-Letter Sequence</span>
                  <CopyButton
                    value={compound.sequenceOneLetter}
                    label={`${compound.name} sequence`}
                  />
                </div>
                <p className="font-mono-data text-sm sm:text-base text-[#08101c] break-all leading-relaxed">
                  {compound.sequenceOneLetter}
                </p>
                <p className="text-xs text-[#47505c] pt-1">{compound.sequenceThreeLetter}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-4 text-sm border-t border-[#ded9cf] pt-6">
                <div className="flex justify-between items-center gap-4 border-b border-[#e5e0d7] pb-3">
                  <span className="text-[#5d6774]">Molecular Formula</span>
                  <span className="font-mono-data text-[#08101c]">{compound.molecularFormula}</span>
                </div>
                <div className="flex justify-between items-center gap-4 border-b border-[#e5e0d7] pb-3">
                  <span className="text-[#5d6774]">CAS (Free Base)</span>
                  <div className="inline-flex items-center gap-2">
                    <span className="font-mono-data text-[#08101c]">{compound.casFreeBase}</span>
                    <CopyButton value={compound.casFreeBase} label="CAS free base" />
                  </div>
                </div>
                <div className="flex justify-between items-center gap-4 border-b border-[#e5e0d7] pb-3">
                  <span className="text-[#5d6774]">CAS (Salt Form)</span>
                  {compound.casSalt ? (
                    <div className="inline-flex items-center gap-2">
                      <span className="font-mono-data text-[#08101c]">{compound.casSalt}</span>
                      <CopyButton value={compound.casSalt} label="CAS salt form" />
                    </div>
                  ) : (
                    <span className="font-mono-data text-[#5d6774]">Not established</span>
                  )}
                </div>
                <div className="flex justify-between items-center gap-4 border-b border-[#e5e0d7] pb-3">
                  <span className="text-[#5d6774]">PubChem CID</span>
                  <div className="inline-flex items-center gap-2">
                    <span className="font-mono-data text-[#08101c]">{compound.pubchemCid}</span>
                    <CopyButton value={compound.pubchemCid} label="PubChem CID" />
                  </div>
                </div>
                <div className="flex justify-between items-center gap-4 border-b border-[#e5e0d7] pb-3">
                  <span className="text-[#5d6774]">UniProt ID</span>
                  {compound.uniprotId ? (
                    <div className="inline-flex items-center gap-2">
                      <span className="font-mono-data text-[#08101c]">{compound.uniprotId}</span>
                      <CopyButton value={compound.uniprotId} label="UniProt ID" />
                    </div>
                  ) : (
                    <span className="font-mono-data text-[#5d6774]">Not mapped (synthetic)</span>
                  )}
                </div>
                <div className="flex justify-between items-center gap-4 border-b border-[#e5e0d7] pb-3">
                  <span className="text-[#5d6774]">USP Monograph</span>
                  <span className="text-[#08101c] text-right">{compound.uspMonograph}</span>
                </div>
                <div className="flex justify-between gap-4 border-b border-[#e5e0d7] pb-3 sm:col-span-2">
                  <span className="text-[#5d6774]">Modifications</span>
                  <span className="text-[#08101c] text-right max-w-md">{compound.modifications}</span>
                </div>
                <div className="flex justify-between gap-4 border-b border-[#e5e0d7] pb-3 sm:col-span-2">
                  <span className="text-[#5d6774]">WADA 2026 Status</span>
                  <span className="text-[#08101c] text-right max-w-md">
                    {compound.wadaClass} — {compound.wadaStatus}
                  </span>
                </div>
              </div>
            </div>
          </section>
        )}

        {showSection('evidence') && (
          <section className={`grid grid-cols-1 lg:grid-cols-12 gap-12 ${activeTab === 'all' ? 'border-t border-[#ded9cf] pt-16' : ''}`}>
            <div className="lg:col-span-4 space-y-2">
              <h2 className="font-display text-3xl sm:text-4xl text-[#08101c]">
                Evidence Classification
              </h2>
              <p className="text-sm text-[#47505c] leading-relaxed">
                Current tier: <span className="font-medium text-[#08101c]">{compound.evidenceTier}</span>. No dosing, injection, reconstitution, or therapeutic protocols are provided.
              </p>
            </div>
            <div className="lg:col-span-8 space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <h3 className="text-xs font-semibold tracking-[0.04em] uppercase text-[#08101c]">
                    Preclinical Literature
                  </h3>
                  <p className="text-sm text-[#47505c] leading-[1.7]">
                    {compound.preclinicalEvidence}
                  </p>
                </div>
                <div className="space-y-2">
                  <h3 className="text-xs font-semibold tracking-[0.04em] uppercase text-[#08101c]">
                    Human Clinical Evidence
                  </h3>
                  <p className="text-sm text-[#47505c] leading-[1.7]">
                    {compound.humanClinicalEvidence}
                  </p>
                </div>
              </div>

              <div className="space-y-3 border-t border-[#ded9cf] pt-6">
                <h3 className="text-xs font-semibold tracking-[0.04em] uppercase text-[#08101c]">
                  Biological Mechanisms Discussed in Literature
                </h3>
                <ul className="space-y-2 text-sm text-[#47505c]">
                  {compound.biologicalMechanisms.map((m) => (
                    <li key={m} className="pb-2 border-b border-[#e9e4dc]">
                      {m}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 border-t border-[#ded9cf] pt-6">
                <div className="space-y-3">
                  <h3 className="text-xs font-semibold tracking-[0.04em] uppercase text-[#08101c]">
                    Known Safety Uncertainties
                  </h3>
                  <ul className="space-y-2 text-sm text-[#47505c] leading-relaxed">
                    {compound.safetyUncertainties.map((s) => (
                      <li key={s}>— {s}</li>
                    ))}
                  </ul>
                </div>
                <div className="space-y-3">
                  <h3 className="text-xs font-semibold tracking-[0.04em] uppercase text-[#08101c]">
                    Missing or Unverified Information
                  </h3>
                  <ul className="space-y-2 text-sm text-[#47505c] leading-relaxed">
                    {compound.missingOrUnverified.map((g) => (
                      <li key={g}>△ {g}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {compound.clinicalTrials.length > 0 && (
                <div className="space-y-4 border-t border-[#ded9cf] pt-6">
                  <h3 className="text-xs font-semibold tracking-[0.04em] uppercase text-[#08101c]">
                    Registered Clinical Trial Monitoring
                  </h3>
                  <div className="divide-y divide-[#ded9cf] border border-[#ded9cf] bg-[#f2f0eb]/50">
                    {compound.clinicalTrials.map((tr) => (
                      <div key={tr.nctId} className="p-5 space-y-1.5">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <span className="font-mono-data text-xs font-medium text-[#0e6f75]">
                            {tr.nctId}
                          </span>
                          <span className="text-xs text-[#5d6774]">
                            {tr.phase} · {tr.status}
                          </span>
                        </div>
                        <p className="text-sm font-medium text-[#08101c]">{tr.title}</p>
                        <p className="text-xs text-[#47505c] leading-relaxed">{tr.summary}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {showSection('regulatory') && (
          <section className={`grid grid-cols-1 lg:grid-cols-12 gap-12 ${activeTab === 'all' ? 'border-t border-[#ded9cf] pt-16' : ''}`}>
            <div className="lg:col-span-4 space-y-3">
              <h2 className="font-display text-3xl sm:text-4xl text-[#08101c]">
                Jurisdiction Eligibility
              </h2>
              <p className="text-sm text-[#47505c] leading-relaxed">
                Live server-side compliance states across US, India, UK, and EU. Default posture is unavailable pending documented legal basis and reviewer approval.
              </p>
              <p className="text-xs text-[#5d6774] leading-relaxed">
                A &ldquo;Research Use Only&rdquo; label is not a legal exemption. Import, manufacture, compounding, or dispensing requires applicable statutory authority.
              </p>
              {globalEmergencyHold && (
                <p className="text-xs font-medium text-[#8c2633] pt-1">
                  ■ Global emergency compliance hold is active.
                </p>
              )}
            </div>
            <div className="lg:col-span-8 divide-y divide-[#ded9cf] border-t border-b border-[#ded9cf]">
              {(['US', 'IN', 'UK', 'EU'] as const).map((code) => {
                const note = compound.jurisdictionNotes[code];
                const row = eligibility.find((e) => e.jurisdiction === code);
                return (
                  <div key={code} className="py-6 space-y-2">
                    <div className="flex flex-wrap items-baseline justify-between gap-4">
                      <div className="flex items-baseline gap-3">
                        <span className="font-mono-data text-sm font-semibold text-[#08101c]">
                          {code}
                        </span>
                        <span className="text-sm font-medium text-[#252c36]">
                          {note.authority}
                        </span>
                      </div>
                      {row && <EligibilityText state={row.state} />}
                    </div>
                    <p className="text-xs font-medium text-[#08101c]">
                      {note.classification}
                    </p>
                    <p className="text-sm text-[#47505c] leading-[1.68]">
                      {note.summary}
                    </p>
                    <p className="text-xs text-[#5d6774]">
                      Required legal basis: {note.legalBasisRequired}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {showSection('provenance') && (
          <section className={`grid grid-cols-1 lg:grid-cols-12 gap-12 ${activeTab === 'all' ? 'border-t border-[#ded9cf] pt-16' : ''}`}>
            <div className="lg:col-span-4 space-y-2">
              <h2 className="font-display text-3xl sm:text-4xl text-[#08101c]">
                Analytical Provenance
              </h2>
              <p className="text-sm text-[#47505c] leading-relaxed">
                Batch records displayed below are explicitly labelled <strong>Synthetic Demo</strong> samples illustrating our HPLC UV-214 nm and ESI-MS schema. They are not genuine commercial lots.
              </p>
            </div>
            <div className="lg:col-span-8">
              {lots.length === 0 ? (
                <div className="border border-[#ded9cf] bg-[#f2f0eb] p-8 space-y-2">
                  <p className="text-sm font-medium text-[#08101c]">
                    No certificate uploaded for this lot yet
                  </p>
                  <p className="text-xs text-[#47505c] leading-relaxed">
                    Provenance documentation remains pending supplier qualification and third-party LC-MS verification.
                  </p>
                </div>
              ) : (
                <div className="space-y-10">
                  {lots.map((lot) => (
                    <div
                      key={lot.id}
                      className="border border-[#ded9cf] bg-white p-6 space-y-6"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#e5e0d7] pb-4">
                        <div>
                          <p className="font-mono-data text-sm font-semibold text-[#08101c]">
                            {lot.lotNumber}
                          </p>
                          <p className="text-xs text-[#5d6774]">
                            {lot.supplier?.name ?? lot.supplierId} · {lot.verificationStatus}
                          </p>
                        </div>
                        <span className="font-mono-data text-xs text-[#252c36]">
                          Purity: {lot.hplcPurityPercent !== null ? `${lot.hplcPurityPercent.toFixed(2)}%` : 'Unverified'}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <HplcChart data={lot.chromatogram} lotNumber={lot.lotNumber} />
                        <MassSpecChart data={lot.massSpectrum} theoreticalDa={lot.esiMsTheoreticalDa} />
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs pt-2">
                        <div>
                          <span className="text-[#5d6774] block">Observed Mass</span>
                          <span className="font-mono-data text-[#08101c]">
                            {lot.esiMsObservedDa ? `${lot.esiMsObservedDa.toFixed(2)} Da` : 'Pending'}
                          </span>
                        </div>
                        <div>
                          <span className="text-[#5d6774] block">Karl Fischer H2O</span>
                          <span className="font-mono-data text-[#08101c]">
                            {lot.waterContentPercent !== null ? `${lot.waterContentPercent}%` : 'Missing'}
                          </span>
                        </div>
                        <div>
                          <span className="text-[#5d6774] block">Residual TFA</span>
                          <span className="font-mono-data text-[#08101c]">
                            {lot.tfaContentPercent !== null ? `${lot.tfaContentPercent}%` : 'Missing'}
                          </span>
                        </div>
                        <div>
                          <span className="text-[#5d6774] block">SHA-256 Digest</span>
                          <span className="font-mono-data text-[#08101c] truncate block">
                            {lot.sha256Digest.slice(0, 14)}…
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {showSection('references') && (
          <section className={`grid grid-cols-1 lg:grid-cols-12 gap-12 ${activeTab === 'all' ? 'border-t border-[#ded9cf] pt-16' : ''}`}>
            <div className="lg:col-span-4 space-y-2">
              <h2 className="font-display text-3xl sm:text-4xl text-[#08101c]">
                Primary References
              </h2>
              <p className="text-sm text-[#47505c] leading-relaxed">
                Authoritative scientific, chemical registry, and regulatory citations checked {compound.reviewedAt}.
              </p>
            </div>
            <div className="lg:col-span-8 divide-y divide-[#ded9cf] border-t border-b border-[#ded9cf]">
              {compound.references.map((ref) => (
                <div
                  key={ref.id}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-0.5">
                    <p className="text-sm font-medium text-[#08101c]">{ref.title}</p>
                    <p className="text-xs text-[#5d6774]">
                      {ref.source} · {ref.year}
                      {ref.identifier ? ` · ${ref.identifier}` : ''}
                    </p>
                  </div>
                  <a
                    href={ref.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#08101c] hover:text-[#0e6f75] transition-colors whitespace-nowrap"
                  >
                    <span>Open Record</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
