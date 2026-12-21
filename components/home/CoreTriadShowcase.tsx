import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { CurtainReveal, EditorialReveal } from '@/components/MotionPrimitives';
import {
  BpcLinearSchematic,
  Tb4DomainMap,
  Tb500AlignmentDiagram,
} from '@/components/MolecularDiagrams';
import {
  formatMass,
  formatMolecularFormula,
  getCoreTriad,
} from '@/lib/domain/chemistry';

export function CoreTriadShowcase() {
  const {
    bpc157,
    tb500,
    tb4,
    tb4ToTb500MassRatio,
    tb500OffsetInTb4,
    tb500EndInTb4,
    tb500AcetateApproxMw,
  } = getCoreTriad();

  return (
    <div id="core-triad" className="divide-y divide-hairline">
      {/* PLATE 01 — BPC-157: Wide Broadsheet Exhibition Layout */}
      <section data-header-surface="light" className="bg-surface text-primary">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-20 lg:py-28 space-y-12">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
            <EditorialReveal className="lg:col-span-7 space-y-3">
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-petrol tabular-nums">
                Plate 01 · {bpc157.code} · {bpc157.category}
              </p>
              <h2 className="font-serif text-[clamp(2.8rem,5.4vw,4.6rem)] leading-[1.01] tracking-[-0.03em] text-ink">
                {bpc157.name}
              </h2>
            </EditorialReveal>
            <EditorialReveal
              delay={0.08}
              className="lg:col-span-5 lg:text-right space-y-1.5 font-mono text-[12px] text-secondary tabular-nums"
            >
              <p>CAS {bpc157.casFreeBase}</p>
              <p>
                {formatMolecularFormula(bpc157.molecularFormula)} ·{' '}
                {formatMass(bpc157.molecularWeight)} (free base)
              </p>
              <p className="text-muted">PubChem CID {bpc157.pubchemCid}</p>
            </EditorialReveal>
          </div>

          <div className="space-y-2.5">
            <CurtainReveal className="relative aspect-[16/9] sm:aspect-[21/9] w-full rounded-[2px] border border-hairline bg-mineral">
              <Image
                src="/images/atlas-bpc157-plate.jpg"
                alt="Wide studio specimen plate representing the linear 15-residue BPC-157 pentadecapeptide"
                fill
                sizes="(min-width: 1280px) 1344px, 95vw"
                referrerPolicy="no-referrer"
                className="object-cover"
              />
            </CurtainReveal>
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
              <span>Editorial studio plate · Conceptual visual representation</span>
              <span>Not experimentally determined coordinates</span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start pt-2">
            <EditorialReveal className="lg:col-span-5 space-y-6">
              <p className="text-[15px] leading-[1.72] text-secondary">
                A synthetic {bpc157.residueCount}-amino-acid sequence examined in
                preclinical vascular and connective-tissue models. The October 2026{' '}
                <em className="italic text-ink">Acta Orthopaedica Belgica</em> PRISMA
                systematic review (PMID 42885452) identified only three small
                non-randomized human reports totalling{' '}
                <strong className="font-semibold text-ink">N = 30</strong> participants,
                zero RCTs, and GRADE certainty rated <em className="italic">very low</em>.
              </p>
              <dl className="grid grid-cols-3 gap-6 border-t border-hairline pt-5 text-[13px]">
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                    Human Data
                  </dt>
                  <dd className="mt-1 font-medium text-ink tabular-nums">
                    N = 30 · 0 RCTs
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                    WADA 2026
                  </dt>
                  <dd className="mt-1 font-medium text-blocked">
                    {bpc157.wadaClass.split('—')[0].trim()}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                    Salt Note
                  </dt>
                  <dd className="mt-1 font-medium text-ink">Acetate (App. A)</dd>
                </div>
              </dl>
              <Link
                href={`/compounds/${bpc157.slug}`}
                className="inline-flex items-center gap-2 font-medium text-[14px] text-petrol hover:text-ink transition-colors group"
              >
                <span>Open {bpc157.name} Monograph</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
            </EditorialReveal>

            <EditorialReveal
              delay={0.08}
              className="lg:col-span-7 border border-hairline-strong bg-paper/75 rounded-[2px] p-5 sm:p-6"
            >
              <BpcLinearSchematic />
            </EditorialReveal>
          </div>
        </div>
      </section>

      {/* PLATE 02 — TB-500: Monumental Dark Ink Vault Composition */}
      <section data-header-surface="dark" className="bg-ink text-on-ink">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-20 lg:py-28 space-y-12">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
            {/* Left flank: identity */}
            <EditorialReveal className="lg:col-span-3 space-y-4">
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-metal-soft tabular-nums">
                Plate 02 · {tb500.code}
              </p>
              <h2 className="font-serif text-[clamp(2.6rem,4.5vw,3.9rem)] leading-[1.03] tracking-[-0.025em] text-on-ink">
                {tb500.name}
              </h2>
              <p className="font-mono text-[14px] text-metal-soft">
                {tb500.sequenceOneLetter}
              </p>
              <p className="text-[14px] leading-[1.68] text-on-ink/78">
                Commercial labels routinely conflate TB-500 with full-length Thymosin
                β4. Analytically, TB-500 is strictly the N-acetylated{' '}
                {tb500.residueCount}-residue fragment corresponding to positions{' '}
                {tb500OffsetInTb4}–{tb500EndInTb4}.
              </p>
            </EditorialReveal>

            {/* Center monumental plate */}
            <div className="lg:col-span-6 space-y-2.5">
              <CurtainReveal className="relative aspect-[4/3] w-full rounded-[2px] border border-ink-line bg-ink-elevated">
                <Image
                  src="/images/atlas-tb500-plate.jpg"
                  alt="Dark mineral studio plate representing synthetic TB-500 Ac-LKKTETQ with seven brushed-metal collars"
                  fill
                  sizes="(min-width: 1024px) 48vw, 95vw"
                  referrerPolicy="no-referrer"
                  className="object-cover"
                />
              </CurtainReveal>
              <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-on-ink-muted text-center">
                Editorial studio plate · Conceptual 7-collar heptapeptide fragment
              </p>
            </div>

            {/* Right flank: vault specifications */}
            <EditorialReveal delay={0.08} className="lg:col-span-3 space-y-5">
              <dl className="divide-y divide-ink-line border-t border-b border-ink-line text-[13px]">
                <div className="py-3.5 flex justify-between gap-3">
                  <dt className="text-on-ink-muted">CAS (Free Base)</dt>
                  <dd className="font-mono text-on-ink tabular-nums">
                    {tb500.casFreeBase}
                  </dd>
                </div>
                <div className="py-3.5 flex justify-between gap-3">
                  <dt className="text-on-ink-muted">Free Base MW</dt>
                  <dd className="font-mono text-on-ink tabular-nums">
                    {formatMass(tb500.molecularWeight)}
                  </dd>
                </div>
                <div className="py-3.5 flex justify-between gap-3">
                  <dt className="text-on-ink-muted">Acetate Salt</dt>
                  <dd className="font-mono text-metal-soft tabular-nums">
                    ~{tb500AcetateApproxMw.toFixed(1)} g/mol
                  </dd>
                </div>
                <div className="py-3.5 flex justify-between gap-3">
                  <dt className="text-on-ink-muted">WADA 2026</dt>
                  <dd className="font-medium text-on-ink">S2.3 · Prohibited</dd>
                </div>
              </dl>
              <Link
                href={`/compounds/${tb500.slug}`}
                className="inline-flex items-center gap-2 font-medium text-[14px] text-metal-soft hover:text-on-ink transition-colors group"
              >
                <span>Open {tb500.name} Monograph</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
            </EditorialReveal>
          </div>

          {/* Full-width proportional alignment diagram */}
          <EditorialReveal
            delay={0.12}
            className="border border-ink-line bg-ink-elevated/80 rounded-[2px] p-5 sm:p-7"
          >
            <Tb500AlignmentDiagram variant="dark" />
          </EditorialReveal>
        </div>
      </section>

      {/* PLATE 03 — Thymosin β4: Sage Portrait Monograph Spread */}
      <section data-header-surface="light" className="bg-sage-soft/65 text-primary">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-20 lg:py-28">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center lg:gap-16">
            {/* Tall portrait specimen plate */}
            <div className="lg:col-span-5 space-y-2.5">
              <CurtainReveal className="relative aspect-[4/5] w-full rounded-[2px] border border-sage-deep/20 bg-paper/60">
                <Image
                  src="/images/atlas-tb4-plate.jpg"
                  alt="Tall portrait studio plate representing full-length 43-residue Thymosin beta-4 polypeptide"
                  fill
                  sizes="(min-width: 1024px) 40vw, 95vw"
                  referrerPolicy="no-referrer"
                  className="object-cover"
                />
              </CurtainReveal>
              <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-secondary">
                Editorial studio plate · Endogenous {tb4.residueCount}-residue polypeptide
              </p>
            </div>

            {/* Monograph narrative & 43-residue map */}
            <div className="lg:col-span-7 space-y-7">
              <EditorialReveal className="space-y-3">
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-sage-deep tabular-nums">
                  Plate 03 · {tb4.code} · Full-Length Endogenous Polypeptide
                </p>
                <h2 className="font-serif text-[clamp(2.5rem,4.6vw,4.1rem)] leading-[1.04] tracking-[-0.025em] text-ink">
                  {tb4.name}
                </h2>
                <p className="font-mono text-[12px] tracking-[0.04em] text-secondary tabular-nums">
                  CAS {tb4.casFreeBase} · {formatMolecularFormula(tb4.molecularFormula)} ·{' '}
                  {formatMass(tb4.molecularWeight)} · {tb4.residueCount} aa
                </p>
              </EditorialReveal>

              <EditorialReveal delay={0.08}>
                <p className="max-w-2xl text-[15px] leading-[1.72] text-secondary">
                  The complete {tb4.residueCount}-residue endogenous G-actin-sequestering
                  polypeptide (UniProt {tb4.uniprotId}) —{' '}
                  <strong className="font-semibold text-ink tabular-nums">
                    {tb4ToTb500MassRatio}×
                  </strong>{' '}
                  the free-base mass of {tb500.name}. Unlike the truncated fragment, it
                  retains both the N-terminal anti-fibrotic{' '}
                  <span className="font-mono text-ink">Ac-SDKP</span> tetrapeptide (1–4)
                  and the internal <span className="font-mono text-ink">LKKTETQ</span>{' '}
                  motif ({tb500OffsetInTb4}–{tb500EndInTb4}). Explicitly prohibited under
                  WADA S2.3.
                </p>
              </EditorialReveal>

              <EditorialReveal
                delay={0.12}
                className="border border-sage-deep/20 bg-paper/75 rounded-[2px] p-5"
              >
                <Tb4DomainMap />
              </EditorialReveal>

              <EditorialReveal delay={0.16}>
                <dl className="grid grid-cols-2 gap-x-8 gap-y-4 border-t border-sage-deep/20 pt-5 sm:grid-cols-3 text-[13px]">
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-secondary">
                      Mass vs. TB-500
                    </dt>
                    <dd className="mt-1 font-mono font-medium text-ink tabular-nums">
                      {tb4ToTb500MassRatio}× (free base)
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-secondary">
                      UniProt Record
                    </dt>
                    <dd className="mt-1 font-mono font-medium text-ink">
                      {tb4.uniprotId}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-secondary">
                      WADA 2026
                    </dt>
                    <dd className="mt-1 font-medium text-blocked">S2.3 · Prohibited</dd>
                  </div>
                </dl>
              </EditorialReveal>

              <EditorialReveal delay={0.2}>
                <Link
                  href={`/compounds/${tb4.slug}`}
                  className="inline-flex items-center gap-2 font-medium text-[14px] text-sage-deep hover:text-ink transition-colors group"
                >
                  <span>Open {tb4.name} Monograph</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </Link>
              </EditorialReveal>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
