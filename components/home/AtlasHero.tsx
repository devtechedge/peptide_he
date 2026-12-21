import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { LazyMolecularScene } from '@/components/LazyMolecularScene';
import { EditorialReveal, HairlineRule } from '@/components/MotionPrimitives';
import { formatMass, getAtlasCounts, getCoreTriad } from '@/lib/domain/chemistry';

export function AtlasHero() {
  const { bpc157, tb500, tb4, tb500AcetateApproxMw } = getCoreTriad();
  const { compoundCount, jurisdictionCount } = getAtlasCounts();

  const coreIndex = [
    {
      num: '01',
      code: bpc157.code,
      name: bpc157.name,
      detail: `${bpc157.residueCount} aa · ${formatMass(bpc157.molecularWeight)}`,
      href: `/compounds/${bpc157.slug}`,
    },
    {
      num: '02',
      code: tb500.code,
      name: `${tb500.name} (${tb500.sequenceOneLetter.replace(/-OH$/, '')})`,
      detail: `${tb500.residueCount} aa · ${tb500.molecularWeight.toFixed(2)} base / ~${tb500AcetateApproxMw.toFixed(1)} acetate`,
      href: `/compounds/${tb500.slug}`,
    },
    {
      num: '03',
      code: tb4.code,
      name: tb4.name,
      detail: `${tb4.residueCount} aa · ${formatMass(tb4.molecularWeight)}`,
      href: `/compounds/${tb4.slug}`,
    },
  ];

  return (
    <section
      data-header-surface="light"
      className="relative bg-paper text-primary border-b border-hairline overflow-x-clip"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 pt-10 pb-12 lg:pt-14 lg:pb-16">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Editorial Lead Column */}
          <div className="lg:col-span-6 space-y-7">
            <EditorialReveal y={14}>
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-petrol">
                Institutional Monograph Series · Edition 03 · 2026
              </p>
            </EditorialReveal>

            <EditorialReveal delay={0.06} y={18}>
              <h1 className="font-serif text-[clamp(2.65rem,5.2vw,4.75rem)] leading-[1.03] tracking-[-0.025em] font-normal text-ink [text-wrap:balance]">
                Every molecule has an <em className="italic text-petrol">identity.</em>{' '}
                Every claim has a <em className="italic text-petrol">source.</em>
              </h1>
            </EditorialReveal>

            <EditorialReveal delay={0.12} y={14}>
              <p className="max-w-xl text-[16px] sm:text-[17px] leading-[1.66] text-secondary">
                Kallisto Molecular is an institution-facing peptide research atlas anchored
                on {bpc157.name}, {tb500.name}, and full-length {tb4.name}. Built for
                laboratories, compliance officers, and procurement teams demanding sequence
                accuracy, orthogonal provenance, and default-deny jurisdiction discipline.
              </p>
            </EditorialReveal>

            <EditorialReveal delay={0.18} y={12}>
              <div className="flex flex-wrap items-center gap-4 pt-1">
                <Link
                  href="/catalogue"
                  className="inline-flex items-center gap-2 rounded-[2px] bg-ink px-6 py-3.5 text-[13px] font-medium tracking-[0.025em] text-on-ink transition-colors hover:bg-petrol"
                >
                  <span>Explore the Atlas</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/access"
                  className="inline-flex items-center gap-1.5 rounded-[2px] border border-hairline-strong bg-surface px-5 py-3.5 text-[13px] font-medium tracking-[0.02em] text-ink transition-colors hover:border-petrol hover:text-petrol"
                >
                  <span>Request Institutional Access</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </EditorialReveal>

            <EditorialReveal delay={0.24} y={10}>
              <p className="font-mono text-[11px] tracking-[0.06em] text-muted pt-1 tabular-nums">
                {compoundCount} monographs · {jurisdictionCount} jurisdictions (US · IN · UK · EU) · Research use only
              </p>
            </EditorialReveal>
          </div>

          {/* Translucent Quartz-Glass Sculpture Column */}
          <div className="lg:col-span-6">
            <EditorialReveal delay={0.1} y={16}>
              <div className="space-y-2.5">
                <div className="relative aspect-[4/3] sm:aspect-[5/4] lg:aspect-[1/1] max-h-[560px] w-full overflow-hidden rounded-[2px] border border-hairline bg-mineral/40">
                  <LazyMolecularScene
                    motif="triad"
                    accentHex="#193C40"
                    theme="light"
                    ariaLabel="Conceptual translucent quartz-glass and brushed-brass helical sculpture"
                  />
                </div>
                <div className="flex items-center justify-between gap-4 font-mono text-[10px] tracking-[0.1em] text-muted">
                  <span className="uppercase">Fig. 00 · Conceptual sculpture</span>
                  <span>Not experimental coordinates · Move pointer to tilt</span>
                </div>
              </div>
            </EditorialReveal>
          </div>
        </div>

        {/* Bottom Core Monograph Index Strip */}
        <HairlineRule className="mt-12 lg:mt-14" delay={0.22} />
        <div className="grid grid-cols-1 divide-y divide-hairline md:grid-cols-3 md:divide-y-0 md:divide-x pt-1">
          {coreIndex.map((item) => (
            <Link
              key={item.code}
              href={item.href}
              className="group flex items-baseline justify-between gap-4 py-5 md:px-6 md:first:pl-0 md:last:pr-0 transition-colors"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-muted tabular-nums">
                  <span>{item.num}</span>
                  <span aria-hidden="true">·</span>
                  <span>{item.code}</span>
                </div>
                <p className="font-serif text-[21px] leading-snug text-ink group-hover:text-petrol transition-colors">
                  {item.name}
                </p>
                <p className="font-mono text-[11px] text-secondary tabular-nums">
                  {item.detail}
                </p>
              </div>
              <ArrowUpRight
                className="h-4 w-4 shrink-0 text-muted transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-petrol"
                aria-hidden="true"
              />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
