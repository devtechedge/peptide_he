'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Search, SlidersHorizontal } from 'lucide-react';
import { PageHero } from './PageHero';
import { Reveal } from './Reveal';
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
      <div className="lg:col-span-3 space-y-2 text-xs text-[#4f5866]">
        <div className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className={`inline-block h-1.5 w-1.5 ${
              isRecent ? 'bg-[#0e6f75]' : 'bg-[#8f99a8]'
            }`}
          />
          <p className="font-mono-data text-sm text-[#08101c] font-medium">
            {entry.publishedDate}
          </p>
        </div>
        <p className="text-[#252c36] font-medium">
          {entry.category} · {entry.authority}
        </p>
        <p className="text-[#525c6b]">Evidence: {entry.evidenceGrade}</p>
        <p className="font-mono-data text-[#525c6b]">
          Jurisdictions: {entry.jurisdictions.join(' · ')}
        </p>
      </div>

      <div className="lg:col-span-7 space-y-4">
        <h3 className="font-display text-3xl sm:text-[34px] font-medium text-[#08101c] leading-[1.14] text-balance">
          {entry.title}
        </h3>
        <p className="text-[15px] text-[#3f4856] leading-[1.68] max-w-[66ch]">
          {entry.summary}
        </p>
        <ul className="space-y-1.5 text-[13px] text-[#252c36] pt-1 border-l border-[#ded9cf] pl-4">
          {entry.keyTakeaways.map((t) => (
            <li key={t} className="leading-relaxed">
              {t}
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 pt-2 text-xs">
          <span className="text-[#525c6b]">Related dossiers:</span>
          {entry.relatedCompounds.slice(0, 6).map((slug) => (
            <Link
              key={slug}
              href={`/compounds/${slug}`}
              className="font-mono-data text-[#08101c] border-b border-[#c8c1b4] hover:border-[#0e6f75] hover:text-[#0e6f75] transition-colors"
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
          rel="noreferrer"
          className="inline-flex items-center gap-1 text-xs font-medium text-[#08101c] border-b border-[#c8c1b4] pb-0.5 hover:border-[#0e6f75] hover:text-[#0e6f75] transition-colors whitespace-nowrap"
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

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...entries]
      .sort((a, b) => b.publishedDate.localeCompare(a.publishedDate))
      .filter((e) => {
        if (category !== 'All' && e.category !== category) return false;
        if (
          jurisdiction !== 'All' &&
          !e.jurisdictions.includes(jurisdiction as JurisdictionCode)
        )
          return false;
        if (!q) return true;
        return (
          e.title.toLowerCase().includes(q) ||
          e.summary.toLowerCase().includes(q) ||
          e.authority.toLowerCase().includes(q) ||
          e.relatedCompounds.some((s) => s.includes(q))
        );
      });
  }, [entries, query, category, jurisdiction]);

  const recentEntries = useMemo(
    () => filtered.filter((e) => e.publishedDate >= '2026-01-01'),
    [filtered]
  );
  const baselineEntries = useMemo(
    () => filtered.filter((e) => e.publishedDate < '2026-01-01'),
    [filtered]
  );

  const resetFilters = () => {
    setQuery('');
    setCategory('All');
    setJurisdiction('All');
  };

  return (
    <div className="bg-[#faf9f6] min-h-screen text-[#161d27]">
      <PageHero
        eyebrow="Scientific & Regulatory Intelligence"
        title="Dated policy briefs & evidence monitoring."
        description="Primary updates from FDA PCAC, HHS, EMA, CDSCO India, UK MHRA, WADA, and ClinicalTrials.gov reviewed through December 2026. Recent 2026 developments are strictly separated from earlier baseline reference records."
      >
        <div className="pt-2 flex flex-wrap gap-x-6 gap-y-2 text-xs text-[#b7c2d0] font-mono-data">
          <span>{entries.filter((e) => e.publishedDate >= '2026-01-01').length} Recent 2026 Records</span>
          <span>{entries.filter((e) => e.publishedDate < '2026-01-01').length} Baseline Reference Records</span>
          <span>Jurisdictions: US · IN · UK · EU</span>
        </div>
      </PageHero>

      <section className="bg-[#f2f0eb] border-b border-[#ded9cf] py-6">
        <div className="mx-auto max-w-[1360px] px-6 md:px-10 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
            <div className="md:col-span-6 relative">
              <label htmlFor="intel-search" className="sr-only">
                Search scientific intelligence
              </label>
              <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#525c6b]" />
              <input
                id="intel-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search HHS, FDA PCAC, PRISMA, CDSCO, WADA, EMA..."
                className="w-full h-11 pl-10 pr-4 bg-[#faf9f6] border border-[#c8c1b4] text-sm text-[#08101c] placeholder:text-[#66707f] focus:outline-none focus:border-[#0e6f75]"
              />
            </div>

            <div className="md:col-span-6 flex flex-wrap items-center md:justify-end gap-1.5">
              <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.06em] text-[#525c6b] mr-2">
                <SlidersHorizontal className="h-3 w-3" />
                Jurisdiction
              </span>
              {['All', 'US', 'IN', 'UK', 'EU'].map((j) => (
                <button
                  key={j}
                  type="button"
                  onClick={() => setJurisdiction(j)}
                  className={`px-3.5 py-2 text-xs font-medium border transition-colors ${
                    jurisdiction === j
                      ? 'bg-[#08101c] text-[#f5f3ee] border-[#08101c]'
                      : 'bg-[#faf9f6] text-[#252c36] border-[#c8c1b4] hover:border-[#08101c]'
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
                  className={`px-3 py-1.5 text-xs font-medium border transition-colors ${
                    category === cat
                      ? 'bg-[#0e6f75] text-white border-[#0e6f75]'
                      : 'bg-[#faf9f6] text-[#252c36] border-[#ded9cf] hover:border-[#08101c]'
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
                className="text-xs font-medium text-[#0e6f75] underline underline-offset-4 hover:text-[#08101c]"
              >
                Clear filters
              </button>
            )}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1360px] px-6 md:px-10 py-16 space-y-20">
        {filtered.length === 0 ? (
          <div className="py-16 text-center space-y-4 border border-[#ded9cf] bg-[#f2f0eb] p-8">
            <h2 className="font-display text-3xl text-[#08101c]">
              No intelligence entries match
            </h2>
            <p className="text-sm text-[#4f5866]">
              Adjust your jurisdiction, category, or keyword filter to view archived records.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="px-5 py-2.5 bg-[#08101c] text-[#f5f3ee] text-xs font-medium hover:bg-[#0e6f75] transition-colors"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <>
            {/* Section 1: Recent 2026 Developments */}
            {recentEntries.length > 0 && (
              <Reveal>
                <section className="space-y-4" aria-labelledby="recent-2026-heading">
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[#08101c] pb-4">
                    <div className="space-y-1">
                      <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#0e6f75]">
                        Recent Developments · 2026
                      </p>
                      <h2
                        id="recent-2026-heading"
                        className="font-display text-3xl sm:text-4xl font-medium text-[#08101c]"
                      >
                        Current policy, systematic reviews &amp; anti-doping updates
                      </h2>
                    </div>
                    <p className="font-mono-data text-xs text-[#525c6b]">
                      {recentEntries.length} {recentEntries.length === 1 ? 'record' : 'records'}
                    </p>
                  </div>
                  <div className="divide-y divide-[#ded9cf] border-b border-[#ded9cf]">
                    {recentEntries.map((entry) => (
                      <EntryRow key={entry.id} entry={entry} isRecent />
                    ))}
                  </div>
                </section>
              </Reveal>
            )}

            {/* Section 2: Earlier & Baseline Reference */}
            {baselineEntries.length > 0 && (
              <Reveal>
                <section className="space-y-4" aria-labelledby="baseline-heading">
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[#c8c1b4] pb-4">
                    <div className="space-y-1">
                      <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#525c6b]">
                        Earlier &amp; Baseline Reference Material
                      </p>
                      <h2
                        id="baseline-heading"
                        className="font-display text-3xl sm:text-4xl font-medium text-[#252c36]"
                      >
                        Foundational regulatory determinations &amp; background studies
                      </h2>
                    </div>
                    <p className="font-mono-data text-xs text-[#525c6b]">
                      {baselineEntries.length}{' '}
                      {baselineEntries.length === 1 ? 'record' : 'records'}
                    </p>
                  </div>
                  <div className="divide-y divide-[#ded9cf] border-b border-[#ded9cf]">
                    {baselineEntries.map((entry) => (
                      <EntryRow key={entry.id} entry={entry} />
                    ))}
                  </div>
                </section>
              </Reveal>
            )}
          </>
        )}
      </div>
    </div>
  );
}
