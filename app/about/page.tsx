import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Lock } from 'lucide-react';
import { CurtainReveal, EditorialReveal } from '@/components/MotionPrimitives';
import { COMPOUNDS } from '@/lib/domain/compounds-data';

export default function AboutPage() {
  return (
    <div className="bg-paper min-h-screen text-primary">
      {/* Editorial Institutional Portrait Opening */}
      <section
        data-header-surface="light"
        className="bg-paper border-b border-hairline pt-12 pb-16 lg:pt-16 lg:pb-20"
      >
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <EditorialReveal className="lg:col-span-6 space-y-5">
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-petrol">
                About Kallisto Molecular
              </p>
              <h1 className="font-serif text-[clamp(2.4rem,4.6vw,4.1rem)] leading-[1.06] tracking-[-0.025em] text-ink [text-wrap:balance]">
                An institutional research atlas built on{' '}
                <em className="italic text-petrol">restraint.</em>
              </h1>
              <p className="max-w-xl text-[15px] sm:text-[16px] leading-[1.7] text-secondary">
                We separate molecular chemistry, evidence grading, and
                jurisdiction-specific regulatory law from commercial hype — serving
                accredited institutions with traceable scientific dossiers rather than
                consumer marketing.
              </p>
            </EditorialReveal>

            <div className="lg:col-span-6">
              <CurtainReveal className="relative aspect-[16/10] w-full rounded-[2px] border border-hairline-strong bg-mineral">
                <Image
                  src="/images/synthesis-cleanroom-interior.jpg"
                  alt="Editorial photograph of a modern peptide synthesis cleanroom laboratory"
                  fill
                  sizes="(min-width: 1024px) 48vw, 95vw"
                  referrerPolicy="no-referrer"
                  className="object-cover"
                />
              </CurtainReveal>
              <p className="mt-2.5 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                Editorial environment photograph · Not a facility audit claim
              </p>
            </div>
          </div>
        </div>
      </section>

      <div
        data-header-surface="light"
        className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-20 space-y-24"
      >
        {/* Scientific Philosophy */}
        <EditorialReveal className="grid grid-cols-1 lg:grid-cols-12 gap-12 border-b border-hairline-strong pb-20">
          <div className="lg:col-span-4 space-y-3">
            <p className="font-mono text-[11px] font-medium tracking-[0.14em] uppercase text-petrol">
              01 · Scientific Mandate
            </p>
            <h2 className="font-serif text-[34px] text-ink leading-tight">
              Molecular precision before commentary.
            </h2>
          </div>
          <div className="lg:col-span-8 space-y-6 text-[16px] text-secondary leading-[1.72] max-w-2xl">
            <p>
              Across secondary peptide markets, distinct molecules are routinely merged
              under single marketing names, preclinical rodent studies are framed as human
              efficacy, and &ldquo;Research Use Only&rdquo; labels are misused as legal
              shields.
            </p>
            <p>
              Kallisto Molecular indexes {COMPOUNDS.length} distinct molecular dossiers
              independently. BPC-157 (15 aa), TB-500 (Ac-LKKTETQ, 7 aa fragment), and
              full-length Thymosin β4 (43 aa) each maintain separate CAS identifiers,
              sequence maps, molecular weights, evidence ratings, and regulatory files.
              Evidence is never transferred between compounds without direct supporting
              studies.
            </p>
            <p>
              We do not publish human or veterinary dosing guidance, injection
              instructions, reconstitution ratios, cycling protocols, or therapeutic
              efficacy claims.
            </p>
          </div>
        </EditorialReveal>

        {/* Evidence Taxonomy */}
        <EditorialReveal className="grid grid-cols-1 lg:grid-cols-12 gap-12 border-b border-hairline-strong pb-20">
          <div className="lg:col-span-4 space-y-3">
            <p className="font-mono text-[11px] font-medium tracking-[0.14em] uppercase text-petrol">
              02 · Evidence Grading
            </p>
            <h2 className="font-serif text-[34px] text-ink leading-tight">
              Four distinct tiers of human readiness.
            </h2>
          </div>
          <div className="lg:col-span-8 divide-y divide-hairline border-t border-b border-hairline-strong">
            {[
              {
                tier: 'Preclinical Only',
                detail:
                  'In-vitro and animal literature without adequately powered human randomized controlled trials (e.g., BPC-157, TB-500). Exploratory human case/pilot data remain explicitly segregated and graded for bias.',
              },
              {
                tier: 'Early Human / Pilot',
                detail:
                  'Small Phase 1 or exploratory human cohorts evaluating pharmacokinetics or initial tolerability, insufficient for marketing authorisation.',
              },
              {
                tier: 'Phase 2 / Phase 3 Clinical',
                detail:
                  'Registered interventional clinical trials on ClinicalTrials.gov investigating defined therapeutic endpoints (e.g., retatrutide, cagrilintide, full-length timbetasin). Still unapproved unless formally authorised.',
              },
              {
                tier: 'Approved Labelled Therapy',
                detail:
                  'Prescription medicinal products holding formal marketing authorisation in named jurisdictions (e.g., tesamorelin, bremelanotide/PT-141). Segregated strictly from research-material procurement.',
              },
            ].map((row) => (
              <div key={row.tier} className="py-6 grid grid-cols-1 sm:grid-cols-12 gap-4">
                <h3 className="sm:col-span-4 text-[14px] font-semibold text-ink">
                  {row.tier}
                </h3>
                <p className="sm:col-span-8 text-[14px] text-secondary leading-relaxed">
                  {row.detail}
                </p>
              </div>
            ))}
          </div>
        </EditorialReveal>

        {/* Governance & Persistence Transparency */}
        <section id="governance" className="scroll-mt-24">
          <EditorialReveal className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-4 space-y-3">
              <p className="font-mono text-[11px] font-medium tracking-[0.14em] uppercase text-petrol">
                03 · Architecture &amp; Demo Boundaries
              </p>
              <h2 className="font-serif text-[34px] text-ink leading-tight">
                Honest infrastructure boundaries.
              </h2>
            </div>
            <div className="lg:col-span-8 space-y-6">
              <div className="bg-mineral border border-hairline-strong rounded-[2px] p-7 space-y-3 text-[14px] text-secondary leading-relaxed">
                <p className="font-semibold text-ink">
                  Default-Deny Compliance &amp; Persistence Mode
                </p>
                <p>
                  Every compound × jurisdiction combination (
                  <span className="font-mono text-[13px] text-ink">US · IN · UK · EU</span>
                  ) defaults to unavailable pending formal legal basis, licence
                  verification, named reviewer approval, and expiry. Procurement requests
                  are re-evaluated server-side on every submission.
                </p>
                <p>
                  <strong className="text-ink">Demonstration Storage Notice:</strong> To
                  keep this environment self-contained without provisioning a hosted SQL
                  server, workflow state (institutions, RFQs, eligibility transitions, and
                  the SHA-256 hash-chained audit ledger) persists in a local file-backed
                  JSON store with graceful in-memory fallback. It must be paired with a
                  durable managed database prior to production serverless deployment.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-2">
                <Link
                  href="/access"
                  className="inline-flex items-center gap-2 bg-ink text-on-ink rounded-[2px] px-6 py-3.5 text-[13px] font-medium hover:bg-petrol transition-colors"
                >
                  <span>Apply for Institutional Access</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 text-[12px] font-medium text-secondary hover:text-ink border-b border-hairline-strong hover:border-ink pb-1 transition-colors"
                >
                  <Lock className="h-3.5 w-3.5" />
                  <span>Authorised Compliance Portal</span>
                </Link>
              </div>
            </div>
          </EditorialReveal>
        </section>
      </div>
    </div>
  );
}
