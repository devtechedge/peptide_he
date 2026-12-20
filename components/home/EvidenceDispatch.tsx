import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { getSortedIntelligenceEntries } from '@/lib/domain/intelligence-data';
import { EditorialReveal, HairlineRule } from '@/components/MotionPrimitives';

export function EvidenceDispatch() {
  const entries = getSortedIntelligenceEntries().slice(0, 3);
  const lead = entries[0];
  const secondary = entries.slice(1, 3);

  return (
    <section
      data-header-surface="mineral"
      className="bg-mineral text-primary border-b border-hairline-strong/70"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-20 lg:py-28">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="space-y-2.5">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-petrol">
              Regulatory &amp; Literature Dispatch · Issue 03
            </p>
            <h2 className="font-serif text-[clamp(1.9rem,3.3vw,2.9rem)] leading-[1.1] tracking-[-0.02em] text-ink">
              Primary records, sorted strictly by publication date.
            </h2>
          </div>
          <Link
            href="/intelligence"
            className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 text-[13px] font-medium text-petrol hover:text-ink transition-colors group"
          >
            <span>Read all dispatches</span>
            <ArrowRight
              className="h-4 w-4 transition-transform group-hover:translate-x-1"
              aria-hidden="true"
            />
          </Link>
        </div>

        <HairlineRule className="my-10" colorClass="bg-hairline-strong" />

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Lead Story */}
          {lead && (
            <EditorialReveal as="article" className="lg:col-span-7 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-secondary tabular-nums">
                  <span className="text-petrol font-medium">{lead.category}</span>
                  <span>·</span>
                  <span>{lead.authority}</span>
                  <span>·</span>
                  <span>Published {lead.publishedDate}</span>
                  {lead.eventDate && lead.eventDate !== lead.publishedDate && (
                    <>
                      <span>·</span>
                      <span>Event {lead.eventDate}</span>
                    </>
                  )}
                </div>

                <h3 className="font-serif text-[clamp(1.65rem,2.6vw,2.35rem)] leading-[1.18] tracking-[-0.02em] text-ink">
                  <Link
                    href="/intelligence"
                    className="hover:text-petrol transition-colors"
                  >
                    {lead.title}
                  </Link>
                </h3>

                <p className="text-[15px] leading-[1.7] text-secondary max-w-2xl">
                  {lead.summary}
                </p>
              </div>

              <div className="pt-2">
                <a
                  href={lead.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[13px] font-medium text-ink underline underline-offset-4 decoration-hairline-strong hover:text-petrol hover:decoration-petrol transition-colors"
                >
                  <span>Inspect primary source document</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </EditorialReveal>
          )}

          {/* Secondary Stack */}
          <div className="lg:col-span-5 divide-y divide-hairline-strong lg:border-l lg:border-hairline-strong lg:pl-10 flex flex-col justify-between">
            {secondary.map((entry, idx) => (
              <EditorialReveal
                key={entry.id}
                as="article"
                delay={0.08 + idx * 0.06}
                className="py-6 first:pt-0 last:pb-0 space-y-3"
              >
                <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-muted tabular-nums">
                  <span className="text-petrol font-medium">{entry.category}</span>
                  <span>·</span>
                  <span>Published {entry.publishedDate}</span>
                  {entry.eventDate && entry.eventDate !== entry.publishedDate && (
                    <>
                      <span>·</span>
                      <span>Screened {entry.eventDate}</span>
                    </>
                  )}
                </div>

                <h3 className="font-serif text-[21px] leading-[1.26] tracking-[-0.01em] text-ink">
                  <Link
                    href="/intelligence"
                    className="hover:text-petrol transition-colors"
                  >
                    {entry.title}
                  </Link>
                </h3>

                <p className="text-[14px] leading-[1.6] text-secondary line-clamp-3">
                  {entry.summary}
                </p>

                <a
                  href={entry.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[12px] font-medium text-petrol hover:text-ink transition-colors"
                >
                  <span>{entry.authority}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </EditorialReveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
