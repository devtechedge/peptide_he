'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowUpRight, Check, Copy } from 'lucide-react';
import { MolecularScene } from './MolecularScene';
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
      className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-[#0ea5b7] transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0ea5b7]"
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5 text-emerald-600" />
          <span className="text-emerald-700">Copied</span>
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
  { id: 'all', label: 'Full Dossier' },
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
    <div className="bg-white min-h-screen">
      {/* Dark Dossier Hero */}
      <section className="bg-[#06080d] text-white border-b border-[#1b2434] py-14 lg:py-20">
        <div className="mx-auto max-w-[1360px] px-6 md:px-10">
          <Link
            href="/catalogue"
            className="inline-flex items-center gap-2 text-xs text-slate-400 hover:text-white transition-colors mb-10"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Research Catalogue</span>
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#22d3ee]">
                <span className="font-mono-data">{compound.code}</span>
                <span aria-hidden="true">·</span>
                <span>{compound.category}</span>
                <span aria-hidden="true">·</span>
                <span>{RegulatoryClassLabel(compound.regulatoryClass)}</span>
              </div>

              <h1 className="font-display text-5xl sm:text-6xl font-medium tracking-tight leading-none">
                {compound.name}
              </h1>
              <p className="text-lg text-slate-300 leading-relaxed">
                {compound.fullName}
              </p>
              <p className="text-sm text-slate-400 leading-relaxed max-w-xl">
                {compound.summary}
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 pt-6 border-t border-[#1b2434] text-xs">
                <div>
                  <span className="block text-slate-400">Molecular Weight</span>
                  <span className="font-mono-data text-base text-white mt-1 block">
                    {compound.molecularWeight.toFixed(2)} Da
                  </span>
                </div>
                <div>
                  <span className="block text-slate-400">CAS (Free Base)</span>
                  <span className="font-mono-data text-base text-white mt-1 block">
                    {compound.casFreeBase}
                  </span>
                </div>
                <div>
                  <span className="block text-slate-400">Residues</span>
                  <span className="font-mono-data text-base text-white mt-1 block">
                    {compound.residueCount} aa
                  </span>
                </div>
                <div>
                  <span className="block text-slate-400">PubChem CID</span>
                  <span className="font-mono-data text-base text-white mt-1 block">
                    {compound.pubchemCid}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-5 pt-4">
                <Link
                  href={`/compare?compounds=${compound.slug},tb-500,thymosin-beta-4`}
                  className="px-5 py-2.5 bg-white text-[#06080d] text-xs font-medium hover:bg-slate-200 transition-colors"
                >
                  Compare Molecule
                </Link>
                <Link
                  href={`/procurement?compound=${compound.slug}`}
                  className="text-xs font-medium text-slate-200 border-b border-slate-600 hover:border-[#22d3ee] hover:text-[#22d3ee] pb-1 transition-colors"
                >
                  Check Procurement Eligibility
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6 h-[320px] sm:h-[380px] border border-[#1b2434] bg-[#080d16] relative">
              <MolecularScene
                motif={compound.visualMotif}
                accentHex={compound.accentHex}
                residueCount={compound.residueCount}
                label={`Interactive 3D structural representation of ${compound.name}`}
              />
              <div className="sr-only">
                Molecular model of {compound.name} ({compound.residueCount} amino acid residues, molecular weight {compound.molecularWeight.toFixed(2)} daltons).
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Distinct Identity & Anti-Doping Notices */}
      {(compound.distinctIdentityNote || isWadaProhibited) && (
        <section className="bg-[#f5f7f9] border-b border-[#e1e6ed] py-5">
          <div className="mx-auto max-w-[1360px] px-6 md:px-10 space-y-2.5 text-sm text-[#0d131d] leading-relaxed">
            {compound.distinctIdentityNote && (
              <p>
                <strong className="font-semibold">Molecular Identity Notice: </strong>
                {compound.distinctIdentityNote}
              </p>
            )}
            {isWadaProhibited && (
              <p className="text-xs text-slate-700">
                <strong className="font-semibold text-[#06080d]">Not for Athletic Use · WADA 2026: </strong>
                {compound.wadaClass} — {compound.wadaStatus}.
              </p>
            )}
          </div>
        </section>
      )}

      {/* Sticky Editorial Section Tabs */}
      <nav
        aria-label="Dossier sections"
        className="sticky top-16 z-20 bg-white/95 border-b border-[#e1e6ed]"
      >
        <div className="mx-auto max-w-[1360px] px-6 md:px-10 flex items-center gap-6 overflow-x-auto">
          {DOSSIER_TABS.map((t) => {
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`relative py-4 text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0ea5b7] ${
                  active
                    ? 'text-[#06080d]'
                    : 'text-slate-500 hover:text-[#06080d]'
                }`}
              >
                {t.label}
                {active && (
                  <motion.span
                    layoutId="dossier-active-tab"
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute left-0 right-0 bottom-0 h-[2px] bg-[#0ea5b7]"
                  />
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Main Content Grid */}
      <div className="mx-auto max-w-[1360px] px-6 md:px-10 py-16 space-y-20">
        {/* 1. Molecular Identity & Sequence */}
        {showSection('identity') && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-4 space-y-2">
              <h2 className="font-display text-3xl text-[#06080d]">
                Molecular Identity
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Verified primary sequence, formula, identifiers, and compendial standing reviewed {compound.reviewedAt}.
              </p>
            </div>
            <div className="lg:col-span-8 space-y-6">
              <div className="border border-[#e1e6ed] bg-[#f8fafc] p-5 space-y-2">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-xs text-slate-500">One-Letter Sequence</span>
                  <CopyButton
                    value={compound.sequenceOneLetter}
                    label={`${compound.name} sequence`}
                  />
                </div>
                <p className="font-mono-data text-sm sm:text-base text-[#06080d] break-all leading-relaxed">
                  {compound.sequenceOneLetter}
                </p>
                <p className="text-xs text-slate-600 pt-1">{compound.sequenceThreeLetter}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-4 text-sm border-t border-[#e1e6ed] pt-6">
                <div className="flex justify-between items-center gap-4 border-b border-[#e1e6ed] pb-3">
                  <span className="text-slate-500">Molecular Formula</span>
                  <span className="font-mono-data text-[#06080d]">{compound.molecularFormula}</span>
                </div>
                <div className="flex justify-between items-center gap-4 border-b border-[#e1e6ed] pb-3">
                  <span className="text-slate-500">CAS (Free Base)</span>
                  <div className="inline-flex items-center gap-2">
                    <span className="font-mono-data text-[#06080d]">{compound.casFreeBase}</span>
                    <CopyButton value={compound.casFreeBase} label="CAS free base" />
                  </div>
                </div>
                <div className="flex justify-between items-center gap-4 border-b border-[#e1e6ed] pb-3">
                  <span className="text-slate-500">CAS (Salt Form)</span>
                  {compound.casSalt ? (
                    <div className="inline-flex items-center gap-2">
                      <span className="font-mono-data text-[#06080d]">{compound.casSalt}</span>
                      <CopyButton value={compound.casSalt} label="CAS salt form" />
                    </div>
                  ) : (
                    <span className="font-mono-data text-slate-500">Not established</span>
                  )}
                </div>
                <div className="flex justify-between items-center gap-4 border-b border-[#e1e6ed] pb-3">
                  <span className="text-slate-500">PubChem CID</span>
                  <div className="inline-flex items-center gap-2">
                    <span className="font-mono-data text-[#06080d]">{compound.pubchemCid}</span>
                    <CopyButton value={compound.pubchemCid} label="PubChem CID" />
                  </div>
                </div>
                <div className="flex justify-between items-center gap-4 border-b border-[#e1e6ed] pb-3">
                  <span className="text-slate-500">UniProt ID</span>
                  {compound.uniprotId ? (
                    <div className="inline-flex items-center gap-2">
                      <span className="font-mono-data text-[#06080d]">{compound.uniprotId}</span>
                      <CopyButton value={compound.uniprotId} label="UniProt ID" />
                    </div>
                  ) : (
                    <span className="font-mono-data text-slate-500">Not mapped (synthetic)</span>
                  )}
                </div>
                <div className="flex justify-between items-center gap-4 border-b border-[#e1e6ed] pb-3">
                  <span className="text-slate-500">USP Monograph</span>
                  <span className="text-[#06080d] text-right">{compound.uspMonograph}</span>
                </div>
                <div className="flex justify-between gap-4 border-b border-[#e1e6ed] pb-3 sm:col-span-2">
                  <span className="text-slate-500">Modifications</span>
                  <span className="text-[#06080d] text-right max-w-md">{compound.modifications}</span>
                </div>
                <div className="flex justify-between gap-4 border-b border-[#e1e6ed] pb-3 sm:col-span-2">
                  <span className="text-slate-500">WADA 2026 Status</span>
                  <span className="text-[#06080d] text-right max-w-md">
                    {compound.wadaClass} — {compound.wadaStatus}
                  </span>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* 2. Evidence & Safety Uncertainties */}
        {showSection('evidence') && (
          <section className={`grid grid-cols-1 lg:grid-cols-12 gap-12 ${activeTab === 'all' ? 'border-t border-[#e1e6ed] pt-16' : ''}`}>
            <div className="lg:col-span-4 space-y-2">
              <h2 className="font-display text-3xl text-[#06080d]">
                Evidence Classification
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Current tier: <span className="font-medium text-[#06080d]">{compound.evidenceTier}</span>. No dosing, injection, reconstitution, or therapeutic protocols are provided.
              </p>
            </div>
            <div className="lg:col-span-8 space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <h3 className="text-xs font-semibold tracking-wide text-[#06080d]">
                    Preclinical Literature
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {compound.preclinicalEvidence}
                  </p>
                </div>
                <div className="space-y-2">
                  <h3 className="text-xs font-semibold tracking-wide text-[#06080d]">
                    Human Clinical Evidence
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {compound.humanClinicalEvidence}
                  </p>
                </div>
              </div>

              <div className="space-y-3 border-t border-[#e1e6ed] pt-6">
                <h3 className="text-xs font-semibold tracking-wide text-[#06080d]">
                  Biological Mechanisms Discussed in Literature
                </h3>
                <ul className="space-y-2 text-sm text-slate-600">
                  {compound.biologicalMechanisms.map((m) => (
                    <li key={m} className="pb-2 border-b border-[#f1f5f9]">
                      {m}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 border-t border-[#e1e6ed] pt-6">
                <div className="space-y-3">
                  <h3 className="text-xs font-semibold tracking-wide text-[#06080d]">
                    Known Safety Uncertainties
                  </h3>
                  <ul className="space-y-2 text-sm text-slate-600 leading-relaxed">
                    {compound.safetyUncertainties.map((s) => (
                      <li key={s}>— {s}</li>
                    ))}
                  </ul>
                </div>
                <div className="space-y-3">
                  <h3 className="text-xs font-semibold tracking-wide text-[#06080d]">
                    Missing or Unverified Information
                  </h3>
                  <ul className="space-y-2 text-sm text-slate-600 leading-relaxed">
                    {compound.missingOrUnverified.map((g) => (
                      <li key={g}>△ {g}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {compound.clinicalTrials.length > 0 && (
                <div className="space-y-4 border-t border-[#e1e6ed] pt-6">
                  <h3 className="text-xs font-semibold tracking-wide text-[#06080d]">
                    Registered Clinical Trial Monitoring
                  </h3>
                  <div className="divide-y divide-[#e1e6ed] border border-[#e1e6ed]">
                    {compound.clinicalTrials.map((tr) => (
                      <div key={tr.nctId} className="p-4 space-y-1.5">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <span className="font-mono-data text-xs font-medium text-[#0ea5b7]">
                            {tr.nctId}
                          </span>
                          <span className="text-xs text-slate-500">
                            {tr.phase} · {tr.status}
                          </span>
                        </div>
                        <p className="text-sm font-medium text-[#06080d]">{tr.title}</p>
                        <p className="text-xs text-slate-600 leading-relaxed">{tr.summary}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {/* 3. Jurisdiction Compliance Matrix */}
        {showSection('regulatory') && (
          <section className={`grid grid-cols-1 lg:grid-cols-12 gap-12 ${activeTab === 'all' ? 'border-t border-[#e1e6ed] pt-16' : ''}`}>
            <div className="lg:col-span-4 space-y-3">
              <h2 className="font-display text-3xl text-[#06080d]">
                Jurisdiction Eligibility
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Live server-side compliance states across US, India, UK, and EU. Default posture is unavailable pending documented legal basis and reviewer approval.
              </p>
              <p className="text-xs text-slate-500 leading-relaxed">
                A &ldquo;Research Use Only&rdquo; label is not a legal exemption. Import, manufacture, compounding, or dispensing requires applicable statutory authority.
              </p>
              {globalEmergencyHold && (
                <p className="text-xs font-medium text-rose-700 pt-1">
                  ■ Global emergency compliance hold is active.
                </p>
              )}
            </div>
            <div className="lg:col-span-8 divide-y divide-[#e1e6ed] border-t border-b border-[#e1e6ed]">
              {(['US', 'IN', 'UK', 'EU'] as const).map((code) => {
                const note = compound.jurisdictionNotes[code];
                const row = eligibility.find((e) => e.jurisdiction === code);
                return (
                  <div key={code} className="py-6 space-y-2">
                    <div className="flex flex-wrap items-baseline justify-between gap-4">
                      <div className="flex items-baseline gap-3">
                        <span className="font-mono-data text-sm font-semibold text-[#06080d]">
                          {code}
                        </span>
                        <span className="text-sm font-medium text-slate-700">
                          {note.authority}
                        </span>
                      </div>
                      {row && <EligibilityText state={row.state} />}
                    </div>
                    <p className="text-xs font-medium text-slate-800">
                      {note.classification}
                    </p>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {note.summary}
                    </p>
                    <p className="text-xs text-slate-500">
                      Required legal basis: {note.legalBasisRequired}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* 4. Analytical Documentation (Synthetic Demo Lots) */}
        {showSection('provenance') && (
          <section className={`grid grid-cols-1 lg:grid-cols-12 gap-12 ${activeTab === 'all' ? 'border-t border-[#e1e6ed] pt-16' : ''}`}>
            <div className="lg:col-span-4 space-y-2">
              <h2 className="font-display text-3xl text-[#06080d]">
                Analytical Provenance
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Batch records displayed below are explicitly labelled <strong>Synthetic Demo</strong> samples illustrating our HPLC UV-214 nm and ESI-MS schema. They are not genuine commercial lots.
              </p>
            </div>
            <div className="lg:col-span-8">
              {lots.length === 0 ? (
                <div className="border border-[#e1e6ed] bg-[#f8fafc] p-8 space-y-2">
                  <p className="text-sm font-medium text-[#06080d]">
                    No certificate uploaded for this lot yet
                  </p>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Provenance documentation remains pending supplier qualification and third-party LC-MS verification.
                  </p>
                </div>
              ) : (
                <div className="space-y-10">
                  {lots.map((lot) => (
                    <div
                      key={lot.id}
                      className="border border-[#e1e6ed] p-6 space-y-6"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#e1e6ed] pb-4">
                        <div>
                          <p className="font-mono-data text-sm font-semibold text-[#06080d]">
                            {lot.lotNumber}
                          </p>
                          <p className="text-xs text-slate-500">
                            {lot.supplier?.name ?? lot.supplierId} · {lot.verificationStatus}
                          </p>
                        </div>
                        <span className="font-mono-data text-xs text-slate-600">
                          Purity: {lot.hplcPurityPercent !== null ? `${lot.hplcPurityPercent.toFixed(2)}%` : 'Unverified'}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <HplcChart data={lot.chromatogram} lotNumber={lot.lotNumber} />
                        <MassSpecChart data={lot.massSpectrum} theoreticalDa={lot.esiMsTheoreticalDa} />
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs pt-2">
                        <div>
                          <span className="text-slate-500 block">Observed Mass</span>
                          <span className="font-mono-data text-[#06080d]">
                            {lot.esiMsObservedDa ? `${lot.esiMsObservedDa.toFixed(2)} Da` : 'Pending'}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-500 block">Karl Fischer H2O</span>
                          <span className="font-mono-data text-[#06080d]">
                            {lot.waterContentPercent !== null ? `${lot.waterContentPercent}%` : 'Missing'}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-500 block">Residual TFA</span>
                          <span className="font-mono-data text-[#06080d]">
                            {lot.tfaContentPercent !== null ? `${lot.tfaContentPercent}%` : 'Missing'}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-500 block">SHA-256 Digest</span>
                          <span className="font-mono-data text-[#06080d] truncate block">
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

        {/* 5. Primary References */}
        {showSection('references') && (
          <section className={`grid grid-cols-1 lg:grid-cols-12 gap-12 ${activeTab === 'all' ? 'border-t border-[#e1e6ed] pt-16' : ''}`}>
            <div className="lg:col-span-4 space-y-2">
              <h2 className="font-display text-3xl text-[#06080d]">
                Primary References
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Authoritative scientific, chemical registry, and regulatory citations checked {compound.reviewedAt}.
              </p>
            </div>
            <div className="lg:col-span-8 divide-y divide-[#e1e6ed] border-t border-b border-[#e1e6ed]">
              {compound.references.map((ref) => (
                <div
                  key={ref.id}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-0.5">
                    <p className="text-sm font-medium text-[#06080d]">{ref.title}</p>
                    <p className="text-xs text-slate-500">
                      {ref.source} · {ref.year}
                      {ref.identifier ? ` · ${ref.identifier}` : ''}
                    </p>
                  </div>
                  <a
                    href={ref.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#06080d] hover:text-[#0ea5b7] transition-colors whitespace-nowrap"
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
