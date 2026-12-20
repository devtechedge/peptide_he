'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Search } from 'lucide-react';
import type { IntelligenceEntry, JurisdictionCode } from '@/lib/domain/types';

const CATEGORIES = [
  'All',
  'Regulatory',
  'Clinical Trial',
  'Publication',
  'Anti-Doping',
  'Analytical Standard',
] as const;

export function IntelligenceClient({ entries }: { entries: IntelligenceEntry[] }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>('All');
  const [jurisdiction, setJurisdiction] = useState<string>('All');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return entries.filter((e) => {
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

  return (
    <div className="bg-white min-h-screen">
      <section className="bg-[#06080d] text-white border-b border-[#1b2434] py-16">
        <div className="mx-auto max-w-[1360px] px-6 md:px-10 space-y-4">
          <p className="text-xs font-medium tracking-wide text-[#22d3ee]">
            Scientific &amp; Regulatory Intelligence
          </p>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-medium tracking-tight">
            Dated trial monitoring &amp; global policy.
          </h1>
          <p className="text-base text-slate-300 max-w-2xl leading-relaxed">
            Primary updates from FDA PCAC, HHS, EMA, CDSCO India, UK MHRA, WADA, and ClinicalTrials.gov reviewed through December 2026. No fabricated rankings, sales data, or unverified claims.
          </p>
        </div>
      </section>

      <section className="bg-[#f5f7f9] border-b border-[#e1e6ed] py-6">
        <div className="mx-auto max-w-[1360px] px-6 md:px-10 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
            <div className="md:col-span-6 relative">
              <label htmlFor="intel-search" className="sr-only">
                Search scientific intelligence
              </label>
              <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
              <input
                id="intel-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search FDA PCAC, Retatrutide, CDSCO, WADA, EMA..."
                className="w-full h-11 pl-10 pr-4 bg-white border border-[#cbd5e1] text-sm focus:outline-none focus:border-[#0ea5b7]"
              />
            </div>

            <div className="md:col-span-6 flex flex-wrap md:justify-end gap-1.5">
              {['All', 'US', 'IN', 'UK', 'EU'].map((j) => (
                <button
                  key={j}
                  type="button"
                  onClick={() => setJurisdiction(j)}
                  className={`px-3.5 py-2 text-xs font-medium border transition-colors ${
                    jurisdiction === j
                      ? 'bg-[#06080d] text-white border-[#06080d]'
                      : 'bg-white text-slate-700 border-[#cbd5e1] hover:border-[#06080d]'
                  }`}
                >
                  {j}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 text-xs font-medium border transition-colors ${
                  category === cat
                    ? 'bg-[#06080d] text-white border-[#06080d]'
                    : 'bg-white text-slate-700 border-[#d5dce6] hover:border-[#06080d]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1360px] px-6 md:px-10 py-14">
        {filtered.length === 0 ? (
          <div className="py-16 text-center space-y-3">
            <h2 className="font-display text-3xl text-[#06080d]">
              No intelligence entries match
            </h2>
            <p className="text-sm text-slate-600">
              Adjust your jurisdiction or keyword filter to view archived records.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#e1e6ed] border-t border-b border-[#e1e6ed]">
            {filtered.map((entry) => (
              <article
                key={entry.id}
                className="py-10 grid grid-cols-1 lg:grid-cols-12 gap-8"
              >
                <div className="lg:col-span-3 space-y-2 text-xs text-slate-600">
                  <p className="font-mono-data text-sm text-[#06080d] font-medium">
                    {entry.publishedDate}
                  </p>
                  <p>{entry.category} · {entry.authority}</p>
                  <p className="text-slate-500">{entry.evidenceGrade}</p>
                  <p className="font-mono-data text-slate-500">
                    Jurisdictions: {entry.jurisdictions.join(' · ')}
                  </p>
                </div>

                <div className="lg:col-span-7 space-y-4">
                  <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#06080d] leading-tight">
                    {entry.title}
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {entry.summary}
                  </p>
                  <ul className="space-y-1.5 text-xs text-slate-700 pt-2">
                    {entry.keyTakeaways.map((t) => (
                      <li key={t}>— {t}</li>
                    ))}
                  </ul>
                  <div className="flex flex-wrap items-center gap-3 pt-2 text-xs">
                    <span className="text-slate-500">Related dossiers:</span>
                    {entry.relatedCompounds.slice(0, 6).map((slug) => (
                      <Link
                        key={slug}
                        href={`/compounds/${slug}`}
                        className="font-mono-data text-[#06080d] border-b border-[#cbd5e1] hover:border-[#0ea5b7] hover:text-[#0ea5b7] transition-colors"
                      >
                        {slug}
                      </Link>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-2 lg:text-right">
                  <a
                    href={entry.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#06080d] hover:text-[#0ea5b7] transition-colors whitespace-nowrap"
                  >
                    <span>Source Record</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
