import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { CurtainReveal, EditorialReveal } from '@/components/MotionPrimitives';

const BPC_RESIDUES = [
  'G', 'E', 'P', 'P', 'P', 'G', 'K', 'P', 'A', 'D', 'D', 'A', 'G', 'L', 'V',
] as const;

const TB500_RESIDUES = ['L', 'K', 'K', 'T', 'E', 'T', 'Q'] as const;

const TB4_RESIDUES = [
  'S', 'D', 'K', 'P', 'D', 'M', 'A', 'E', 'I', 'E', 'K', 'F', 'D', 'K', 'S',
  'K', 'L', 'K', 'K', 'T', 'E', 'T', 'Q', 'E', 'K', 'N', 'P', 'L', 'P', 'S',
  'K', 'E', 'T', 'I', 'E', 'Q', 'E', 'K', 'Q', 'A', 'G', 'E', 'S',
] as const;

export function CoreTriadShowcase() {
  return (
    <div id="core-triad" className="divide-y divide-hairline">
      {/* PLATE 01 — BPC-157 (Light Paper / Surface Broadsheet Plate) */}
      <section
        data-header-surface="light"
        className="bg-surface text-primary"
      >
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-20 lg:py-28">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-6 order-2 lg:order-1 space-y-6">
              <EditorialReveal>
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-petrol tabular-nums">
                  Plate 01 · KM-001 · Pentadecapeptide
                </p>
              </EditorialReveal>

              <EditorialReveal delay={0.05}>
                <h2 className="font-serif text-[clamp(2.4rem,4.4vw,3.9rem)] leading-[1.06] tracking-[-0.025em] text-ink">
                  BPC-157
                </h2>
                <p className="mt-2 font-mono text-[12px] tracking-[0.04em] text-secondary tabular-nums">
                  CAS 137525-51-0 · C₆₂H₉₈N₁₆O₂₂ · 1,419.55 g/mol (free base)
                </p>
              </EditorialReveal>

              <EditorialReveal delay={0.1}>
                <p className="max-w-xl text-[15px] leading-[1.7] text-secondary">
                  A synthetic 15-amino-acid sequence examined in preclinical vascular and
                  connective-tissue models. The October 2026{' '}
                  <em className="italic text-ink">Acta Orthopaedica Belgica</em> PRISMA
                  systematic review (PMID 42885452) identified only three small
                  non-randomized human reports totalling{' '}
                  <strong className="font-semibold text-ink">N = 30</strong> participants,
                  zero RCTs, and GRADE certainty rated{' '}
                  <em className="italic">very low</em>.
                </p>
              </EditorialReveal>

              {/* 15-Residue Linear Sequence Strip */}
              <EditorialReveal delay={0.14}>
                <div className="space-y-2.5 pt-2">
                  <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                    <span>N-Term · 15-Residue Chain</span>
                    <span>C-Term</span>
                  </div>
                  <div
                    className="flex flex-wrap sm:flex-nowrap gap-1"
                    role="img"
                    aria-label="BPC-157 15-amino-acid sequence GEPPPGKPADDAGLV"
                  >
                    {BPC_RESIDUES.map((aa, idx) => (
                      <div
                        key={`${aa}-${idx}`}
                        className="flex flex-col items-center justify-center rounded-[2px] border border-hairline-strong bg-paper py-2 px-1 min-w-[26px] flex-1"
                      >
                        <span className="font-mono text-[12px] font-medium text-petrol">
                          {aa}
                        </span>
                        <span className="font-mono text-[9px] text-muted tabular-nums">
                          {idx + 1}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </EditorialReveal>

              <EditorialReveal delay={0.18}>
                <dl className="grid grid-cols-2 gap-x-8 gap-y-4 border-t border-hairline pt-5 sm:grid-cols-3 text-[13px]">
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                      Human Evidence
                    </dt>
                    <dd className="mt-1 font-medium text-ink tabular-nums">
                      N = 30 · 0 RCTs
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                      WADA 2026
                    </dt>
                    <dd className="mt-1 font-medium text-blocked">
                      S0 · Non-Approved
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                      Salt Note
                    </dt>
                    <dd className="mt-1 font-medium text-ink">
                      Acetate (Appendix A)
                    </dd>
                  </div>
                </dl>
              </EditorialReveal>

              <EditorialReveal delay={0.22}>
                <Link
                  href="/compounds/bpc-157"
                  className="inline-flex items-center gap-2 font-medium text-[14px] text-petrol hover:text-ink transition-colors group"
                >
                  <span>Open BPC-157 Monograph</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </Link>
              </EditorialReveal>
            </div>

            <div className="lg:col-span-6 order-1 lg:order-2">
              <CurtainReveal className="relative aspect-[4/3] w-full rounded-[2px] border border-hairline bg-mineral">
                <Image
                  src="/images/atlas-bpc157-plate.jpg"
                  alt="Macro studio specimen plate representing BPC-157 pentadecapeptide research material"
                  fill
                  sizes="(min-width: 1024px) 48vw, 95vw"
                  referrerPolicy="no-referrer"
                  className="object-cover"
                />
              </CurtainReveal>
              <p className="mt-2.5 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                Editorial studio plate · Conceptual visual representation
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* PLATE 02 — TB-500 (Full-Bleed Dark Ink Specimen Plate) */}
      <section
        data-header-surface="dark"
        className="bg-ink text-on-ink"
      >
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-20 lg:py-28">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-6">
              <CurtainReveal className="relative aspect-[4/3] w-full rounded-[2px] border border-ink-line bg-ink-elevated">
                <Image
                  src="/images/atlas-tb500-plate.jpg"
                  alt="Dark mineral studio plate representing synthetic TB-500 Ac-LKKTETQ heptapeptide"
                  fill
                  sizes="(min-width: 1024px) 48vw, 95vw"
                  referrerPolicy="no-referrer"
                  className="object-cover"
                />
              </CurtainReveal>
              <p className="mt-2.5 font-mono text-[10px] uppercase tracking-[0.12em] text-on-ink-muted">
                Editorial studio plate · N-acetylated 7-residue actin-binding fragment
              </p>
            </div>

            <div className="lg:col-span-6 space-y-6">
              <EditorialReveal>
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-metal-soft tabular-nums">
                  Plate 02 · KM-002 · Distinct Heptapeptide Fragment
                </p>
              </EditorialReveal>

              <EditorialReveal delay={0.05}>
                <h2 className="font-serif text-[clamp(2.4rem,4.4vw,3.9rem)] leading-[1.06] tracking-[-0.025em] text-on-ink">
                  TB-500{' '}
                  <span className="font-mono text-[0.44em] font-normal text-metal-soft tracking-[0.02em] align-middle">
                    Ac-LKKTETQ
                  </span>
                </h2>
                <p className="mt-2 font-mono text-[12px] tracking-[0.04em] text-on-ink-muted tabular-nums">
                  CAS 885340-08-9 · C₃₈H₆₈N₁₀O₁₄ · 7 residues
                </p>
              </EditorialReveal>

              <EditorialReveal delay={0.1}>
                <p className="max-w-xl text-[15px] leading-[1.7] text-on-ink/80">
                  Commercial vials routinely mislabel TB-500 as Thymosin β4. In
                  analytical chemistry, TB-500 is the synthetic N-acetylated fragment
                  corresponding strictly to residues 17–23 of full-length Thymosin β4.
                  Salt-form reporting matters: free base mass is{' '}
                  <span className="font-mono text-on-ink tabular-nums">889.02 g/mol</span>,
                  while the acetate salt listed in the October 2026 HHS Appendix A policy
                  is approximately{' '}
                  <span className="font-mono text-metal-soft tabular-nums">949.1 g/mol</span>.
                </p>
              </EditorialReveal>

              {/* 7-Segment Collar Architecture */}
              <EditorialReveal delay={0.14}>
                <div className="space-y-2.5 pt-2">
                  <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-on-ink-muted">
                    <span>Ac- · Residues 17–23 of TB-4</span>
                    <span>-OH</span>
                  </div>
                  <div
                    className="grid grid-cols-7 gap-1.5"
                    role="img"
                    aria-label="TB-500 N-acetylated heptapeptide sequence Ac-LKKTETQ"
                  >
                    {TB500_RESIDUES.map((aa, idx) => (
                      <div
                        key={`${aa}-${idx}`}
                        className="flex flex-col items-center justify-center rounded-[2px] border border-metal/45 bg-ink-elevated py-3"
                      >
                        <span className="font-mono text-[14px] font-medium text-metal-soft">
                          {aa}
                        </span>
                        <span className="font-mono text-[9px] text-on-ink-muted tabular-nums mt-0.5">
                          {idx + 17}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </EditorialReveal>

              <EditorialReveal delay={0.18}>
                <dl className="grid grid-cols-2 gap-x-8 gap-y-4 border-t border-ink-line pt-5 sm:grid-cols-3 text-[13px]">
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-on-ink-muted">
                      Free Base MW
                    </dt>
                    <dd className="mt-1 font-mono text-on-ink tabular-nums">
                      889.02 g/mol
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-on-ink-muted">
                      Acetate Salt MW
                    </dt>
                    <dd className="mt-1 font-mono text-metal-soft tabular-nums">
                      ~949.1 g/mol
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-on-ink-muted">
                      WADA 2026
                    </dt>
                    <dd className="mt-1 font-medium text-on-ink">
                      S2.3 · Prohibited
                    </dd>
                  </div>
                </dl>
              </EditorialReveal>

              <EditorialReveal delay={0.22}>
                <Link
                  href="/compounds/tb-500"
                  className="inline-flex items-center gap-2 font-medium text-[14px] text-metal-soft hover:text-on-ink transition-colors group"
                >
                  <span>Open TB-500 Monograph</span>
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

      {/* PLATE 03 — Thymosin β4 (Soft Sage Architectural Plate) */}
      <section
        data-header-surface="light"
        className="bg-sage-soft/65 text-primary"
      >
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-20 lg:py-28">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-6 order-2 lg:order-1 space-y-6">
              <EditorialReveal>
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-sage-deep tabular-nums">
                  Plate 03 · KM-003 · Full-Length Endogenous Polypeptide
                </p>
              </EditorialReveal>

              <EditorialReveal delay={0.05}>
                <h2 className="font-serif text-[clamp(2.4rem,4.4vw,3.9rem)] leading-[1.06] tracking-[-0.025em] text-ink">
                  Thymosin β4
                </h2>
                <p className="mt-2 font-mono text-[12px] tracking-[0.04em] text-secondary tabular-nums">
                  CAS 77591-33-4 · C₂₁₂H₃₅₀N₅₆O₇₈S · 4,963.55 g/mol · 43 aa
                </p>
              </EditorialReveal>

              <EditorialReveal delay={0.1}>
                <p className="max-w-xl text-[15px] leading-[1.7] text-secondary">
                  The complete 43-residue endogenous G-actin-sequestering peptide
                  (UniProt P62328) — over five times the molecular mass of TB-500.
                  Contains both the N-terminal anti-fibrotic{' '}
                  <span className="font-mono text-ink">Ac-SDKP</span> tetrapeptide
                  (residues 1–4) and the internal actin-binding{' '}
                  <span className="font-mono text-ink">LKKTETQ</span> motif (residues
                  17–23). Explicitly listed under WADA S2.3.
                </p>
              </EditorialReveal>

              {/* 43-Residue Domain Map */}
              <EditorialReveal delay={0.14}>
                <div className="space-y-3 pt-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-secondary">
                    <span>43-Residue Architecture</span>
                    <div className="flex items-center gap-4">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-[1px] bg-sage-deep" />
                        Ac-SDKP (1–4)
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-[1px] bg-metal-deep" />
                        LKKTETQ (17–23)
                      </span>
                    </div>
                  </div>
                  <div
                    className="grid grid-cols-11 sm:grid-cols-[repeat(22,minmax(0,1fr))] gap-1"
                    role="img"
                    aria-label="Full-length 43-residue Thymosin beta-4 sequence highlighting Ac-SDKP at positions 1 to 4 and LKKTETQ at positions 17 to 23"
                  >
                    {TB4_RESIDUES.map((aa, idx) => {
                      const pos = idx + 1;
                      const isSdkp = pos >= 1 && pos <= 4;
                      const isLkktetq = pos >= 17 && pos <= 23;
                      return (
                        <div
                          key={`${aa}-${pos}`}
                          title={`Position ${pos}: ${aa}`}
                          className={`flex h-7 items-center justify-center rounded-[2px] font-mono text-[10px] font-medium tabular-nums ${
                            isSdkp
                              ? 'bg-sage-deep text-on-ink'
                              : isLkktetq
                              ? 'bg-metal-deep text-on-ink'
                              : 'bg-paper/85 text-secondary border border-hairline'
                          }`}
                        >
                          {aa}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </EditorialReveal>

              <EditorialReveal delay={0.18}>
                <dl className="grid grid-cols-2 gap-x-8 gap-y-4 border-t border-sage-deep/20 pt-5 sm:grid-cols-3 text-[13px]">
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-secondary">
                      Mass Ratio vs TB-500
                    </dt>
                    <dd className="mt-1 font-mono font-medium text-ink tabular-nums">
                      5.58× (free base)
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-secondary">
                      UniProt ID
                    </dt>
                    <dd className="mt-1 font-mono font-medium text-ink">
                      P62328
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-secondary">
                      WADA 2026
                    </dt>
                    <dd className="mt-1 font-medium text-blocked">
                      S2.3 · Prohibited
                    </dd>
                  </div>
                </dl>
              </EditorialReveal>

              <EditorialReveal delay={0.22}>
                <Link
                  href="/compounds/thymosin-beta-4"
                  className="inline-flex items-center gap-2 font-medium text-[14px] text-sage-deep hover:text-ink transition-colors group"
                >
                  <span>Open Thymosin β4 Monograph</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </Link>
              </EditorialReveal>
            </div>

            <div className="lg:col-span-6 order-1 lg:order-2">
              <CurtainReveal className="relative aspect-[4/3] w-full rounded-[2px] border border-sage-deep/20 bg-paper/60">
                <Image
                  src="/images/atlas-tb4-plate.jpg"
                  alt="Editorial specimen plate representing full-length 43-residue Thymosin beta-4 polypeptide"
                  fill
                  sizes="(min-width: 1024px) 48vw, 95vw"
                  referrerPolicy="no-referrer"
                  className="object-cover"
                />
              </CurtainReveal>
              <p className="mt-2.5 font-mono text-[10px] uppercase tracking-[0.12em] text-secondary">
                Editorial studio plate · Full-length endogenous polypeptide
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
