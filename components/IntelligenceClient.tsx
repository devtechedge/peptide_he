'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Search, SlidersHorizontal } from 'lucide-react';
import { EditorialReveal, HairlineRule } from './MotionPrimitives';
import type { IntelligenceEntry, JurisdictionCode } from '@/lib/domain/types';

const CATEGORIES = [
  'All',
  'Regulatory',
  'Clinical Trial',
  'Publication',
  'Anti-Doping',
  'Analytical Standard',
] as const;

function EntryRow({ entry, isRecent }: { entry: IntelligenceEntry; isRecent?: boolean }) {
  return (
    <article className="py-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10">
      <div className="lg:col-span-3 space-y-2 text-[12px] text-secondary">
        <div className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className={`inline-block h-1.5 w-1.5 rounded-full ${
              isRecent ? 'bg-petrol' : 'bg-muted'
            }`}
          />
          <p className="font-mono text-[13px] text-ink font-medium tabular-nums">
            Published {entry.publishedDate}
          </p>
        </div>
        {entry.eventDate && entry.eventDate !== entry.publishedDate && (
          <p className="font-mono text-[11px] text-muted pl-3.5 tabular-nums">
            Event / Effective {entry.eventDate}
          </p>
        )}
        <p className="text-ink font-medium pt-1">
          {entry.category} · {entry.authority}
        </p>
        <p className="text-muted">Evidence: {entry.evidenceGrade}</p>
        <p className="font-mono text-[11px] text-muted">
          Jurisdictions: {entry.jurisdictions.join(' · ')}
        </p>
      </div>

      <div className="lg:col-span-7 space-y-4">
        <h3 className="font-serif text-[clamp(1.55rem,2.4vw,2.15rem)] font-normal text-ink leading-[1.16] [text-wrap:balance]">
          {entry.title}
        </h3>
        <p className="text-[15px] text-secondary leading-[1.7] max-w-[66ch]">
          {entry.summary}
        </p>
        <ul className="space-y-1.5 text-[13px] text-ink/90 pt-1">
          {entry.keyTakeaways.map((t) => (
            <li key={t} className="leading-relaxed">
              — {t}
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 pt-2 text-[12px]">
          <span className="text-muted">Related dossiers:</span>
          {entry.relatedCompounds.slice(0, 6).map((slug) => (
            <Link
              key={slug}
              href={`/compounds/${slug}`}
              className="font-mono text-ink border-b border-hairline-strong hover:border-petrol hover:text-petrol transition-colors"
            >
              {slug}
            </Link>
          ))}
        </div>
      </div>

      <div className="lg:col-span-2 lg:text-right flex lg:flex-col lg:items-end justify-between">
        <a
          href={entry.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-[12px] font-medium text-petrol border-b border-hairline-strong pb-0.5 hover:border-petrol hover:text-ink transition-colors whitespace-nowrap"
        >
          <span>Source Record</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </a>
      </div>
    </article>
  );
}

export function IntelligenceClient({ entries }: { entries: IntelligenceEntry[] }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>('All');
  const [jurisdiction, setJurisdiction] = useState<string>('All');

  const sortedAll = useMemo(
    () => [...entries].sort((a, b) => b.publishedDate.localeCompare(a.publishedDate)),
    [entries]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return sortedAll.filter((e) => {
      if (category !== 'All' && e.category !== category) return false;
      if (
        jurisdiction !== 'All' &&
        !e.jurisdictions.includes(jurisdiction as JurisdictionCode)
      ) {
        return false;
      }
      if (!q) return true;
      return (
        e.title.toLowerCase().includes(q) ||
        e.summary.toLowerCase().includes(q) ||
        e.authority.toLowerCase().includes(q) ||
        e.relatedCompounds.some((s) => s.includes(q))
      );
    });
  }, [sortedAll, query, category, jurisdiction]);

  const recentEntries = useMemo(
    () => filtered.filter((e) => e.publishedDate >= '2026-01-01'),
    [filtered]
  );
  const baselineEntries = useMemo(
    () => filtered.filter((e) => e.publishedDate < '2026-01-01'),
    [filtered]
  );

  const leadDispatch = sortedAll[0];

  const resetFilters = () => {
    setQuery('');
    setCategory('All');
    setJurisdiction('All');
  };

  return (
    <div className="bg-paper min-h-screen text-primary">
      {/* Scientific Journal Issue Masthead */}
      <section
        data-header-surface="light"
        className="bg-paper border-b border-hairline pt-12 pb-12 lg:pt-16 lg:pb-14"
      >
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-ink pb-3 mb-8 font-mono text-[11px] uppercase tracking-[0.18em] text-secondary tabular-nums">
            <span>The Kallisto Dispatch · Issue 03 · December 2026</span>
            <span>
              {entries.filter((e) => e.publishedDate >= '2026-01-01').length} Recent 2026 ·{' '}
              {entries.filter((e) => e.publishedDate < '2026-01-01').length} Baseline
            </span>
          </div>

          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end">
            <EditorialReveal className="lg:col-span-7 space-y-4">
              <h1 className="font-serif text-[clamp(2.5rem,4.8vw,4.3rem)] leading-[1.04] tracking-[-0.025em] text-ink [text-wrap:balance]">
                Regulatory &amp; literature{' '}
                <em className="italic text-petrol">intelligence.</em>
              </h1>
              <p className="max-w-xl text-[15px] sm:text-[16px] leading-[1.68] text-secondary">
                Primary records from U.S. HHS, FDA PCAC, EMA, CDSCO India, UK MHRA, WADA,
                and peer-reviewed systematic reviews — sorted strictly descending by
                publication date with event dates kept distinct.
              </p>
            </EditorialReveal>

            {leadDispatch && (
              <EditorialReveal
                delay={0.08}
                className="lg:col-span-5 lg:border-l lg:border-hairline-strong lg:pl-8 space-y-2.5"
              >
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-petrol tabular-nums">
                  Lead Record · Published {leadDispatch.publishedDate}
                </p>
                <p className="font-serif text-[21px] leading-[1.28] text-ink">
                  {leadDispatch.title}
                </p>
                <a
                  href={leadDispatch.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[12px] font-medium text-petrol hover:text-ink transition-colors"
                >
                  <span>{leadDispatch.authority}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </EditorialReveal>
            )}
          </div>
          <HairlineRule className="mt-10" />
        </div>
      </section>

      {/* Filter Bar */}
      <section
        data-header-surface="mineral"
        className="bg-mineral border-b border-hairline-strong py-6"
      >
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
            <div className="md:col-span-6 relative">
              <label htmlFor="intel-search" className="sr-only">
                Search scientific intelligence
              </label>
              <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
              <input
                id="intel-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search HHS, FDA PCAC, PRISMA, CDSCO, WADA, EMA..."
                className="w-full h-11 pl-10 pr-4 bg-surface border border-hairline-strong rounded-[2px] text-[13px] text-ink placeholder:text-muted focus:outline-none focus:border-petrol"
              />
            </div>

            <div className="md:col-span-6 flex flex-wrap items-center md:justify-end gap-1.5">
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-muted mr-2">
                <SlidersHorizontal className="h-3 w-3" />
                Jurisdiction
              </span>
              {['All', 'US', 'IN', 'UK', 'EU'].map((j) => (
                <button
                  key={j}
                  type="button"
                  onClick={() => setJurisdiction(j)}
                  className={`px-3.5 py-2 text-[12px] font-medium border rounded-[2px] transition-colors cursor-pointer ${
                    jurisdiction === j
                      ? 'bg-ink text-on-ink border-ink'
                      : 'bg-surface text-secondary border-hairline-strong hover:border-ink hover:text-ink'
                  }`}
                >
                  {j}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-3 py-1.5 text-[12px] font-medium border rounded-[2px] transition-colors cursor-pointer ${
                    category === cat
                      ? 'bg-petrol text-on-ink border-petrol'
                      : 'bg-surface text-secondary border-hairline-strong hover:border-ink hover:text-ink'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {(query || category !== 'All' || jurisdiction !== 'All') && (
              <button
                type="button"
                onClick={resetFilters}
                className="text-[12px] font-medium text-petrol underline underline-offset-4 hover:text-ink cursor-pointer"
              >
                Clear filters
              </button>
            )}
          </div>
        </div>
      </section>

      <div
        data-header-surface="light"
        className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-16 space-y-20"
      >
        {filtered.length === 0 ? (
          <div className="py-16 text-center space-y-4 border border-hairline-strong bg-mineral rounded-[2px] p-8">
            <h2 className="font-serif text-3xl text-ink">
              No intelligence entries match
            </h2>
            <p className="text-[14px] text-secondary">
              Adjust your jurisdiction, category, or keyword filter to view archived records.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="px-5 py-2.5 bg-ink text-on-ink text-[12px] font-medium rounded-[2px] hover:bg-petrol transition-colors cursor-pointer"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <>
            {recentEntries.length > 0 && (
              <EditorialReveal>
                <section className="space-y-4" aria-labelledby="recent-2026-heading">
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-ink pb-4">
                    <div className="space-y-1">
                      <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-petrol">
                        Recent Developments · 2026
                      </p>
                      <h2
                        id="recent-2026-heading"
                        className="font-serif text-3xl sm:text-[36px] leading-tight text-ink"
                      >
                        Current policy, systematic reviews &amp; anti-doping updates
                      </h2>
                    </div>
                    <p className="font-mono text-[12px] text-muted tabular-nums">
                      {recentEntries.length} {recentEntries.length === 1 ? 'record' : 'records'}
                    </p>
                  </div>
                  <div className="divide-y divide-hairline border-b border-hairline">
                    {recentEntries.map((entry) => (
                      <EntryRow key={entry.id} entry={entry} isRecent />
                    ))}
                  </div>
                </section>
              </EditorialReveal>
            )}

            {baselineEntries.length > 0 && (
              <EditorialReveal>
                <section className="space-y-4" aria-labelledby="baseline-heading">
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-hairline-strong pb-4">
                    <div className="space-y-1">
                      <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-muted">
                        Earlier &amp; Baseline Reference Material
                      </p>
                      <h2
                        id="baseline-heading"
                        className="font-serif text-3xl sm:text-[36px] leading-tight text-ink/90"
                      >
                        Foundational regulatory determinations &amp; background studies
                      </h2>
                    </div>
                    <p className="font-mono text-[12px] text-muted tabular-nums">
                      {baselineEntries.length}{' '}
                      {baselineEntries.length === 1 ? 'record' : 'records'}
                    </p>
                  </div>
                  <div className="divide-y divide-hairline border-b border-hairline">
                    {baselineEntries.map((entry) => (
                      <EntryRow key={entry.id} entry={entry} />
                    ))}
                  </div>
                </section>
              </EditorialReveal>
            )}
          </>
        )}
      </div>
    </div>
  );
}
