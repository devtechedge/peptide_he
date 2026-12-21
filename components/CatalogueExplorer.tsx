'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Check, LayoutGrid, List, Search } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { COMPOUND_CATEGORIES } from '@/lib/domain/compounds-data';
import { JURISDICTIONS } from '@/lib/domain/compliance';
import { EligibilityText, RegulatoryClassLabel } from './ComplianceChip';
import { EditorialReveal, HairlineRule } from './MotionPrimitives';
import type {
  Compound,
  JurisdictionCode,
  JurisdictionEligibility,
} from '@/lib/domain/types';

type SortKey = 'code' | 'name' | 'mw' | 'residues';

export function CatalogueExplorer({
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
  const [viewMode, setViewMode] = useState<'index' | 'grid'>('index');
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
      if (regulatoryFilter !== 'all' && c.regulatoryClass !== regulatoryFilter) {
        return false;
      }
      if (evidenceFilter !== 'all' && c.evidenceTier !== evidenceFilter) return false;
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
    <div className="bg-paper min-h-screen text-primary">
      {/* Light Broadsheet Scientific Index Opening */}
      <section
        data-header-surface="light"
        className="bg-paper border-b border-hairline pt-12 pb-12 lg:pt-16 lg:pb-16"
      >
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
            <EditorialReveal className="lg:col-span-8 space-y-4">
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-petrol">
                Molecular Atlas · Master Index · Edition 03
              </p>
              <h1 className="font-serif text-[clamp(2.4rem,4.6vw,4.1rem)] leading-[1.06] tracking-[-0.025em] text-ink [text-wrap:balance]">
                Catalogue &amp; <em className="italic text-petrol">jurisdiction</em>{' '}
                register.
              </h1>
              <p className="max-w-2xl text-[15px] sm:text-[16px] leading-[1.68] text-secondary">
                Indexed by primary sequence, CAS registry identifier, salt-form mass,
                evidence tier, and live compliance state across the United States, India,
                the United Kingdom, and the European Union.
              </p>
              {globalEmergencyHold && (
                <p className="pt-1 text-[13px] font-medium text-blocked">
                  ■ Global emergency compliance hold is currently engaged. All procurement actions are suspended.
                </p>
              )}
            </EditorialReveal>

            <EditorialReveal
              delay={0.08}
              className="lg:col-span-4 lg:text-right space-y-1.5 font-mono text-[12px] text-secondary tabular-nums"
            >
              <p className="text-[28px] font-serif text-ink leading-none">
                {compounds.length}
              </p>
              <p className="text-[11px] uppercase tracking-[0.14em] text-muted">
                Indexed Molecular Monographs
              </p>
              <p className="text-[11px] text-muted pt-1">
                Default-deny compliance · No consumer checkout
              </p>
            </EditorialReveal>
          </div>
          <HairlineRule className="mt-10" />
        </div>
      </section>

      {/* Filters Toolbar */}
      <section
        data-header-surface="mineral"
        className="border-b border-hairline-strong bg-mineral py-6"
      >
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-3.5 items-center">
            <div className="lg:col-span-4 relative">
              <label htmlFor="catalogue-search" className="sr-only">
                Search peptides by name, sequence, CAS, or code
              </label>
              <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
              <input
                id="catalogue-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search name, CAS, sequence, or code..."
                className="w-full h-11 pl-10 pr-4 bg-surface border border-hairline-strong rounded-[2px] text-[13px] text-ink placeholder:text-muted focus:outline-none focus:border-petrol"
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
                className="w-full h-11 px-3 bg-surface border border-hairline-strong rounded-[2px] text-[13px] text-ink focus:outline-none focus:border-petrol"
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
                className="w-full h-11 px-3 bg-surface border border-hairline-strong rounded-[2px] text-[13px] text-ink focus:outline-none focus:border-petrol"
              >
                <option value="all">All evidence tiers</option>
                {evidenceTiers.map((tier) => (
                  <option key={tier} value={tier}>
                    {tier}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-3 flex items-center gap-1 bg-surface border border-hairline-strong rounded-[2px] p-1">
              {JURISDICTIONS.map((j) => (
                <button
                  key={j.code}
                  type="button"
                  onClick={() => setJurisdiction(j.code)}
                  className={`flex-1 py-2 text-[12px] font-medium rounded-[2px] transition-colors whitespace-nowrap cursor-pointer ${
                    jurisdiction === j.code
                      ? 'bg-ink text-on-ink'
                      : 'text-secondary hover:text-ink'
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
                  className={`px-3 py-1.5 text-[12px] font-medium border rounded-[2px] transition-colors whitespace-nowrap cursor-pointer ${
                    category === cat
                      ? 'bg-petrol text-on-ink border-petrol'
                      : 'bg-surface text-secondary border-hairline-strong hover:border-ink hover:text-ink'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3 text-[12px] text-secondary">
              <div className="flex items-center gap-2">
                <label htmlFor="catalogue-sort">Sort:</label>
                <select
                  id="catalogue-sort"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortKey)}
                  className="h-9 px-2.5 bg-surface border border-hairline-strong rounded-[2px] text-[12px] text-ink focus:outline-none focus:border-petrol"
                >
                  <option value="code">Code (KM-001)</option>
                  <option value="name">Name (A–Z)</option>
                  <option value="mw">Molecular Weight</option>
                  <option value="residues">Residue Count</option>
                </select>
              </div>
              <div className="inline-flex border border-hairline-strong bg-surface rounded-[2px] p-0.5">
                <button
                  type="button"
                  onClick={() => setViewMode('index')}
                  aria-label="Broadsheet index list view"
                  aria-pressed={viewMode === 'index'}
                  className={`p-1.5 rounded-[1px] transition-colors cursor-pointer ${
                    viewMode === 'index'
                      ? 'bg-ink text-on-ink'
                      : 'text-secondary hover:text-ink'
                  }`}
                >
                  <List className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  aria-label="Plate grid view"
                  aria-pressed={viewMode === 'grid'}
                  className={`p-1.5 rounded-[1px] transition-colors cursor-pointer ${
                    viewMode === 'grid'
                      ? 'bg-ink text-on-ink'
                      : 'text-secondary hover:text-ink'
                  }`}
                >
                  <LayoutGrid className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Results Area */}
      <section
        data-header-surface="light"
        className="py-12 pb-28"
      >
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-5 mb-2 border-b border-hairline-strong text-[12px] text-secondary">
            <span className="font-mono tabular-nums">
              Showing {filtered.length} of {compounds.length} monographs · Jurisdiction: {jurisdiction}
            </span>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-muted">
              <span>○ Discovery</span>
              <span>◐ Legal Review</span>
              <span>◑ Doc Review</span>
              <span className="text-verified">● Active</span>
              <span className="text-blocked">■ Suspended</span>
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="py-20 text-center space-y-4">
              <h2 className="font-serif text-3xl text-ink">
                No matching molecular dossiers
              </h2>
              <p className="text-[14px] text-secondary">
                Clear your search term or choose another regulatory classification.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setCategory('All');
                  setRegulatoryFilter('all');
                  setEvidenceFilter('all');
                }}
                className="px-5 py-2.5 bg-ink text-on-ink text-[12px] font-medium rounded-[2px] hover:bg-petrol transition-colors cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : viewMode === 'index' ? (
            <div className="divide-y divide-hairline border-b border-hairline">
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
                    className="py-7 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center hover:bg-mineral/45 transition-colors px-3 -mx-3"
                  >
                    <div className="lg:col-span-4 space-y-1.5">
                      <div className="flex items-center gap-2 font-mono text-[11px] text-muted tabular-nums">
                        <span
                          className="h-2 w-2 rounded-full shrink-0"
                          style={{ backgroundColor: c.accentHex }}
                          aria-hidden="true"
                        />
                        <span>{c.code}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-sans">{c.category}</span>
                      </div>
                      <Link
                        href={`/compounds/${c.slug}`}
                        className="block font-serif text-[28px] leading-tight text-ink hover:text-petrol transition-colors"
                      >
                        {c.name}
                      </Link>
                      <p className="text-[12px] text-secondary">{c.fullName}</p>
                    </div>

                    <div className="lg:col-span-3 space-y-1 text-[12px]">
                      <p className="font-mono text-ink tabular-nums">
                        CAS {c.casFreeBase}
                      </p>
                      <p className="font-mono text-secondary tabular-nums">
                        {c.molecularWeight.toFixed(2)} g/mol · {c.residueCount} aa
                      </p>
                      {c.molecularWeightSaltForm && (
                        <p className="font-mono text-[11px] text-petrol truncate max-w-[280px]">
                          Salt: {c.molecularWeightSaltForm}
                        </p>
                      )}
                      {!c.molecularWeightSaltForm && (
                        <p className="text-muted truncate max-w-[260px] font-mono text-[11px]">
                          {c.sequenceOneLetter}
                        </p>
                      )}
                    </div>

                    <div className="lg:col-span-3 space-y-1.5">
                      <p className="text-[12px] font-medium text-ink">
                        {RegulatoryClassLabel(c.regulatoryClass)}
                      </p>
                      <p className="text-[12px] text-secondary">
                        {c.evidenceTier} · Institutional RFQ only
                      </p>
                      {elig && <EligibilityText state={elig.state} />}
                    </div>

                    <div className="lg:col-span-2 flex flex-wrap lg:flex-col lg:items-end gap-3">
                      <Link
                        href={`/compounds/${c.slug}`}
                        className="group inline-flex items-center gap-1.5 text-[12px] font-medium text-ink hover:text-petrol transition-colors whitespace-nowrap"
                      >
                        <span>Open Monograph</span>
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                      </Link>
                      <button
                        type="button"
                        disabled={disableCompare}
                        onClick={() => toggleCompare(c.slug)}
                        className={`inline-flex items-center gap-1 text-[11px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                          selectedForCompare
                            ? 'text-petrol'
                            : disableCompare
                            ? 'text-muted/50 cursor-not-allowed'
                            : 'text-secondary hover:text-ink'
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
          ) : (
            <div className="pt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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
                    className="group flex flex-col justify-between bg-surface border border-hairline rounded-[2px] p-7 hover:border-petrol transition-colors"
                  >
                    <div className="space-y-4">
                      <div className="flex items-center justify-between gap-3 font-mono text-[11px] text-muted tabular-nums">
                        <span className="inline-flex items-center gap-2">
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: c.accentHex }}
                            aria-hidden="true"
                          />
                          {c.code}
                        </span>
                        <span>
                          {c.residueCount} aa · {c.molecularWeight.toFixed(1)} Da
                        </span>
                      </div>

                      <div className="space-y-1">
                        <Link
                          href={`/compounds/${c.slug}`}
                          className="block font-serif text-[28px] leading-tight text-ink group-hover:text-petrol transition-colors"
                        >
                          {c.name}
                        </Link>
                        <p className="text-[12px] text-secondary leading-relaxed">
                          {c.fullName}
                        </p>
                      </div>

                      <div className="pt-3 space-y-1.5 text-[12px] border-t border-hairline">
                        <div className="flex justify-between gap-2 font-mono text-ink tabular-nums">
                          <span className="font-sans text-muted">CAS</span>
                          <span>{c.casFreeBase}</span>
                        </div>
                        {c.molecularWeightSaltForm && (
                          <div className="flex justify-between gap-2 text-petrol text-[11px]">
                            <span className="text-muted">Salt Form</span>
                            <span className="font-mono text-right truncate max-w-[180px]">
                              {c.molecularWeightSaltForm}
                            </span>
                          </div>
                        )}
                        <div className="flex justify-between gap-2 text-ink">
                          <span className="text-muted">Evidence</span>
                          <span className="font-medium text-right">{c.evidenceTier}</span>
                        </div>
                        <div className="flex justify-between gap-2 text-secondary">
                          <span className="text-muted">Class</span>
                          <span className="text-right">
                            {RegulatoryClassLabel(c.regulatoryClass)}
                          </span>
                        </div>
                      </div>

                      {elig && (
                        <div className="pt-1">
                          <EligibilityText state={elig.state} />
                        </div>
                      )}
                    </div>

                    <div className="mt-7 pt-4 border-t border-hairline flex items-center justify-between gap-3">
                      <Link
                        href={`/compounds/${c.slug}`}
                        className="inline-flex items-center gap-1.5 text-[12px] font-medium text-ink hover:text-petrol transition-colors whitespace-nowrap"
                      >
                        <span>Open Monograph</span>
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                      </Link>
                      <button
                        type="button"
                        disabled={disableCompare}
                        onClick={() => toggleCompare(c.slug)}
                        className={`inline-flex items-center gap-1 text-[11px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                          selectedForCompare
                            ? 'text-petrol'
                            : disableCompare
                            ? 'text-muted/50 cursor-not-allowed'
                            : 'text-secondary hover:text-ink'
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
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="fixed bottom-4 inset-x-4 sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 z-30 bg-ink text-on-ink border border-ink-line rounded-[2px] px-5 py-3.5 flex items-center justify-between gap-6 shadow-lg"
          >
            <span className="text-[12px] font-mono truncate max-w-[220px] sm:max-w-none tabular-nums">
              {compareSlugs.length}/4 selected: {compareSlugs.join(', ')}
            </span>
            <div className="flex items-center gap-4 shrink-0">
              <button
                type="button"
                onClick={() => setCompareSlugs([])}
                className="text-[12px] text-on-ink-muted hover:text-on-ink transition-colors cursor-pointer"
              >
                Clear
              </button>
              <Link
                href={`/compare?compounds=${compareSlugs.join(',')}`}
                className="px-4 py-1.5 bg-paper text-ink text-[12px] font-medium rounded-[2px] hover:bg-mineral transition-colors whitespace-nowrap"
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
