'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Check, Search } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { COMPOUND_CATEGORIES } from '@/lib/domain/compounds-data';
import { JURISDICTIONS } from '@/lib/domain/compliance';
import { EligibilityText, RegulatoryClassLabel } from './ComplianceChip';
import type {
  Compound,
  JurisdictionCode,
  JurisdictionEligibility,
} from '@/lib/domain/types';

type SortKey = 'code' | 'name' | 'mw' | 'residues';

export function CatalogueClient({
  compounds,
  eligibilityMatrix,
  globalEmergencyHold,
}: {
  compounds: Compound[];
  eligibilityMatrix: JurisdictionEligibility[];
  globalEmergencyHold: boolean;
}) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>('All');
  const [regulatoryFilter, setRegulatoryFilter] = useState<string>('all');
  const [evidenceFilter, setEvidenceFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<SortKey>('code');
  const [jurisdiction, setJurisdiction] = useState<JurisdictionCode>('EU');
  const [compareSlugs, setCompareSlugs] = useState<string[]>([]);

  const eligibilityLookup = useMemo(() => {
    const map = new Map<string, JurisdictionEligibility>();
    for (const row of eligibilityMatrix) {
      map.set(`${row.compoundSlug}:${row.jurisdiction}`, row);
    }
    return map;
  }, [eligibilityMatrix]);

  const evidenceTiers = useMemo(() => {
    const set = new Set<string>();
    compounds.forEach((c) => set.add(c.evidenceTier));
    return Array.from(set);
  }, [compounds]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = compounds.filter((c) => {
      if (category !== 'All' && c.category !== category) return false;
      if (regulatoryFilter !== 'all' && c.regulatoryClass !== regulatoryFilter)
        return false;
      if (evidenceFilter !== 'all' && c.evidenceTier !== evidenceFilter)
        return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.fullName.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.casFreeBase.toLowerCase().includes(q) ||
        c.sequenceOneLetter.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'mw':
          return a.molecularWeight - b.molecularWeight;
        case 'residues':
          return a.residueCount - b.residueCount;
        default:
          return a.code.localeCompare(b.code);
      }
    });
  }, [compounds, query, category, regulatoryFilter, evidenceFilter, sortBy]);

  const toggleCompare = (slug: string) => {
    setCompareSlugs((prev) => {
      if (prev.includes(slug)) return prev.filter((s) => s !== slug);
      if (prev.length >= 4) return prev;
      return [...prev, slug];
    });
  };

  return (
    <div className="bg-white min-h-screen">
      {/* Header Band */}
      <section className="bg-[#06080d] text-white border-b border-[#1b2434] py-16">
        <div className="mx-auto max-w-[1360px] px-6 md:px-10 space-y-4">
          <p className="text-xs font-medium tracking-wide text-[#22d3ee]">
            Molecular Catalogue
          </p>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-medium tracking-tight">
            Research dossiers &amp; regulatory status.
          </h1>
          <p className="text-base text-slate-300 max-w-2xl leading-relaxed">
            Browse verified molecular identities, sequence classifications, and current jurisdiction eligibility across US, India, UK, and EU. All compound × jurisdiction entries default to unavailable pending authorised review. No direct consumer checkout is offered.
          </p>
          {globalEmergencyHold && (
            <p className="pt-2 text-sm text-rose-300 font-medium">
              ■ Global emergency compliance hold is currently engaged. All procurement actions are suspended.
            </p>
          )}
        </div>
      </section>

      {/* Filters Toolbar */}
      <section className="border-b border-[#e1e6ed] bg-[#f5f7f9] py-6">
        <div className="mx-auto max-w-[1360px] px-6 md:px-10 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-4 items-center">
            <div className="lg:col-span-4 relative">
              <label htmlFor="catalogue-search" className="sr-only">
                Search peptides by name, sequence, CAS, or code
              </label>
              <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
              <input
                id="catalogue-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search name, CAS, sequence, or code..."
                className="w-full h-11 pl-10 pr-4 bg-white border border-[#cbd5e1] text-sm text-[#06080d] placeholder:text-slate-500 focus:outline-none focus:border-[#0ea5b7]"
              />
            </div>

            <div className="lg:col-span-3">
              <label htmlFor="regulatory-select" className="sr-only">
                Filter by regulatory classification
              </label>
              <select
                id="regulatory-select"
                value={regulatoryFilter}
                onChange={(e) => setRegulatoryFilter(e.target.value)}
                className="w-full h-11 px-3 bg-white border border-[#cbd5e1] text-sm text-[#06080d] focus:outline-none focus:border-[#0ea5b7]"
              >
                <option value="all">All regulatory classes</option>
                <option value="unapproved_research">Unapproved research substances</option>
                <option value="investigational_therapy">Investigational therapies</option>
                <option value="approved_prescription">Approved prescription (segregated)</option>
                <option value="cosmetic_topical_ingredient">Cosmetic / topical ingredients</option>
              </select>
            </div>

            <div className="lg:col-span-2">
              <label htmlFor="evidence-select" className="sr-only">
                Filter by evidence tier
              </label>
              <select
                id="evidence-select"
                value={evidenceFilter}
                onChange={(e) => setEvidenceFilter(e.target.value)}
                className="w-full h-11 px-3 bg-white border border-[#cbd5e1] text-sm text-[#06080d] focus:outline-none focus:border-[#0ea5b7]"
              >
                <option value="all">All evidence tiers</option>
                {evidenceTiers.map((tier) => (
                  <option key={tier} value={tier}>
                    {tier}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-3 flex items-center justify-end gap-1 bg-white border border-[#cbd5e1] p-1">
              {JURISDICTIONS.map((j) => (
                <button
                  key={j.code}
                  type="button"
                  onClick={() => setJurisdiction(j.code)}
                  className={`flex-1 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                    jurisdiction === j.code
                      ? 'bg-[#06080d] text-white'
                      : 'text-slate-600 hover:text-[#06080d]'
                  }`}
                >
                  {j.code}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              {COMPOUND_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-3 py-1.5 text-xs font-medium border transition-colors whitespace-nowrap ${
                    category === cat
                      ? 'bg-[#06080d] text-white border-[#06080d]'
                      : 'bg-white text-slate-700 border-[#d5dce6] hover:border-[#06080d]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-600">
              <label htmlFor="catalogue-sort">Sort:</label>
              <select
                id="catalogue-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortKey)}
                className="h-9 px-2.5 bg-white border border-[#cbd5e1] text-xs text-[#06080d] focus:outline-none focus:border-[#0ea5b7]"
              >
                <option value="code">Code (KM-001)</option>
                <option value="name">Name (A–Z)</option>
                <option value="mw">Molecular Weight</option>
                <option value="residues">Residue Count</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* Results List */}
      <section className="py-12 pb-24">
        <div className="mx-auto max-w-[1360px] px-6 md:px-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-6 border-b border-[#e1e6ed] text-xs text-slate-600">
            <span className="font-mono-data">
              Showing {filtered.length} of {compounds.length} dossiers · Jurisdiction: {jurisdiction}
            </span>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-500">
              <span>○ Discovery</span>
              <span>◐ Legal Review</span>
              <span>◑ Doc Review</span>
              <span className="text-emerald-700">● Active</span>
              <span className="text-rose-700">■ Suspended</span>
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="py-20 text-center space-y-4">
              <h2 className="font-display text-3xl text-[#06080d]">
                No matching molecular dossiers
              </h2>
              <p className="text-sm text-slate-600">
                Try clearing your search term or selecting another regulatory classification.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setCategory('All');
                  setRegulatoryFilter('all');
                  setEvidenceFilter('all');
                }}
                className="px-5 py-2.5 bg-[#06080d] text-white text-xs font-medium hover:bg-[#1b2434] transition-colors"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#e1e6ed]">
              {filtered.map((c) => {
                const elig = eligibilityLookup.get(`${c.slug}:${jurisdiction}`);
                const selectedForCompare = compareSlugs.includes(c.slug);
                const disableCompare = !selectedForCompare && compareSlugs.length >= 4;
                return (
                  <motion.div
                    layout
                    key={c.slug}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.18 }}
                    className="py-7 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center hover:bg-[#f8fafc] transition-colors px-2 -mx-2"
                  >
                    <div className="lg:col-span-4 space-y-1.5">
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <span className="font-mono-data">{c.code}</span>
                        <span aria-hidden="true">·</span>
                        <span>{c.category}</span>
                      </div>
                      <Link
                        href={`/compounds/${c.slug}`}
                        className="block font-display text-3xl font-medium text-[#06080d] hover:text-[#0ea5b7] transition-colors"
                      >
                        {c.name}
                      </Link>
                      <p className="text-xs text-slate-600">{c.fullName}</p>
                    </div>

                    <div className="lg:col-span-3 space-y-1 text-xs">
                      <p className="font-mono-data text-slate-800">
                        CAS {c.casFreeBase}
                      </p>
                      <p className="font-mono-data text-slate-600">
                        MW {c.molecularWeight.toFixed(2)} Da · {c.residueCount} aa
                      </p>
                      <p className="text-slate-500 truncate max-w-[260px] font-mono-data">
                        {c.sequenceOneLetter}
                      </p>
                    </div>

                    <div className="lg:col-span-3 space-y-1.5">
                      <p className="text-xs font-medium text-[#06080d]">
                        {RegulatoryClassLabel(c.regulatoryClass)}
                      </p>
                      <p className="text-xs text-slate-600">
                        {c.evidenceTier} · Institutional RFQ only
                      </p>
                      {elig && <EligibilityText state={elig.state} />}
                    </div>

                    <div className="lg:col-span-2 flex flex-wrap lg:flex-col lg:items-end gap-3">
                      <Link
                        href={`/compounds/${c.slug}`}
                        className="group inline-flex items-center gap-1.5 text-xs font-medium text-[#06080d] hover:text-[#0ea5b7] transition-colors whitespace-nowrap"
                      >
                        <span>View Dossier</span>
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                      </Link>
                      <button
                        type="button"
                        disabled={disableCompare}
                        onClick={() => toggleCompare(c.slug)}
                        className={`inline-flex items-center gap-1.5 text-[11px] font-medium transition-colors whitespace-nowrap ${
                          selectedForCompare
                            ? 'text-[#0ea5b7]'
                            : disableCompare
                            ? 'text-slate-300 cursor-not-allowed'
                            : 'text-slate-500 hover:text-[#06080d]'
                        }`}
                      >
                        {selectedForCompare && <Check className="h-3 w-3" />}
                        <span>{selectedForCompare ? 'Selected' : 'Compare'}</span>
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Docked Comparison Tray */}
      <AnimatePresence>
        {compareSlugs.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="fixed bottom-4 inset-x-4 sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 z-30 bg-[#06080d] text-white border border-[#1b2434] px-5 py-3.5 flex items-center justify-between gap-6"
          >
            <span className="text-xs font-mono-data">
              {compareSlugs.length}/4 selected: {compareSlugs.join(', ')}
            </span>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => setCompareSlugs([])}
                className="text-xs text-slate-400 hover:text-white transition-colors"
              >
                Clear
              </button>
              <Link
                href={`/compare?compounds=${compareSlugs.join(',')}`}
                className="px-4 py-1.5 bg-white text-[#06080d] text-xs font-medium hover:bg-slate-200 transition-colors whitespace-nowrap"
              >
                Compare →
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
