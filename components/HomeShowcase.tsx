'use client';

import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'motion/react';
import { ArrowRight, ArrowUpRight, Dna, FlaskConical, GitBranch } from 'lucide-react';
import { LazyMolecularScene } from './LazyMolecularScene';
import { Reveal } from './Reveal';
import type { Compound, IntelligenceEntry } from '@/lib/domain/types';

function CoreMotifIcon({ slug }: { slug: string }) {
  if (slug === 'tb-500') {
    return <GitBranch aria-hidden="true" className="h-5 w-5 stroke-[1.5] text-[#0e6f75]" />;
  }
  if (slug === 'thymosin-beta-4') {
    return <Dna aria-hidden="true" className="h-5 w-5 stroke-[1.5] text-[#0e6f75]" />;
  }
  return <FlaskConical aria-hidden="true" className="h-5 w-5 stroke-[1.5] text-[#0e6f75]" />;
}

export function HomeShowcase({
  coreCompounds,
  latestIntel,
}: {
  coreCompounds: Compound[];
  latestIntel: IntelligenceEntry[];
  totalCompounds: number;
  totalMatrixRows: number;
}) {
  return (
    <div className="w-full bg-[#faf9f6] text-[#161d27]">
      {/* HERO: 78–84vh asymmetrical cinematic editorial opening */}
      <section className="relative bg-[#08101c] text-[#f5f3ee] overflow-hidden border-b border-[#1e3047]">
        <Image
          src="/images/hero-molecular-backdrop.jpg"
          alt="Optical microfluidic quartz prism illuminated by restrained teal light inside a controlled laboratory"
          fill
          priority
          sizes="100vw"
          referrerPolicy="no-referrer"
          className="pointer-events-none object-cover opacity-30"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#08101c] via-[#08101c]/88 to-[#08101c]/45"
        />

        <div className="relative mx-auto max-w-[1360px] px-6 md:px-10 py-14 lg:py-0 lg:min-h-[78vh] flex items-center">
          <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 space-y-8 z-10"
            >
              <p className="text-xs font-medium tracking-[0.09em] uppercase text-[#4ec3c7]">
                Kallisto Molecular · Institutional Research
              </p>

              <h1 className="font-display text-5xl sm:text-6xl lg:text-[72px] font-medium leading-[1.03] tracking-tight text-[#faf9f6] text-balance">
                Molecular science, held to verifiable standards.
              </h1>

              <p className="text-base sm:text-lg text-[#c3cedc] leading-[1.65] max-w-xl">
                An independent monograph and institutional compliance platform anchored on BPC-157, TB-500, and full-length Thymosin β4—built for laboratories demanding exact identity separation and regulatory clarity.
              </p>

              <div className="flex flex-wrap items-center gap-7 pt-2">
                <Link
                  href="/catalogue"
                  className="inline-flex items-center gap-2.5 bg-[#faf9f6] text-[#08101c] px-6 py-3.5 text-sm font-medium hover:bg-[#e8e3d9] transition-colors whitespace-nowrap"
                >
                  <span>Explore Molecular Catalogue</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <Link
                  href="/provenance"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#d9e1eb] hover:text-[#faf9f6] border-b border-[#4c627d] hover:border-[#faf9f6] pb-1 transition-colors whitespace-nowrap"
                >
                  <span>Quality &amp; Provenance</span>
                </Link>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.85, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 relative h-[360px] sm:h-[440px] lg:h-[520px] w-full flex flex-col"
            >
              <div className="flex-1 min-h-0">
                <LazyMolecularScene
                  motif="helix"
                  accentHex="#4ec3c7"
                  residueCount={36}
                  label="Representative conceptual 3D helical peptide sculpture — not experimentally determined coordinates"
                />
              </div>
              <div className="pointer-events-none mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#9fb0c5] font-mono-data px-1">
                <span>Representative conceptual visualisation · not experimental coordinates</span>
                <span>Drag to inspect</span>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 1. Scientific Philosophy Introduction */}
      <section className="bg-[#faf9f6] py-20 lg:py-28 border-b border-[#ded9cf]">
        <div className="mx-auto max-w-[1360px] px-6 md:px-10">
          <Reveal className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
            <div className="lg:col-span-5">
              <p className="text-xs font-medium tracking-[0.08em] uppercase text-[#0e6f75] mb-4">
                01 · Scientific Philosophy
              </p>
              <h2 className="font-display text-4xl sm:text-5xl font-medium leading-[1.08] text-[#08101c] text-balance">
                Research clarity begins with what a molecule actually is.
              </h2>
            </div>
            <div className="lg:col-span-7 space-y-5 text-base sm:text-[17px] text-[#47505c] leading-[1.7] max-w-2xl">
              <p>
                Secondary peptide listings frequently conflate distinct sequences, cite animal models as clinical proof, and present unapproved substances through retail storefronts.
              </p>
              <p>
                We take the opposite posture: every compound is catalogued independently with verified chemical identifiers, explicit evidence ceilings, primary regulatory records reviewed through December 2026, and default-deny institutional access controls.
              </p>
              <div className="pt-2">
                <Link
                  href="/about"
                  className="inline-flex items-center gap-2 text-sm font-medium text-[#08101c] border-b border-[#08101c] pb-1 hover:text-[#0e6f75] hover:border-[#0e6f75] transition-colors"
                >
                  <span>Read our research &amp; governance standards</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 2. Core Research Triad — Three Art-Directed Molecule Features */}
      <section className="bg-[#f2f0eb] py-20 lg:py-28 border-b border-[#ded9cf]">
        <div className="mx-auto max-w-[1360px] px-6 md:px-10">
          <Reveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-16">
            <div className="space-y-4 max-w-2xl">
              <p className="text-xs font-medium tracking-[0.08em] uppercase text-[#0e6f75]">
                02 · Core Molecular Triad
              </p>
              <h2 className="font-display text-4xl sm:text-5xl font-medium leading-[1.08] text-[#08101c] text-balance">
                Three distinct molecules. Never conflated.
              </h2>
            </div>
            <Link
              href="/compare?compounds=bpc-157,tb-500,thymosin-beta-4"
              className="inline-flex items-center gap-2 text-sm font-medium text-[#08101c] border-b border-[#08101c] pb-1 hover:text-[#0e6f75] hover:border-[#0e6f75] transition-colors whitespace-nowrap"
            >
              <span>Compare Core Triad Side-by-Side</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {coreCompounds.map((compound, idx) => (
              <Reveal key={compound.slug} delay={idx * 0.06}>
                <Link
                  href={`/compounds/${compound.slug}`}
                  className="group h-full flex flex-col justify-between bg-[#faf9f6] border border-[#ded9cf] p-8 hover:border-[#0e6f75] hover:-translate-y-0.5 transition-all duration-200"
                >
                  <div className="space-y-5">
                    <div className="flex items-center justify-between text-xs text-[#47505c] font-mono-data">
                      <CoreMotifIcon slug={compound.slug} />
                      <span>
                        {compound.code} · {compound.residueCount} aa
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      <h3 className="font-display text-3xl sm:text-4xl font-medium text-[#08101c] group-hover:text-[#0e6f75] transition-colors">
                        {compound.name}
                      </h3>
                      <p className="text-sm text-[#47505c] leading-relaxed">
                        {compound.fullName}
                      </p>
                    </div>

                    <div className="pt-3 space-y-2 text-xs font-mono-data text-[#252c36]">
                      <div className="flex justify-between gap-4 border-b border-[#e5e0d7] pb-2">
                        <span className="text-[#5d6774] font-sans">CAS (Free Base)</span>
                        <span>{compound.casFreeBase}</span>
                      </div>
                      <div className="flex justify-between gap-4 border-b border-[#e5e0d7] pb-2">
                        <span className="text-[#5d6774] font-sans">Molecular Weight</span>
                        <span>{compound.molecularWeight.toFixed(2)} Da</span>
                      </div>
                      <div className="flex justify-between gap-4">
                        <span className="text-[#5d6774] font-sans">Evidence Tier</span>
                        <span className="font-sans text-[#08101c] font-medium">
                          {compound.evidenceTier}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-8 inline-flex items-center gap-2 text-xs font-medium text-[#08101c] group-hover:text-[#0e6f75] transition-colors">
                    <span>Open Scientific Monograph</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Molecular Identity, Evidence Quality & Provenance */}
      <section className="bg-[#faf9f6] py-20 lg:py-28 border-b border-[#ded9cf]">
        <div className="mx-auto max-w-[1360px] px-6 md:px-10">
          <Reveal className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
            <div className="lg:col-span-6 relative min-h-[320px] overflow-hidden border border-[#ded9cf] bg-[#f2f0eb]">
              <Image
                src="/images/analytical-reference-vials.jpg"
                alt="Three unlabelled borosilicate glass analytical reference vials on warm mineral porcelain"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                referrerPolicy="no-referrer"
                className="object-cover"
              />
            </div>

            <div className="lg:col-span-6 flex flex-col justify-between gap-10">
              <div className="space-y-5">
                <p className="text-xs font-medium tracking-[0.08em] uppercase text-[#0e6f75]">
                  03 · Identity &amp; Evidence Integrity
                </p>
                <h2 className="font-display text-4xl sm:text-5xl font-medium leading-[1.08] text-[#08101c] text-balance">
                  Evidence ceilings documented explicitly.
                </h2>
                <p className="text-base text-[#47505c] leading-[1.68]">
                  A late-2026 PRISMA systematic review located only three small human BPC-157 studies (N≈30 total) rated very low certainty—never clinical efficacy. TB-500 represents a 7-residue synthetic fragment (Ac-LKKTETQ, 889.02 Da), distinct from intact 43-residue Thymosin β4 (4,963.50 Da, UniProt P62328).
                </p>
              </div>

              <div className="divide-y divide-[#ded9cf] border-t border-b border-[#ded9cf] text-sm">
                <div className="py-3.5 flex justify-between gap-6">
                  <span className="text-[#252c36]">WADA 2026 Prohibited List</span>
                  <span className="font-mono-data text-xs text-[#47505c]">BPC-157 (S0) · TB-4/TB-500 (S2.3)</span>
                </div>
                <div className="py-3.5 flex justify-between gap-6">
                  <span className="text-[#252c36]">US HHS Interim Policy (Oct 2026)</span>
                  <span className="font-mono-data text-xs text-[#47505c]">Discretion ≠ FDA Approval</span>
                </div>
                <div className="py-3.5 flex justify-between gap-6">
                  <span className="text-[#252c36]">India Analytical Import Path</span>
                  <span className="font-mono-data text-xs text-[#47505c]">CDSCO Form 11 (Non-Commercial)</span>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 4. Curated Research Intelligence */}
      <section className="bg-[#f2f0eb] py-20 lg:py-28 border-b border-[#ded9cf]">
        <div className="mx-auto max-w-[1360px] px-6 md:px-10">
          <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
            <div className="space-y-3 max-w-2xl">
              <p className="text-xs font-medium tracking-[0.08em] uppercase text-[#0e6f75]">
                04 · Research Intelligence
              </p>
              <h2 className="font-display text-4xl sm:text-5xl font-medium leading-[1.08] text-[#08101c]">
                Primary trials &amp; regulatory dispatches.
              </h2>
            </div>
            <Link
              href="/intelligence"
              className="inline-flex items-center gap-2 text-sm font-medium text-[#08101c] border-b border-[#08101c] pb-1 hover:text-[#0e6f75] hover:border-[#0e6f75] transition-colors whitespace-nowrap"
            >
              <span>Read Full Intelligence Archive</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Reveal>

          <div className="divide-y divide-[#d3cdc1] border-t border-b border-[#d3cdc1]">
            {latestIntel.map((entry, idx) => (
              <Reveal key={entry.id} delay={idx * 0.05}>
                <article className="py-8 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 items-start">
                  <div className="md:col-span-3 flex flex-col gap-1 text-xs text-[#47505c]">
                    <span className="font-mono-data text-[#08101c]">{entry.publishedDate}</span>
                    <span>
                      {entry.category} · {entry.authority}
                    </span>
                  </div>
                  <div className="md:col-span-7 space-y-2.5">
                    <h3 className="font-display text-2xl sm:text-3xl font-medium text-[#08101c] leading-snug">
                      {entry.title}
                    </h3>
                    <p className="text-sm text-[#47505c] leading-[1.65] max-w-2xl">
                      {entry.summary}
                    </p>
                  </div>
                  <div className="md:col-span-2 md:text-right">
                    <a
                      href={entry.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#08101c] hover:text-[#0e6f75] transition-colors whitespace-nowrap"
                    >
                      <span>Primary Source</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Quality & Analytical Documentation (Midnight Ink Band) */}
      <section className="bg-[#0e1a2b] text-[#f5f3ee] py-20 lg:py-28 border-b border-[#1e3047]">
        <div className="mx-auto max-w-[1360px] px-6 md:px-10">
          <Reveal className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
            <div className="lg:col-span-7 relative min-h-[320px] overflow-hidden border border-[#1e3047] bg-[#08101c]">
              <Image
                src="/images/lcms-laboratory-suite.jpg"
                alt="Analytical LC-MS cleanroom instrumentation suite"
                fill
                sizes="(max-width: 1024px) 100vw, 58vw"
                referrerPolicy="no-referrer"
                className="object-cover"
              />
            </div>

            <div className="lg:col-span-5 flex flex-col justify-between gap-10">
              <div className="space-y-5">
                <p className="text-xs font-medium tracking-[0.08em] uppercase text-[#4ec3c7]">
                  05 · Quality &amp; Provenance
                </p>
                <h2 className="font-display text-4xl sm:text-5xl font-medium leading-[1.08] text-balance">
                  Orthogonal data before release claims.
                </h2>
                <p className="text-base text-[#c3cedc] leading-[1.68]">
                  Our provenance schema captures batch-level RP-HPLC UV-214 nm purity profiles, ESI-MS intact-mass verification, residual TFA, Karl Fischer moisture content, and SHA-256 document history digests. Every illustrative example in the portal is clearly marked as a Synthetic Demo record.
                </p>
              </div>

              <div className="space-y-3 border-t border-[#1e3047] pt-6 text-sm text-[#d9e1eb]">
                <div className="flex items-center justify-between border-b border-[#1e3047] pb-3">
                  <span>EU Synthetic Peptide Guideline</span>
                  <span className="font-mono-data text-xs text-[#9fb0c5]">Eff. 01 Jun 2026</span>
                </div>
                <div className="flex items-center justify-between pb-1">
                  <span>Document History Integrity</span>
                  <span className="font-mono-data text-xs text-[#9fb0c5]">SHA-256 Append-Only</span>
                </div>
              </div>

              <div>
                <Link
                  href="/provenance"
                  className="inline-flex items-center gap-2 bg-[#faf9f6] text-[#08101c] px-6 py-3.5 text-sm font-medium hover:bg-[#e8e3d9] transition-colors"
                >
                  <span>Inspect Quality &amp; Provenance</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 6. Institutional Access Destination */}
      <section className="bg-[#faf9f6] py-20 lg:py-28">
        <div className="mx-auto max-w-[1360px] px-6 md:px-10">
          <Reveal className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
            <div className="lg:col-span-5 flex flex-col justify-between gap-8">
              <div className="space-y-5">
                <p className="text-xs font-medium tracking-[0.08em] uppercase text-[#0e6f75]">
                  06 · Institutional Access
                </p>
                <h2 className="font-display text-4xl sm:text-5xl font-medium leading-[1.08] text-[#08101c] text-balance">
                  Compliance enforced in software, not disclaimers.
                </h2>
                <p className="text-base text-[#47505c] leading-[1.68]">
                  Accredited academic groups, analytical testing labs, and licensed biotech R&amp;D teams may apply for verification. Every compound and jurisdiction combination defaults to unavailable pending formal legal basis and named compliance review.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-6">
                <Link
                  href="/access"
                  className="inline-flex items-center gap-2 bg-[#08101c] text-[#faf9f6] px-6 py-3.5 text-sm font-medium hover:bg-[#19283e] transition-colors"
                >
                  <span>Apply for Institutional Access</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/procurement"
                  className="text-sm font-medium text-[#252c36] hover:text-[#0e6f75] border-b border-[#c8c1b4] hover:border-[#0e6f75] pb-1 transition-colors"
                >
                  Procurement Workspace
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7 relative min-h-[300px] overflow-hidden border border-[#ded9cf] bg-[#f2f0eb]">
              <Image
                src="/images/synthesis-cleanroom-interior.jpg"
                alt="Architectural solid-phase peptide synthesis laboratory interior"
                fill
                sizes="(max-width: 1024px) 100vw, 58vw"
                referrerPolicy="no-referrer"
                className="object-cover"
              />
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
