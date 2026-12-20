import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { LazyMolecularScene } from '@/components/LazyMolecularScene';
import { EditorialReveal, HairlineRule } from '@/components/MotionPrimitives';

const CORE_INDEX = [
  {
    num: '01',
    code: 'KM-001',
    name: 'BPC-157',
    detail: '15 aa · 1,419.55 g/mol',
    href: '/compounds/bpc-157',
  },
  {
    num: '02',
    code: 'KM-002',
    name: 'TB-500 (Ac-LKKTETQ)',
    detail: '7 aa · 889.02 base / ~949.1 acetate',
    href: '/compounds/tb-500',
  },
  {
    num: '03',
    code: 'KM-003',
    name: 'Thymosin β4',
    detail: '43 aa · 4,963.55 g/mol',
    href: '/compounds/thymosin-beta-4',
  },
] as const;

export function AtlasHero() {
  return (
    <section
      data-header-surface="light"
      className="relative bg-paper text-primary border-b border-hairline overflow-x-clip"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 pt-10 pb-12 lg:pt-14 lg:pb-16">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Editorial Lead Column */}
          <div className="lg:col-span-6 xl:col-span-6 space-y-7">
            <EditorialReveal y={14}>
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-petrol">
                Institutional Monograph Series · Edition 03 · 2026
              </p>
            </EditorialReveal>

            <EditorialReveal delay={0.06} y={18}>
              <h1 className="font-serif text-[clamp(2.6rem,5.2vw,4.75rem)] leading-[1.04] tracking-[-0.025em] font-normal text-ink [text-wrap:balance]">
                Every molecule has an <em className="italic text-petrol">identity.</em>{' '}
                Every claim has a <em className="italic text-petrol">source.</em>
              </h1>
            </EditorialReveal>

            <EditorialReveal delay={0.12} y={14}>
              <p className="max-w-xl text-[16px] sm:text-[17px] leading-[1.65] text-secondary">
                Kallisto Molecular is an institution-facing peptide research atlas anchored
                on BPC-157, TB-500, and full-length Thymosin β4. Built for laboratories,
                compliance officers, and procurement teams demanding sequence accuracy,
                orthogonal provenance, and default-deny jurisdiction discipline.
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
              <p className="font-mono text-[11px] tracking-[0.08em] text-muted pt-1">
                18 catalogued compounds · US · IN · UK · EU · Laboratory research only
              </p>
            </EditorialReveal>
          </div>

          {/* Translucent Quartz-Glass Sculpture Column */}
          <div className="lg:col-span-6 xl:col-span-6">
            <EditorialReveal delay={0.1} y={16}>
              <div className="relative aspect-[4/3] sm:aspect-[5/4] lg:aspect-[1/1] max-h-[580px] w-full overflow-hidden rounded-[2px] border border-hairline bg-mineral/45">
                <LazyMolecularScene
                  motif="triad"
                  accentHex="#193C40"
                  theme="light"
                  ariaLabel="Conceptual translucent quartz-glass and brushed-brass helical sculpture"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 bg-gradient-to-t from-paper/85 via-paper/35 to-transparent px-4 py-3.5 sm:px-5">
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-secondary">
                    Fig. 00 · Conceptual sculpture
                  </span>
                  <span className="font-mono text-[10px] tracking-[0.06em] text-muted text-right">
                    Not experimental coordinates
                  </span>
                </div>
              </div>
            </EditorialReveal>
          </div>
        </div>

        {/* Bottom Core Monograph Index Strip */}
        <HairlineRule className="mt-12 lg:mt-14" delay={0.25} />
        <div className="grid grid-cols-1 divide-y divide-hairline md:grid-cols-3 md:divide-y-0 md:divide-x pt-1">
          {CORE_INDEX.map((item) => (
            <Link
              key={item.code}
              href={item.href}
              className="group flex items-baseline justify-between gap-4 py-5 md:px-6 md:first:pl-0 md:last:pr-0 transition-colors"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.14em] text-muted tabular-nums">
                  <span>{item.num}</span>
                  <span>·</span>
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
