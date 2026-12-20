import Link from 'next/link';
import { ArrowRight, Lock } from 'lucide-react';
import { PageHero } from '@/components/PageHero';
import { Reveal } from '@/components/Reveal';
import { COMPOUNDS } from '@/lib/domain/compounds-data';

export default function AboutPage() {
  return (
    <div className="bg-[#faf9f6] min-h-screen text-[#161d27]">
      <PageHero
        eyebrow="About Kallisto Molecular"
        title="An editorial research platform built on restraint."
        description="We separate molecular chemistry, evidence grading, and jurisdiction-specific regulatory law from commercial hype—serving accredited institutions with traceable scientific dossiers rather than consumer marketing."
      />

      <div className="mx-auto max-w-[1360px] px-6 md:px-10 py-20 space-y-24">
        {/* Scientific Philosophy */}
        <Reveal className="grid grid-cols-1 lg:grid-cols-12 gap-12 border-b border-[#ded9cf] pb-20">
          <div className="lg:col-span-4 space-y-3">
            <p className="text-xs font-medium tracking-[0.06em] uppercase text-[#0e6f75]">
              01 · Scientific Mandate
            </p>
            <h2 className="font-display text-4xl font-medium text-[#08101c] leading-tight">
              Molecular precision before commentary.
            </h2>
          </div>
          <div className="lg:col-span-8 space-y-6 text-base text-[#47505c] leading-[1.7] max-w-2xl">
            <p>
              Across secondary peptide markets, distinct molecules are routinely merged under single marketing names, preclinical rodent studies are framed as human efficacy, and &ldquo;Research Use Only&rdquo; labels are misused as legal shields.
            </p>
            <p>
              Kallisto Molecular indexes {COMPOUNDS.length} distinct molecular dossiers independently. BPC-157 (15 aa), TB-500 (Ac-LKKTETQ, 7 aa fragment), and full-length Thymosin β4 (43 aa) each maintain separate CAS identifiers, sequence maps, molecular weights, evidence ratings, and regulatory files. Evidence is never transferred between compounds without direct supporting studies.
            </p>
            <p>
              We do not publish human or veterinary dosing guidance, injection instructions, reconstitution ratios, cycling protocols, or therapeutic efficacy claims.
            </p>
          </div>
        </Reveal>

        {/* Evidence Taxonomy */}
        <Reveal className="grid grid-cols-1 lg:grid-cols-12 gap-12 border-b border-[#ded9cf] pb-20">
          <div className="lg:col-span-4 space-y-3">
            <p className="text-xs font-medium tracking-[0.06em] uppercase text-[#0e6f75]">
              02 · Evidence Grading
            </p>
            <h2 className="font-display text-4xl font-medium text-[#08101c] leading-tight">
              Four distinct tiers of human readiness.
            </h2>
          </div>
          <div className="lg:col-span-8 divide-y divide-[#ded9cf] border-t border-b border-[#ded9cf]">
            {[
              {
                tier: 'Preclinical Only',
                detail: 'In-vitro and animal literature without adequately powered human randomized controlled trials (e.g., BPC-157, TB-500). Exploratory human case/pilot data remain explicitly segregated and graded for bias.',
              },
              {
                tier: 'Early Human / Pilot',
                detail: 'Small Phase 1 or exploratory human cohorts evaluating pharmacokinetics or initial tolerability, insufficient for marketing authorisation.',
              },
              {
                tier: 'Phase 2 / Phase 3 Clinical',
                detail: 'Registered interventional clinical trials on ClinicalTrials.gov investigating defined therapeutic endpoints (e.g., retatrutide, cagrilintide, full-length timbetasin). Still unapproved unless formally authorised.',
              },
              {
                tier: 'Approved Labelled Therapy',
                detail: 'Prescription medicinal products holding formal marketing authorisation in named jurisdictions (e.g., tesamorelin, bremelanotide/PT-141). Segregated strictly from research-material procurement.',
              },
            ].map((row) => (
              <div key={row.tier} className="py-6 grid grid-cols-1 sm:grid-cols-12 gap-4">
                <h3 className="sm:col-span-4 text-sm font-semibold text-[#08101c]">
                  {row.tier}
                </h3>
                <p className="sm:col-span-8 text-sm text-[#47505c] leading-relaxed">
                  {row.detail}
                </p>
              </div>
            ))}
          </div>
        </Reveal>

        {/* Governance & Persistence Transparency */}
        <Reveal className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-4 space-y-3">
            <p className="text-xs font-medium tracking-[0.06em] uppercase text-[#0e6f75]">
              03 · Architecture &amp; Demo Boundaries
            </p>
            <h2 className="font-display text-4xl font-medium text-[#08101c] leading-tight">
              Honest infrastructure boundaries.
            </h2>
          </div>
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-[#f2f0eb] border border-[#ded9cf] p-7 space-y-3 text-sm text-[#252c36] leading-relaxed">
              <p className="font-semibold text-[#08101c]">
                Default-Deny Compliance &amp; Persistence Mode
              </p>
              <p>
                Every compound × jurisdiction combination (<span className="font-mono-data">US · IN · UK · EU</span>) defaults to unavailable pending formal legal basis, licence verification, named reviewer approval, and expiry. Procurement requests are re-evaluated server-side on every submission.
              </p>
              <p>
                <strong>Demonstration Storage Notice:</strong> To keep this environment self-contained without provisioning a hosted SQL server, workflow state (institutions, RFQs, eligibility transitions, and the SHA-256 hash-chained audit ledger) persists in a local file-backed JSON store with graceful in-memory fallback. It must be paired with a durable managed database prior to production serverless deployment.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-2">
              <Link
                href="/access"
                className="inline-flex items-center gap-2 bg-[#08101c] text-[#faf9f6] px-6 py-3.5 text-sm font-medium hover:bg-[#19283e] transition-colors"
              >
                <span>Apply for Institutional Access</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#47505c] hover:text-[#08101c] border-b border-[#c8c1b4] hover:border-[#08101c] pb-1 transition-colors"
              >
                <Lock className="h-3.5 w-3.5" />
                <span>Authorised Compliance Portal</span>
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
