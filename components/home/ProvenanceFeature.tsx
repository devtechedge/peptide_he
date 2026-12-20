import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { CurtainReveal, EditorialReveal } from '@/components/MotionPrimitives';

const QC_METHODS = [
  { method: 'RP-HPLC (214 nm)', role: 'Chromatographic purity & deletion-peptide profile' },
  { method: 'ESI-MS / HRMS', role: 'Molecular mass & adduct / counter-ion confirmation' },
  { method: 'Karl Fischer & IC', role: 'Residual water, acetate / TFA counter-ion content' },
  { method: 'LAL Endotoxin', role: 'Bacterial endotoxin verification per batch specification' },
] as const;

export function ProvenanceFeature() {
  return (
    <section
      data-header-surface="petrol"
      className="bg-petrol text-on-ink border-b border-petrol-line"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-20 lg:py-28">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-6 space-y-6">
            <EditorialReveal>
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-metal-soft">
                Analytical Provenance Framework
              </p>
            </EditorialReveal>

            <EditorialReveal delay={0.05}>
              <h2 className="font-serif text-[clamp(2rem,3.6vw,3.15rem)] leading-[1.1] tracking-[-0.02em] text-on-ink [text-wrap:balance]">
                Purity is a single number.{' '}
                <em className="italic text-metal-soft">Provenance</em> is the entire
                record.
              </h2>
            </EditorialReveal>

            <EditorialReveal delay={0.1}>
              <p className="max-w-xl text-[15px] leading-[1.7] text-on-ink/80">
                Modeled against the EMA synthetic peptide guideline (
                <span className="font-mono text-[13px] text-on-ink">
                  EMA/CHMP/CVMP/QWP/367182/2025
                </span>
                , effective 1 June 2026), our analytical ledger pairs orthogonal
                characterisation, SHA-256 document digests, and explicit counter-ion
                disclosures on every lot record.
              </p>
            </EditorialReveal>

            <EditorialReveal delay={0.14}>
              <dl className="grid grid-cols-1 gap-4 border-t border-petrol-line pt-6 sm:grid-cols-2">
                {QC_METHODS.map((item) => (
                  <div key={item.method} className="space-y-1">
                    <dt className="font-mono text-[12px] font-medium text-metal-soft">
                      {item.method}
                    </dt>
                    <dd className="text-[13px] leading-relaxed text-on-ink/75">
                      {item.role}
                    </dd>
                  </div>
                ))}
              </dl>
            </EditorialReveal>

            <EditorialReveal delay={0.18}>
              <div className="flex flex-wrap items-center gap-6 pt-2">
                <Link
                  href="/provenance"
                  className="inline-flex items-center gap-2 rounded-[2px] bg-paper px-5 py-3 text-[13px] font-medium text-petrol transition-colors hover:bg-mineral"
                >
                  <span>Inspect Analytical Ledger</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-on-ink-muted">
                  Synthetic Demo Data Clearly Disclosed
                </span>
              </div>
            </EditorialReveal>
          </div>

          <div className="lg:col-span-6">
            <CurtainReveal className="relative aspect-[4/3] w-full rounded-[2px] border border-petrol-line bg-petrol-light/40">
              <Image
                src="/images/atlas-analytical-bench.jpg"
                alt="Editorial analytical bench plate with laboratory glassware and chromatographic reference instruments"
                fill
                sizes="(min-width: 1024px) 48vw, 95vw"
                referrerPolicy="no-referrer"
                className="object-cover"
              />
            </CurtainReveal>
            <p className="mt-2.5 font-mono text-[10px] uppercase tracking-[0.12em] text-on-ink-muted">
              Illustrative laboratory plate · Demo lots &amp; traces are synthetic
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
