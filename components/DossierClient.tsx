'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowUpRight, Box, Check, Copy, Image as ImageIcon } from 'lucide-react';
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
      className="inline-flex items-center gap-1 text-[11px] font-medium text-muted hover:text-petrol transition-colors shrink-0 cursor-pointer"
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5 text-verified" />
          <span className="text-verified">Copied</span>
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

interface HeroTheme {
  headerSurface: 'light' | 'mineral' | 'dark';
  wrapper: string;
  backLink: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  body: string;
  divider: string;
  statLabel: string;
  statValue: string;
  primaryBtn: string;
  secondaryLink: string;
  frame: string;
  caption: string;
  sceneTheme: 'light' | 'dark';
  plateSrc: string | null;
  plateAlt: string;
}

function getHeroTheme(compound: Compound): HeroTheme {
  if (compound.slug === 'tb-500') {
    return {
      headerSurface: 'dark',
      wrapper: 'bg-ink text-on-ink border-b border-ink-line',
      backLink: 'text-on-ink-muted hover:text-on-ink',
      eyebrow: 'text-metal-soft',
      title: 'text-on-ink',
      subtitle: 'text-on-ink/90',
      body: 'text-on-ink/75',
      divider: 'border-ink-line',
      statLabel: 'text-on-ink-muted',
      statValue: 'text-on-ink',
      primaryBtn: 'bg-metal text-ink hover:bg-metal-soft',
      secondaryLink: 'text-on-ink/85 border-ink-line hover:border-metal-soft hover:text-metal-soft',
      frame: 'border-ink-line bg-ink-elevated',
      caption: 'text-on-ink-muted',
      sceneTheme: 'dark',
      plateSrc: '/images/atlas-tb500-plate.jpg',
      plateAlt: 'Dark mineral studio specimen plate representing TB-500 Ac-LKKTETQ heptapeptide',
    };
  }

  if (compound.slug === 'thymosin-beta-4') {
    return {
      headerSurface: 'light',
      wrapper: 'bg-sage-soft/75 text-primary border-b border-sage-deep/20',
      backLink: 'text-secondary hover:text-ink',
      eyebrow: 'text-sage-deep',
      title: 'text-ink',
      subtitle: 'text-ink/85',
      body: 'text-secondary',
      divider: 'border-sage-deep/20',
      statLabel: 'text-secondary',
      statValue: 'text-ink',
      primaryBtn: 'bg-sage-deep text-on-ink hover:bg-ink',
      secondaryLink: 'text-sage-deep border-sage-deep/40 hover:border-ink hover:text-ink',
      frame: 'border-sage-deep/25 bg-paper/70',
      caption: 'text-secondary',
      sceneTheme: 'light',
      plateSrc: '/images/atlas-tb4-plate.jpg',
      plateAlt: 'Editorial specimen plate representing full-length 43-residue Thymosin beta-4',
    };
  }

  if (compound.slug === 'bpc-157') {
    return {
      headerSurface: 'light',
      wrapper: 'bg-paper text-primary border-b border-hairline',
      backLink: 'text-secondary hover:text-ink',
      eyebrow: 'text-petrol',
      title: 'text-ink',
      subtitle: 'text-ink/85',
      body: 'text-secondary',
      divider: 'border-hairline-strong',
      statLabel: 'text-muted',
      statValue: 'text-ink',
      primaryBtn: 'bg-ink text-on-ink hover:bg-petrol',
      secondaryLink: 'text-petrol border-hairline-strong hover:border-petrol hover:text-ink',
      frame: 'border-hairline-strong bg-mineral/50',
      caption: 'text-muted',
      sceneTheme: 'light',
      plateSrc: '/images/atlas-bpc157-plate.jpg',
      plateAlt: 'Editorial studio specimen plate representing BPC-157 pentadecapeptide',
    };
  }

  return {
    headerSurface: 'mineral',
    wrapper: 'bg-mineral text-primary border-b border-hairline-strong',
    backLink: 'text-secondary hover:text-ink',
    eyebrow: 'text-petrol',
    title: 'text-ink',
    subtitle: 'text-ink/85',
    body: 'text-secondary',
    divider: 'border-hairline-strong',
    statLabel: 'text-muted',
    statValue: 'text-ink',
    primaryBtn: 'bg-ink text-on-ink hover:bg-petrol',
    secondaryLink: 'text-petrol border-hairline-strong hover:border-petrol hover:text-ink',
    frame: 'border-hairline-strong bg-surface',
    caption: 'text-muted',
    sceneTheme: 'light',
    plateSrc: null,
    plateAlt: '',
  };
}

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
  const hero = getHeroTheme(compound);
  const [activeTab, setActiveTab] = useState<DossierTabId>('all');
  const [visualMode, setVisualMode] = useState<'plate' | '3d'>(
    hero.plateSrc ? 'plate' : '3d'
  );

  const isWadaProhibited =
    /S0|S1|S2|S4|S5|Prohibited/i.test(compound.wadaClass) ||
    /Prohibited/i.test(compound.wadaStatus);

  const showSection = (id: Exclude<DossierTabId, 'all'>) =>
    activeTab === 'all' || activeTab === id;

  return (
    <div className="bg-paper min-h-screen text-primary">
      {/* Compound-Specific Monograph Opening */}
      <section
        data-header-surface={hero.headerSurface}
        className={`${hero.wrapper} py-12 lg:py-20`}
      >
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <Link
            href="/catalogue"
            className={`inline-flex items-center gap-2 text-[12px] font-medium transition-colors mb-10 ${hero.backLink}`}
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Molecular Catalogue</span>
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div
                className={`flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] ${hero.eyebrow}`}
              >
                <span className="tabular-nums">{compound.code}</span>
                <span aria-hidden="true">·</span>
                <span className="font-sans tracking-[0.06em]">{compound.category}</span>
                <span aria-hidden="true">·</span>
                <span className="font-sans tracking-[0.06em]">
                  {RegulatoryClassLabel(compound.regulatoryClass)}
                </span>
              </div>

              <h1
                className={`font-serif text-[clamp(2.8rem,5.2vw,4.6rem)] font-normal tracking-[-0.025em] leading-[1.03] ${hero.title}`}
              >
                {compound.name}
              </h1>
              <p className={`text-[18px] leading-relaxed ${hero.subtitle}`}>
                {compound.fullName}
              </p>
              <p className={`text-[15px] leading-[1.7] max-w-xl ${hero.body}`}>
                {compound.summary}
              </p>

              <div
                className={`grid grid-cols-2 sm:grid-cols-4 gap-6 pt-6 border-t text-[12px] ${hero.divider}`}
              >
                <div>
                  <span className={`block font-mono text-[10px] uppercase tracking-[0.12em] ${hero.statLabel}`}>
                    Free Base MW
                  </span>
                  <span className={`font-mono text-[15px] font-medium mt-1 block tabular-nums ${hero.statValue}`}>
                    {compound.molecularWeight.toFixed(2)} g/mol
                  </span>
                </div>
                <div>
                  <span className={`block font-mono text-[10px] uppercase tracking-[0.12em] ${hero.statLabel}`}>
                    CAS (Free Base)
                  </span>
                  <span className={`font-mono text-[15px] font-medium mt-1 block tabular-nums ${hero.statValue}`}>
                    {compound.casFreeBase}
                  </span>
                </div>
                <div>
                  <span className={`block font-mono text-[10px] uppercase tracking-[0.12em] ${hero.statLabel}`}>
                    Residues
                  </span>
                  <span className={`font-mono text-[15px] font-medium mt-1 block tabular-nums ${hero.statValue}`}>
                    {compound.residueCount} aa
                  </span>
                </div>
                <div>
                  <span className={`block font-mono text-[10px] uppercase tracking-[0.12em] ${hero.statLabel}`}>
                    PubChem CID
                  </span>
                  <span className={`font-mono text-[15px] font-medium mt-1 block tabular-nums ${hero.statValue}`}>
                    {compound.pubchemCid}
                  </span>
                </div>
              </div>

              {compound.molecularWeightSaltForm && (
                <p className={`font-mono text-[12px] ${hero.eyebrow}`}>
                  Salt-Form Reference: {compound.molecularWeightSaltForm}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-6 pt-2">
                <Link
                  href={`/compare?compounds=${compound.slug},tb-500,thymosin-beta-4`}
                  className={`px-5 py-3 text-[12px] font-medium rounded-[2px] transition-colors ${hero.primaryBtn}`}
                >
                  Compare Molecule
                </Link>
                <Link
                  href={`/procurement?compound=${compound.slug}`}
                  className={`text-[12px] font-medium border-b pb-1 transition-colors ${hero.secondaryLink}`}
                >
                  Check Procurement Eligibility
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6 flex flex-col">
              {hero.plateSrc && (
                <div className="flex items-center justify-end gap-1.5 mb-2.5">
                  <button
                    type="button"
                    onClick={() => setVisualMode('plate')}
                    aria-pressed={visualMode === 'plate'}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[2px] font-mono text-[10px] uppercase tracking-[0.12em] border transition-colors cursor-pointer ${
                      visualMode === 'plate'
                        ? hero.sceneTheme === 'dark'
                          ? 'bg-metal text-ink border-metal'
                          : 'bg-ink text-on-ink border-ink'
                        : hero.sceneTheme === 'dark'
                        ? 'text-on-ink-muted border-ink-line hover:text-on-ink'
                        : 'text-secondary border-hairline-strong hover:text-ink'
                    }`}
                  >
                    <ImageIcon className="h-3 w-3" />
                    <span>Specimen Plate</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setVisualMode('3d')}
                    aria-pressed={visualMode === '3d'}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[2px] font-mono text-[10px] uppercase tracking-[0.12em] border transition-colors cursor-pointer ${
                      visualMode === '3d'
                        ? hero.sceneTheme === 'dark'
                          ? 'bg-metal text-ink border-metal'
                          : 'bg-ink text-on-ink border-ink'
                        : hero.sceneTheme === 'dark'
                        ? 'text-on-ink-muted border-ink-line hover:text-on-ink'
                        : 'text-secondary border-hairline-strong hover:text-ink'
                    }`}
                  >
                    <Box className="h-3 w-3" />
                    <span>3D Sculpture</span>
                  </button>
                </div>
              )}

              <div
                className={`h-[320px] sm:h-[390px] border rounded-[2px] overflow-hidden relative ${hero.frame}`}
              >
                {visualMode === 'plate' && hero.plateSrc ? (
                  <Image
                    src={hero.plateSrc}
                    alt={hero.plateAlt}
                    fill
                    sizes="(min-width: 1024px) 48vw, 95vw"
                    referrerPolicy="no-referrer"
                    className="object-cover"
                  />
                ) : (
                  <LazyMolecularScene
                    motif={compound.visualMotif}
                    accentHex={compound.accentHex}
                    theme={hero.sceneTheme}
                    ariaLabel={`Representative conceptual 3D conformation of ${compound.name}`}
                  />
                )}
              </div>

              <p className={`mt-2.5 text-[11px] font-mono ${hero.caption}`}>
                {visualMode === 'plate' && hero.plateSrc
                  ? 'Editorial studio specimen plate · Conceptual visual representation'
                  : 'Representative conceptual visualisation · not experimentally determined coordinates'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Distinct Identity & Anti-Doping Notices */}
      {(compound.distinctIdentityNote || compound.chemicalFormNote || isWadaProhibited) && (
        <section
          data-header-surface="mineral"
          className="bg-mineral border-b border-hairline-strong py-5"
        >
          <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 space-y-2 text-[13px] text-ink leading-relaxed">
            {compound.distinctIdentityNote && (
              <p>
                <strong className="font-semibold">Molecular Identity Notice: </strong>
                {compound.distinctIdentityNote}
              </p>
            )}
            {compound.chemicalFormNote && (
              <p className="text-secondary">
                <strong className="font-semibold text-ink">Salt &amp; Chemical Form Note: </strong>
                {compound.chemicalFormNote}
              </p>
            )}
            {isWadaProhibited && (
              <p className="text-[12px] text-secondary">
                <strong className="font-semibold text-blocked">
                  Not for Athletic Use · WADA 2026:{' '}
                </strong>
                {compound.wadaClass} — {compound.wadaStatus}.
              </p>
            )}
          </div>
        </section>
      )}

      {/* Sticky Editorial Section Tabs */}
      <nav
        aria-label="Monograph sections"
        className="sticky top-[72px] z-20 bg-paper/95 backdrop-blur-sm border-b border-hairline-strong"
      >
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 flex items-center gap-6 overflow-x-auto">
          {DOSSIER_TABS.map((t) => {
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`relative py-4 text-[12px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  active ? 'text-ink' : 'text-muted hover:text-ink'
                }`}
              >
                {t.label}
                {active && (
                  <motion.span
                    layoutId="dossier-active-tab"
                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute left-0 right-0 bottom-0 h-[2px] bg-petrol"
                  />
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Main Content Grid */}
      <div
        data-header-surface="light"
        className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-16 space-y-20"
      >
        {showSection('identity') && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-4 space-y-2">
              <h2 className="font-serif text-[34px] leading-tight text-ink">
                Molecular Identity
              </h2>
              <p className="text-[14px] text-secondary leading-relaxed">
                Primary sequence, molecular formula, salt-form notes, identifiers, and
                compendial standing reviewed {compound.reviewedAt}.
              </p>
            </div>
            <div className="lg:col-span-8 space-y-6">
              <div className="border border-hairline-strong bg-mineral rounded-[2px] p-6 space-y-2">
                <div className="flex items-center justify-between gap-4">
                  <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
                    One-Letter Sequence
                  </span>
                  <CopyButton
                    value={compound.sequenceOneLetter}
                    label={`${compound.name} sequence`}
                  />
                </div>
                <p className="font-mono text-[14px] sm:text-[15px] text-ink break-all leading-relaxed">
                  {compound.sequenceOneLetter}
                </p>
                <p className="text-[12px] text-secondary pt-1">
                  {compound.sequenceThreeLetter}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-4 text-[13px] border-t border-hairline-strong pt-6">
                <div className="flex justify-between items-center gap-4 border-b border-hairline pb-3">
                  <span className="text-muted">Molecular Formula</span>
                  <span className="font-mono text-ink">{compound.molecularFormula}</span>
                </div>
                <div className="flex justify-between items-center gap-4 border-b border-hairline pb-3">
                  <span className="text-muted">Free Base MW</span>
                  <span className="font-mono text-ink tabular-nums">
                    {compound.molecularWeight.toFixed(2)} g/mol
                  </span>
                </div>
                <div className="flex justify-between items-center gap-4 border-b border-hairline pb-3 sm:col-span-2">
                  <span className="text-muted">Salt Form MW</span>
                  <span className="font-mono text-petrol text-right">
                    {compound.molecularWeightSaltForm ?? 'Not established (free base reference)'}
                  </span>
                </div>
                <div className="flex justify-between items-center gap-4 border-b border-hairline pb-3">
                  <span className="text-muted">CAS (Free Base)</span>
                  <div className="inline-flex items-center gap-2">
                    <span className="font-mono text-ink tabular-nums">
                      {compound.casFreeBase}
                    </span>
                    <CopyButton value={compound.casFreeBase} label="CAS free base" />
                  </div>
                </div>
                <div className="flex justify-between items-center gap-4 border-b border-hairline pb-3">
                  <span className="text-muted">CAS (Salt Form)</span>
                  {compound.casSalt ? (
                    <div className="inline-flex items-center gap-2">
                      <span className="font-mono text-ink tabular-nums">
                        {compound.casSalt}
                      </span>
                      <CopyButton value={compound.casSalt} label="CAS salt form" />
                    </div>
                  ) : (
                    <span className="font-mono text-muted">Not established</span>
                  )}
                </div>
                <div className="flex justify-between items-center gap-4 border-b border-hairline pb-3">
                  <span className="text-muted">PubChem CID</span>
                  <div className="inline-flex items-center gap-2">
                    <span className="font-mono text-ink tabular-nums">
                      {compound.pubchemCid}
                    </span>
                    <CopyButton value={compound.pubchemCid} label="PubChem CID" />
                  </div>
                </div>
                <div className="flex justify-between items-center gap-4 border-b border-hairline pb-3">
                  <span className="text-muted">UniProt ID</span>
                  {compound.uniprotId ? (
                    <div className="inline-flex items-center gap-2">
                      <span className="font-mono text-ink">{compound.uniprotId}</span>
                      <CopyButton value={compound.uniprotId} label="UniProt ID" />
                    </div>
                  ) : (
                    <span className="font-mono text-muted">Not mapped (synthetic)</span>
                  )}
                </div>
                <div className="flex justify-between items-center gap-4 border-b border-hairline pb-3 sm:col-span-2">
                  <span className="text-muted">USP Monograph</span>
                  <span className="text-ink text-right">{compound.uspMonograph}</span>
                </div>
                <div className="flex justify-between gap-4 border-b border-hairline pb-3 sm:col-span-2">
                  <span className="text-muted">Modifications</span>
                  <span className="text-ink text-right max-w-md">
                    {compound.modifications}
                  </span>
                </div>
                <div className="flex justify-between gap-4 border-b border-hairline pb-3 sm:col-span-2">
                  <span className="text-muted">WADA 2026 Status</span>
                  <span className="text-ink text-right max-w-md">
                    {compound.wadaClass} — {compound.wadaStatus}
                  </span>
                </div>
              </div>
            </div>
          </section>
        )}

        {showSection('evidence') && (
          <section
            className={`grid grid-cols-1 lg:grid-cols-12 gap-12 ${
              activeTab === 'all' ? 'border-t border-hairline-strong pt-16' : ''
            }`}
          >
            <div className="lg:col-span-4 space-y-2">
              <h2 className="font-serif text-[34px] leading-tight text-ink">
                Evidence Classification
              </h2>
              <p className="text-[14px] text-secondary leading-relaxed">
                Current tier:{' '}
                <span className="font-medium text-ink">{compound.evidenceTier}</span>. No
                dosing, injection, reconstitution, or therapeutic protocols are provided.
              </p>
            </div>
            <div className="lg:col-span-8 space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <h3 className="font-mono text-[11px] font-medium tracking-[0.12em] uppercase text-petrol">
                    Preclinical Literature
                  </h3>
                  <p className="text-[14px] text-secondary leading-[1.72]">
                    {compound.preclinicalEvidence}
                  </p>
                </div>
                <div className="space-y-2">
                  <h3 className="font-mono text-[11px] font-medium tracking-[0.12em] uppercase text-petrol">
                    Human Clinical Evidence
                  </h3>
                  <p className="text-[14px] text-secondary leading-[1.72]">
                    {compound.humanClinicalEvidence}
                  </p>
                </div>
              </div>

              <div className="space-y-3 border-t border-hairline pt-6">
                <h3 className="font-mono text-[11px] font-medium tracking-[0.12em] uppercase text-ink">
                  Biological Mechanisms Discussed in Literature
                </h3>
                <ul className="space-y-2 text-[14px] text-secondary">
                  {compound.biologicalMechanisms.map((m) => (
                    <li key={m} className="pb-2 border-b border-hairline">
                      {m}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 border-t border-hairline pt-6">
                <div className="space-y-3">
                  <h3 className="font-mono text-[11px] font-medium tracking-[0.12em] uppercase text-ink">
                    Known Safety Uncertainties
                  </h3>
                  <ul className="space-y-2 text-[14px] text-secondary leading-relaxed">
                    {compound.safetyUncertainties.map((s) => (
                      <li key={s}>— {s}</li>
                    ))}
                  </ul>
                </div>
                <div className="space-y-3">
                  <h3 className="font-mono text-[11px] font-medium tracking-[0.12em] uppercase text-review">
                    Missing or Unverified Information
                  </h3>
                  <ul className="space-y-2 text-[14px] text-secondary leading-relaxed">
                    {compound.missingOrUnverified.map((g) => (
                      <li key={g}>△ {g}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {compound.clinicalTrials.length > 0 && (
                <div className="space-y-4 border-t border-hairline pt-6">
                  <h3 className="font-mono text-[11px] font-medium tracking-[0.12em] uppercase text-ink">
                    Registered Clinical Trial Monitoring
                  </h3>
                  <div className="divide-y divide-hairline border border-hairline-strong rounded-[2px] bg-mineral/60">
                    {compound.clinicalTrials.map((tr) => (
                      <div key={tr.nctId} className="p-5 space-y-1.5">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <span className="font-mono text-[12px] font-medium text-petrol tabular-nums">
                            {tr.nctId}
                          </span>
                          <span className="text-[12px] text-muted">
                            {tr.phase} · {tr.status}
                          </span>
                        </div>
                        <p className="text-[14px] font-medium text-ink">{tr.title}</p>
                        <p className="text-[12px] text-secondary leading-relaxed">
                          {tr.summary}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {showSection('regulatory') && (
          <section
            className={`grid grid-cols-1 lg:grid-cols-12 gap-12 ${
              activeTab === 'all' ? 'border-t border-hairline-strong pt-16' : ''
            }`}
          >
            <div className="lg:col-span-4 space-y-3">
              <h2 className="font-serif text-[34px] leading-tight text-ink">
                Jurisdiction Eligibility
              </h2>
              <p className="text-[14px] text-secondary leading-relaxed">
                Live server-side compliance states across US, India, UK, and EU. Default
                posture is unavailable pending documented legal basis and reviewer
                approval.
              </p>
              <p className="text-[12px] text-muted leading-relaxed">
                A &ldquo;Research Use Only&rdquo; label is not a legal exemption. Import,
                manufacture, compounding, or dispensing requires applicable statutory
                authority.
              </p>
              {globalEmergencyHold && (
                <p className="text-[12px] font-medium text-blocked pt-1">
                  ■ Global emergency compliance hold is active.
                </p>
              )}
            </div>
            <div className="lg:col-span-8 divide-y divide-hairline border-t border-b border-hairline-strong">
              {(['US', 'IN', 'UK', 'EU'] as const).map((code) => {
                const note = compound.jurisdictionNotes[code];
                const row = eligibility.find((e) => e.jurisdiction === code);
                return (
                  <div key={code} className="py-6 space-y-2">
                    <div className="flex flex-wrap items-baseline justify-between gap-4">
                      <div className="flex items-baseline gap-3">
                        <span className="font-mono text-[13px] font-semibold text-ink">
                          {code}
                        </span>
                        <span className="text-[14px] font-medium text-secondary">
                          {note.authority}
                        </span>
                      </div>
                      {row && <EligibilityText state={row.state} />}
                    </div>
                    <p className="text-[12px] font-medium text-ink">
                      {note.classification}
                    </p>
                    <p className="text-[14px] text-secondary leading-[1.68]">
                      {note.summary}
                    </p>
                    <p className="text-[12px] text-muted">
                      Required legal basis: {note.legalBasisRequired}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {showSection('provenance') && (
          <section
            className={`grid grid-cols-1 lg:grid-cols-12 gap-12 ${
              activeTab === 'all' ? 'border-t border-hairline-strong pt-16' : ''
            }`}
          >
            <div className="lg:col-span-4 space-y-2">
              <h2 className="font-serif text-[34px] leading-tight text-ink">
                Analytical Provenance
              </h2>
              <p className="text-[14px] text-secondary leading-relaxed">
                Batch records displayed below are explicitly labelled{' '}
                <strong>Synthetic Demo</strong> samples illustrating our HPLC UV-214 nm
                and ESI-MS schema. They are not genuine commercial lots.
              </p>
            </div>
            <div className="lg:col-span-8">
              {lots.length === 0 ? (
                <div className="border border-hairline-strong bg-mineral rounded-[2px] p-8 space-y-2">
                  <p className="text-[14px] font-medium text-ink">
                    No certificate uploaded for this lot yet
                  </p>
                  <p className="text-[12px] text-secondary leading-relaxed">
                    Provenance documentation remains pending supplier qualification and
                    third-party LC-MS verification.
                  </p>
                </div>
              ) : (
                <div className="space-y-10">
                  {lots.map((lot) => (
                    <div
                      key={lot.id}
                      className="border border-hairline-strong bg-surface rounded-[2px] p-6 space-y-6"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-hairline pb-4">
                        <div>
                          <p className="font-mono text-[14px] font-semibold text-ink tabular-nums">
                            {lot.lotNumber}
                          </p>
                          <p className="text-[12px] text-muted">
                            {lot.supplier?.name ?? lot.supplierId} ·{' '}
                            {lot.verificationStatus}
                          </p>
                        </div>
                        <span className="font-mono text-[12px] text-secondary tabular-nums">
                          Purity:{' '}
                          {lot.hplcPurityPercent !== null
                            ? `${lot.hplcPurityPercent.toFixed(2)}%`
                            : 'Unverified'}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <HplcChart data={lot.chromatogram} lotNumber={lot.lotNumber} />
                        <MassSpecChart
                          data={lot.massSpectrum}
                          theoreticalDa={lot.esiMsTheoreticalDa}
                        />
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-[12px] pt-2">
                        <div>
                          <span className="text-muted block">Observed Mass</span>
                          <span className="font-mono text-ink tabular-nums">
                            {lot.esiMsObservedDa
                              ? `${lot.esiMsObservedDa.toFixed(2)} Da`
                              : 'Pending'}
                          </span>
                        </div>
                        <div>
                          <span className="text-muted block">Karl Fischer H₂O</span>
                          <span className="font-mono text-ink tabular-nums">
                            {lot.waterContentPercent !== null
                              ? `${lot.waterContentPercent}%`
                              : 'Missing'}
                          </span>
                        </div>
                        <div>
                          <span className="text-muted block">Residual TFA</span>
                          <span className="font-mono text-ink tabular-nums">
                            {lot.tfaContentPercent !== null
                              ? `${lot.tfaContentPercent}%`
                              : 'Missing'}
                          </span>
                        </div>
                        <div>
                          <span className="text-muted block">SHA-256 Digest</span>
                          <span className="font-mono text-ink truncate block">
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
          <section
            className={`grid grid-cols-1 lg:grid-cols-12 gap-12 ${
              activeTab === 'all' ? 'border-t border-hairline-strong pt-16' : ''
            }`}
          >
            <div className="lg:col-span-4 space-y-2">
              <h2 className="font-serif text-[34px] leading-tight text-ink">
                Primary References
              </h2>
              <p className="text-[14px] text-secondary leading-relaxed">
                Authoritative scientific, chemical registry, and regulatory citations
                checked {compound.reviewedAt}.
              </p>
            </div>
            <div className="lg:col-span-8 divide-y divide-hairline border-t border-b border-hairline-strong">
              {compound.references.map((ref) => (
                <div
                  key={ref.id}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-0.5">
                    <p className="text-[14px] font-medium text-ink">{ref.title}</p>
                    <p className="text-[12px] text-muted">
                      {ref.source} · {ref.year}
                      {ref.identifier ? ` · ${ref.identifier}` : ''}
                    </p>
                  </div>
                  <a
                    href={ref.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[12px] font-medium text-petrol hover:text-ink transition-colors whitespace-nowrap"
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
