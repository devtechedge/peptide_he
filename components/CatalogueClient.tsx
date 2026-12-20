'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Atom,
  Check,
  Dna,
  FlaskConical,
  GitBranch,
  LayoutGrid,
  List,
  Orbit,
  Search,
  Sparkles,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { COMPOUND_CATEGORIES } from '@/lib/domain/compounds-data';
import { JURISDICTIONS } from '@/lib/domain/compliance';
import { EligibilityText, RegulatoryClassLabel } from './ComplianceChip';
import { PageHero } from './PageHero';
import type {
  Compound,
  JurisdictionCode,
  JurisdictionEligibility,
} from '@/lib/domain/types';

type SortKey = 'code' | 'name' | 'mw' | 'residues';

function MotifGlyph({ motif }: { motif: Compound['visualMotif'] }) {
  const cls = 'h-4 w-4 stroke-[1.5] text-[#0e6f75] shrink-0';
  switch (motif) {
    case 'cyclic_ring':
      return <Orbit aria-hidden="true" className={cls} />;
    case 'copper_chelate':
      return <Atom aria-hidden="true" className={cls} />;
    case 'beta_loop':
      return <GitBranch aria-hidden="true" className={cls} />;
    case 'lipidated_helix':
      return <Sparkles aria-hidden="true" className={cls} />;
    case 'helix':
      return <Dna aria-hidden="true" className={cls} />;
    default:
      return <FlaskConical aria-hidden="true" className={cls} />;
  }
}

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
  const [viewMode, setViewMode] = useState<'grid' | 'index'>('grid');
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
    <div className="bg-[#faf9f6] min-h-screen text-[#161d27]">
      <PageHero
        eyebrow="Molecular Research Index"
        title="Monographs & jurisdiction status."
        description="Explore verified molecular identities, sequence classifications, evidence tiers, and default-deny eligibility across US, India, UK, and EU. Unapproved substances are never offered for consumer sale."
      >
        {globalEmergencyHold && (
          <p className="pt-2 text-sm text-rose-300 font-medium">
            ■ Global emergency compliance hold is currently engaged. All procurement actions are suspended.
          </p>
        )}
      </PageHero>

      {/* Filters Toolbar */}
      <section className="border-b border-[#ded9cf] bg-[#f2f0eb] py-6">
        <div className="mx-auto max-w-[1360px] px-6 md:px-10 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-4 items-center">
            <div className="lg:col-span-4 relative">
              <label htmlFor="catalogue-search" className="sr-only">
                Search peptides by name, sequence, CAS, or code
              </label>
              <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#5d6774]" />
              <input
                id="catalogue-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search name, CAS, sequence, or code..."
                className="w-full h-11 pl-10 pr-4 bg-[#faf9f6] border border-[#c8c1b4] text-sm text-[#08101c] placeholder:text-[#66707d] focus:outline-none focus:border-[#0e6f75]"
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
                className="w-full h-11 px-3 bg-[#faf9f6] border border-[#c8c1b4] text-sm text-[#08101c] focus:outline-none focus:border-[#0e6f75]"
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
                className="w-full h-11 px-3 bg-[#faf9f6] border border-[#c8c1b4] text-sm text-[#08101c] focus:outline-none focus:border-[#0e6f75]"
              >
                <option value="all">All evidence tiers</option>
                {evidenceTiers.map((tier) => (
                  <option key={tier} value={tier}>
                    {tier}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-3 flex items-center justify-end gap-1 bg-[#faf9f6] border border-[#c8c1b4] p-1">
              {JURISDICTIONS.map((j) => (
                <button
                  key={j.code}
                  type="button"
                  onClick={() => setJurisdiction(j.code)}
                  className={`flex-1 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                    jurisdiction === j.code
                      ? 'bg-[#08101c] text-[#faf9f6]'
                      : 'text-[#47505c] hover:text-[#08101c]'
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
                      ? 'bg-[#08101c] text-[#faf9f6] border-[#08101c]'
                      : 'bg-[#faf9f6] text-[#252c36] border-[#c8c1b4] hover:border-[#08101c]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3 text-xs text-[#47505c]">
              <div className="flex items-center gap-2">
                <label htmlFor="catalogue-sort">Sort:</label>
                <select
                  id="catalogue-sort"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortKey)}
                  className="h-9 px-2.5 bg-[#faf9f6] border border-[#c8c1b4] text-xs text-[#08101c] focus:outline-none focus:border-[#0e6f75]"
                >
                  <option value="code">Code (KM-001)</option>
                  <option value="name">Name (A–Z)</option>
                  <option value="mw">Molecular Weight</option>
                  <option value="residues">Residue Count</option>
                </select>
              </div>
              <div className="inline-flex border border-[#c8c1b4] bg-[#faf9f6] p-0.5">
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  aria-label="Card grid view"
                  aria-pressed={viewMode === 'grid'}
                  className={`p-1.5 transition-colors ${
                    viewMode === 'grid' ? 'bg-[#08101c] text-[#faf9f6]' : 'text-[#47505c] hover:text-[#08101c]'
                  }`}
                >
                  <LayoutGrid className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('index')}
                  aria-label="Editorial index list view"
                  aria-pressed={viewMode === 'index'}
                  className={`p-1.5 transition-colors ${
                    viewMode === 'index' ? 'bg-[#08101c] text-[#faf9f6]' : 'text-[#47505c] hover:text-[#08101c]'
                  }`}
                >
                  <List className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Results Area */}
      <section className="py-12 pb-28">
        <div className="mx-auto max-w-[1360px] px-6 md:px-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-6 mb-8 border-b border-[#ded9cf] text-xs text-[#47505c]">
            <span className="font-mono-data">
              Showing {filtered.length} of {compounds.length} dossiers · Jurisdiction: {jurisdiction}
            </span>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-[#47505c]">
              <span>○ Discovery</span>
              <span>◐ Legal Review</span>
              <span>◑ Doc Review</span>
              <span className="text-[#155e42]">● Active</span>
              <span className="text-[#8c2633]">■ Suspended</span>
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="py-20 text-center space-y-4">
              <h2 className="font-display text-3xl text-[#08101c]">
                No matching molecular dossiers
              </h2>
              <p className="text-sm text-[#47505c]">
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
                className="px-5 py-2.5 bg-[#08101c] text-[#faf9f6] text-xs font-medium hover:bg-[#19283e] transition-colors"
              >
                Reset Filters
              </button>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((c) => {
                const elig = eligibilityLookup.get(`${c.slug}:${jurisdiction}`);
                const selectedForCompare = compareSlugs.includes(c.slug);
                const disableCompare = !selectedForCompare && compareSlugs.length >= 4;
                return (
                  <motion.article
                    layout
                    key={c.slug}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.2 }}
                    className="group flex flex-col justify-between bg-[#faf9f6] border border-[#ded9cf] p-7 hover:border-[#0e6f75] hover:-translate-y-0.5 transition-all duration-200"
                  >
                    <div className="space-y-4">
                      <div className="flex items-center justify-between gap-3">
                        <div className="inline-flex items-center gap-2 text-xs text-[#47505c] font-mono-data">
                          <MotifGlyph motif={c.visualMotif} />
                          <span>{c.code}</span>
                        </div>
                        <span className="text-[11px] font-mono-data text-[#5d6774]">
                          {c.residueCount} aa · {c.molecularWeight.toFixed(1)} Da
                        </span>
                      </div>

                      <div className="space-y-1">
                        <Link
                          href={`/compounds/${c.slug}`}
                          className="block font-display text-3xl font-medium text-[#08101c] group-hover:text-[#0e6f75] transition-colors leading-tight"
                        >
                          {c.name}
                        </Link>
                        <p className="text-xs text-[#47505c] leading-relaxed">
                          {c.fullName}
                        </p>
                      </div>

                      <div className="pt-2 space-y-1.5 text-xs border-t border-[#e5e0d7]">
                        <div className="flex justify-between gap-2 font-mono-data text-[#252c36]">
                          <span className="font-sans text-[#5d6774]">CAS</span>
                          <span>{c.casFreeBase}</span>
                        </div>
                        <div className="flex justify-between gap-2 text-[#252c36]">
                          <span className="text-[#5d6774]">Evidence</span>
                          <span className="font-medium text-right">{c.evidenceTier}</span>
                        </div>
                        <div className="flex justify-between gap-2 text-[#252c36]">
                          <span className="text-[#5d6774]">Class</span>
                          <span className="text-right">{RegulatoryClassLabel(c.regulatoryClass)}</span>
                        </div>
                      </div>

                      {elig && (
                        <div className="pt-1">
                          <EligibilityText state={elig.state} />
                        </div>
                      )}
                    </div>

                    <div className="mt-7 pt-4 border-t border-[#e5e0d7] flex items-center justify-between gap-3">
                      <Link
                        href={`/compounds/${c.slug}`}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#08101c] hover:text-[#0e6f75] transition-colors whitespace-nowrap"
                      >
                        <span>Open Monograph</span>
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                      </Link>
                      <button
                        type="button"
                        disabled={disableCompare}
                        onClick={() => toggleCompare(c.slug)}
                        className={`inline-flex items-center gap-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                          selectedForCompare
                            ? 'text-[#0e6f75]'
                            : disableCompare
                            ? 'text-[#b5afa5] cursor-not-allowed'
                            : 'text-[#47505c] hover:text-[#08101c]'
                        }`}
                      >
                        {selectedForCompare && <Check className="h-3 w-3" />}
                        <span>{selectedForCompare ? 'Selected' : 'Compare'}</span>
                      </button>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          ) : (
            <div className="divide-y divide-[#ded9cf] border-b border-[#ded9cf]">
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
                    className="py-7 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center hover:bg-[#f2f0eb]/60 transition-colors px-3 -mx-3"
                  >
                    <div className="lg:col-span-4 space-y-1.5">
                      <div className="flex items-center gap-2 text-xs text-[#5d6774]">
                        <MotifGlyph motif={c.visualMotif} />
                        <span className="font-mono-data">{c.code}</span>
                        <span aria-hidden="true">·</span>
                        <span>{c.category}</span>
                      </div>
                      <Link
                        href={`/compounds/${c.slug}`}
                        className="block font-display text-3xl font-medium text-[#08101c] hover:text-[#0e6f75] transition-colors"
                      >
                        {c.name}
                      </Link>
                      <p className="text-xs text-[#47505c]">{c.fullName}</p>
                    </div>

                    <div className="lg:col-span-3 space-y-1 text-xs">
                      <p className="font-mono-data text-[#08101c]">
                        CAS {c.casFreeBase}
                      </p>
                      <p className="font-mono-data text-[#47505c]">
                        MW {c.molecularWeight.toFixed(2)} Da · {c.residueCount} aa
                      </p>
                      <p className="text-[#5d6774] truncate max-w-[260px] font-mono-data">
                        {c.sequenceOneLetter}
                      </p>
                    </div>

                    <div className="lg:col-span-3 space-y-1.5">
                      <p className="text-xs font-medium text-[#08101c]">
                        {RegulatoryClassLabel(c.regulatoryClass)}
                      </p>
                      <p className="text-xs text-[#47505c]">
                        {c.evidenceTier} · Institutional RFQ only
                      </p>
                      {elig && <EligibilityText state={elig.state} />}
                    </div>

                    <div className="lg:col-span-2 flex flex-wrap lg:flex-col lg:items-end gap-3">
                      <Link
                        href={`/compounds/${c.slug}`}
                        className="group inline-flex items-center gap-1.5 text-xs font-medium text-[#08101c] hover:text-[#0e6f75] transition-colors whitespace-nowrap"
                      >
                        <span>Open Monograph</span>
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                      </Link>
                      <button
                        type="button"
                        disabled={disableCompare}
                        onClick={() => toggleCompare(c.slug)}
                        className={`inline-flex items-center gap-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                          selectedForCompare
                            ? 'text-[#0e6f75]'
                            : disableCompare
                            ? 'text-[#b5afa5] cursor-not-allowed'
                            : 'text-[#47505c] hover:text-[#08101c]'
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
            className="fixed bottom-4 inset-x-4 sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 z-30 bg-[#08101c] text-[#faf9f6] border border-[#1e3047] px-5 py-3.5 flex items-center justify-between gap-6"
          >
            <span className="text-xs font-mono-data truncate max-w-[220px] sm:max-w-none">
              {compareSlugs.length}/4 selected: {compareSlugs.join(', ')}
            </span>
            <div className="flex items-center gap-4 shrink-0">
              <button
                type="button"
                onClick={() => setCompareSlugs([])}
                className="text-xs text-[#9fb0c5] hover:text-white transition-colors"
              >
                Clear
              </button>
              <Link
                href={`/compare?compounds=${compareSlugs.join(',')}`}
                className="px-4 py-1.5 bg-[#faf9f6] text-[#08101c] text-xs font-medium hover:bg-[#e8e3d9] transition-colors whitespace-nowrap"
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
