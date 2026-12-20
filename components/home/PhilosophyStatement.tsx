import { EditorialReveal, HairlineRule } from '@/components/MotionPrimitives';

export function PhilosophyStatement() {
  return (
    <section
      data-header-surface="mineral"
      className="bg-mineral text-primary border-b border-hairline-strong/70"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-20 lg:py-28">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-3">
            <EditorialReveal>
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-secondary">
                Editorial Mandate
              </p>
              <HairlineRule className="mt-4 max-w-[140px]" colorClass="bg-petrol/45" />
            </EditorialReveal>
          </div>

          <div className="lg:col-span-9 space-y-8">
            <EditorialReveal delay={0.05} y={18}>
              <blockquote className="font-serif text-[clamp(1.75rem,3.4vw,3rem)] leading-[1.2] tracking-[-0.02em] text-ink [text-wrap:balance]">
                Most peptide catalogues blur distinct molecules, cite secondary blogs as
                evidence, and treat a <em className="italic text-petrol">“research use”</em>{' '}
                disclaimer as permission to sell. We separate identity, salt form,
                evidence certainty, and law on every page.
              </blockquote>
            </EditorialReveal>

            <EditorialReveal delay={0.12} y={12}>
              <div className="grid grid-cols-1 gap-6 pt-4 sm:grid-cols-3 border-t border-hairline-strong/80">
                <div className="space-y-1.5">
                  <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-petrol">
                    Identity First
                  </p>
                  <p className="text-[14px] leading-relaxed text-secondary">
                    TB-500 (<span className="font-mono text-[12px]">Ac-LKKTETQ</span>, 7 aa)
                    and full-length Thymosin β4 (43 aa) are never conflated or aliased.
                  </p>
                </div>
                <div className="space-y-1.5">
                  <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-petrol">
                    Primary Citations
                  </p>
                  <p className="text-[14px] leading-relaxed text-secondary">
                    Every regulatory summary links directly to HHS, FDA, EMA, CDSCO,
                    WADA, or peer-reviewed PubMed records.
                  </p>
                </div>
                <div className="space-y-1.5">
                  <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-petrol">
                    Default-Deny Access
                  </p>
                  <p className="text-[14px] leading-relaxed text-secondary">
                    No consumer checkout. Server-side eligibility checks enforce active
                    jurisdiction approval before procurement quoting.
                  </p>
                </div>
              </div>
            </EditorialReveal>
          </div>
        </div>
      </div>
    </section>
  );
}
