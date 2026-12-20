'use client';

import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'motion/react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { MolecularScene } from './MolecularScene';
import type { Compound, IntelligenceEntry } from '@/lib/domain/types';

export function HomeShowcase({
  coreCompounds,
  latestIntel,
  totalCompounds,
  totalMatrixRows,
}: {
  coreCompounds: Compound[];
  latestIntel: IntelligenceEntry[];
  totalCompounds: number;
  totalMatrixRows: number;
}) {
  return (
    <div className="w-full">
      {/* 1. Cinematic Full-Screen Obsidian Hero */}
      <section className="relative bg-[#06080d] text-white overflow-hidden border-b border-[#1b2434]">
        <Image
          src="/images/hero-molecular-backdrop.jpg"
          alt="Optical microfluidic quartz prism illuminated by teal light in a laboratory"
          fill
          priority
          sizes="100vw"
          referrerPolicy="no-referrer"
          className="pointer-events-none object-cover opacity-35"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#06080d] via-[#06080d]/85 to-[#06080d]/45"
        />

        <div className="relative mx-auto max-w-[1360px] px-6 md:px-10 pt-12 pb-10 lg:pt-14 lg:pb-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-8 items-center min-h-[460px] lg:min-h-[490px]">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 space-y-7 z-10"
            >
              <p className="text-xs font-medium tracking-wide text-[#22d3ee]">
                Institutional Peptide Research &amp; Provenance
              </p>

              <h1 className="font-display text-5xl sm:text-6xl lg:text-[68px] font-medium leading-[1.03] tracking-tight text-white text-balance">
                Molecular precision, governed by evidence.
              </h1>

              <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
                A dedicated research-material platform anchored on BPC-157, TB-500, and full-length Thymosin β4—engineered with strict molecular separation, transparent provenance, and jurisdiction-gated institutional compliance.
              </p>

              <div className="flex flex-wrap items-center gap-6 pt-2">
                <Link
                  href="/catalogue"
                  className="inline-flex items-center gap-2.5 bg-white text-[#06080d] px-6 py-3.5 text-sm font-medium hover:bg-slate-200 transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#22d3ee]"
                >
                  <span>Explore Research Catalogue</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <Link
                  href="/provenance"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-200 hover:text-white border-b border-slate-600 hover:border-white pb-1 transition-colors whitespace-nowrap"
                >
                  <span>Scientific Standards</span>
                </Link>

                <Link
                  href="/compare?compounds=bpc-157,tb-500,thymosin-beta-4"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-300 hover:text-[#22d3ee] transition-colors whitespace-nowrap"
                >
                  <span>Compare Core Triad</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </motion.div>

            <div className="lg:col-span-6 relative h-[340px] sm:h-[400px] lg:h-[460px] w-full flex flex-col">
              <div className="flex-1 min-h-0">
                <MolecularScene
                  motif="helix"
                  accentHex="#22d3ee"
                  residueCount={36}
                  label="Interactive 3D helical peptide conformation — drag to rotate"
                />
              </div>
              <div className="pointer-events-none mt-2 flex items-center justify-between text-[11px] text-slate-400 font-mono-data px-2">
                <span>Representative Alpha-Helical Conformation</span>
                <span>Drag to rotate</span>
              </div>
            </div>
          </div>

          {/* Full-width quiet baseline proof strip below hero split */}
          <div className="mt-8 lg:mt-10 pt-6 border-t border-[#1b2434] grid grid-cols-2 lg:grid-cols-4 gap-8">
            <div>
              <p className="font-mono-data text-2xl sm:text-3xl font-medium text-white">
                {totalCompounds}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Distinct molecular dossiers
              </p>
            </div>
            <div>
              <p className="font-mono-data text-2xl sm:text-3xl font-medium text-white">
                4
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Monitored jurisdictions · US, IN, UK, EU
              </p>
            </div>
            <div>
              <p className="font-mono-data text-2xl sm:text-3xl font-medium text-white">
                {totalMatrixRows}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Default-unavailable eligibility gates
              </p>
            </div>
            <div>
              <p className="font-mono-data text-2xl sm:text-3xl font-medium text-white">
                20 Dec 2026
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Regulatory &amp; trial baseline review
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Core Research Triad — Explicit Identity Separation */}
      <section className="bg-white text-[#0d131d] py-20 lg:py-28 border-b border-[#e1e6ed]">
        <div className="mx-auto max-w-[1360px] px-6 md:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch mb-16">
            <div className="lg:col-span-6 flex flex-col justify-between gap-8">
              <div className="space-y-5">
                <p className="text-xs font-medium tracking-wide text-[#0ea5b7]">
                  01. Foundational Research Scope
                </p>
                <h2 className="font-display text-4xl sm:text-5xl font-medium leading-[1.08] tracking-tight text-balance">
                  Three distinct molecules. Never conflated.
                </h2>
                <p className="text-base text-slate-600 leading-relaxed max-w-xl">
                  Secondary markets routinely blur TB-500 with full-length Thymosin β4 or extrapolate preclinical rodent data into unverified human claims. Kallisto Molecular separates every sequence, CAS identifier, molecular mass, and regulatory dossier independently.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-6">
                <Link
                  href="/compare?compounds=bpc-157,tb-500,thymosin-beta-4"
                  className="inline-flex items-center gap-2 text-sm font-medium text-[#06080d] border-b border-[#06080d] pb-1 hover:text-[#0ea5b7] hover:border-[#0ea5b7] transition-colors"
                >
                  <span>Compare the Core Triad Side-by-Side</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6 relative min-h-[280px] overflow-hidden bg-[#f5f7f9] border border-[#e1e6ed]">
              <Image
                src="/images/analytical-reference-vials.jpg"
                alt="Three unlabelled borosilicate glass analytical reference vials on mineral porcelain"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                referrerPolicy="no-referrer"
                className="object-cover"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 border-t border-[#e1e6ed]">
            {coreCompounds.map((compound, idx) => (
              <Link
                key={compound.slug}
                href={`/compounds/${compound.slug}`}
                className={`group flex flex-col justify-between py-10 md:px-8 first:md:pl-0 last:md:pr-0 border-b md:border-b-0 border-[#e1e6ed] ${
                  idx > 0 ? 'md:border-l' : ''
                } hover:bg-[#f8fafc] transition-colors`}
              >
                <div className="space-y-4">
                  <div className="flex items-baseline justify-between text-xs text-slate-500 font-mono-data">
                    <span>{compound.code}</span>
                    <span>{compound.residueCount} aa</span>
                  </div>
                  <h3 className="font-display text-3xl font-medium text-[#06080d] group-hover:text-[#0ea5b7] transition-colors">
                    {compound.name}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {compound.fullName}
                  </p>
                  <div className="pt-2 space-y-1.5 text-xs font-mono-data text-slate-600">
                    <div className="flex justify-between gap-4 border-b border-[#e1e6ed] pb-1.5">
                      <span className="text-slate-500 font-sans">CAS (Free Base)</span>
                      <span>{compound.casFreeBase}</span>
                    </div>
                    <div className="flex justify-between gap-4 border-b border-[#e1e6ed] pb-1.5">
                      <span className="text-slate-500 font-sans">Molecular Weight</span>
                      <span>{compound.molecularWeight.toFixed(2)} Da</span>
                    </div>
                    <div className="flex justify-between gap-4">
                      <span className="text-slate-500 font-sans">Evidence Tier</span>
                      <span className="font-sans text-[#06080d] font-medium">
                        {compound.evidenceTier}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="mt-8 inline-flex items-center gap-2 text-xs font-medium text-[#06080d] group-hover:text-[#0ea5b7] transition-colors">
                  <span>Open Scientific Dossier</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Analytical Provenance & Quality Standards (Obsidian Section) */}
      <section className="bg-[#0b1019] text-white py-20 lg:py-28 border-b border-[#1b2434]">
        <div className="mx-auto max-w-[1360px] px-6 md:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
            <div className="lg:col-span-7 relative min-h-[300px] overflow-hidden border border-[#1b2434] bg-[#06080d]">
              <Image
                src="/images/lcms-laboratory-suite.jpg"
                alt="Minimalist analytical LC-MS cleanroom instrumentation suite"
                fill
                sizes="(max-width: 1024px) 100vw, 58vw"
                referrerPolicy="no-referrer"
                className="object-cover"
              />
            </div>

            <div className="lg:col-span-5 flex flex-col justify-between gap-10">
              <div className="space-y-5">
                <p className="text-xs font-medium tracking-wide text-[#22d3ee]">
                  02. Analytical Verification &amp; Provenance
                </p>
                <h2 className="font-display text-4xl sm:text-5xl font-medium leading-[1.08] tracking-tight text-balance">
                  Orthogonal data before claims.
                </h2>
                <p className="text-base text-slate-300 leading-relaxed">
                  Every lot architecture models complete batch traceability: RP-HPLC UV-214 nm purity profiles, ESI-MS intact-mass verification, counter-ion TFA monitoring, Karl Fischer moisture content, and SHA-256 document history digests. All demo certificates inside the platform are transparently marked as synthetic records.
                </p>
              </div>

              <div className="space-y-3 border-t border-[#1b2434] pt-6 text-sm text-slate-300">
                <div className="flex items-center justify-between border-b border-[#1b2434] pb-3">
                  <span>EU Synthetic Peptide Guideline</span>
                  <span className="font-mono-data text-xs text-slate-400">Eff. 01 Jun 2026</span>
                </div>
                <div className="flex items-center justify-between border-b border-[#1b2434] pb-3">
                  <span>India Analytical Import Path</span>
                  <span className="font-mono-data text-xs text-slate-400">CDSCO Form 11</span>
                </div>
                <div className="flex items-center justify-between pb-1">
                  <span>Audit Chain Integrity</span>
                  <span className="font-mono-data text-xs text-slate-400">SHA-256 Append-Only</span>
                </div>
              </div>

              <div>
                <Link
                  href="/provenance"
                  className="inline-flex items-center gap-2 bg-white text-[#06080d] px-6 py-3 text-sm font-medium hover:bg-slate-200 transition-colors"
                >
                  <span>Inspect Provenance Centre</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Latest Scientific & Regulatory Intelligence (Porcelain Section) */}
      <section className="bg-[#f5f7f9] text-[#0d131d] py-20 lg:py-28 border-b border-[#e1e6ed]">
        <div className="mx-auto max-w-[1360px] px-6 md:px-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
            <div className="space-y-3 max-w-2xl">
              <p className="text-xs font-medium tracking-wide text-[#0ea5b7]">
                03. Scientific Intelligence
              </p>
              <h2 className="font-display text-4xl sm:text-5xl font-medium leading-[1.08] tracking-tight">
                Primary trials and regulatory shifts.
              </h2>
            </div>
            <Link
              href="/intelligence"
              className="inline-flex items-center gap-2 text-sm font-medium text-[#06080d] border-b border-[#06080d] pb-1 hover:text-[#0ea5b7] hover:border-[#0ea5b7] transition-colors whitespace-nowrap"
            >
              <span>View Full Intelligence Archive</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="divide-y divide-[#d8e0ea] border-t border-b border-[#d8e0ea]">
            {latestIntel.map((entry) => (
              <article
                key={entry.id}
                className="py-8 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 items-start"
              >
                <div className="md:col-span-3 flex flex-col gap-1 text-xs text-slate-600">
                  <span className="font-mono-data">{entry.publishedDate}</span>
                  <span>
                    {entry.category} · {entry.authority}
                  </span>
                </div>
                <div className="md:col-span-7 space-y-2.5">
                  <h3 className="font-display text-2xl sm:text-3xl font-medium text-[#06080d] leading-snug">
                    {entry.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed max-w-2xl">
                    {entry.summary}
                  </p>
                </div>
                <div className="md:col-span-2 md:text-right">
                  <a
                    href={entry.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#06080d] hover:text-[#0ea5b7] transition-colors whitespace-nowrap"
                  >
                    <span>Primary Source</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Institutional Governance Closing Section */}
      <section className="bg-white text-[#0d131d] py-20 lg:py-28">
        <div className="mx-auto max-w-[1360px] px-6 md:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
            <div className="lg:col-span-5 flex flex-col justify-between gap-8">
              <div className="space-y-5">
                <p className="text-xs font-medium tracking-wide text-[#0ea5b7]">
                  04. Institutional Eligibility
                </p>
                <h2 className="font-display text-4xl sm:text-5xl font-medium leading-[1.08] tracking-tight text-balance">
                  Compliance enforced in software, not disclaimers.
                </h2>
                <p className="text-base text-slate-600 leading-relaxed">
                  Every compound and jurisdiction combination defaults to unavailable pending formal legal basis, institutional licence verification, and named reviewer approval. Approved prescription peptides remain segregated from research-material listings.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-5">
                <Link
                  href="/access"
                  className="inline-flex items-center gap-2 bg-[#06080d] text-white px-6 py-3.5 text-sm font-medium hover:bg-[#1b2434] transition-colors"
                >
                  <span>Apply for Institutional Access</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/admin"
                  className="text-sm font-medium text-slate-700 hover:text-[#06080d] border-b border-slate-300 hover:border-[#06080d] pb-1 transition-colors"
                >
                  Compliance Console
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7 relative min-h-[280px] overflow-hidden border border-[#e1e6ed] bg-[#f5f7f9]">
              <Image
                src="/images/synthesis-cleanroom-interior.jpg"
                alt="Architectural solid-phase peptide synthesis laboratory interior"
                fill
                sizes="(max-width: 1024px) 100vw, 58vw"
                referrerPolicy="no-referrer"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
