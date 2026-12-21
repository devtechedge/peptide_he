'use client';

import { useMemo, useState } from 'react';
import {
  filterAndSortCompounds,
  type CatalogueSortKey,
} from '@/lib/domain/chemistry';
import { EditorialReveal, HairlineRule } from './MotionPrimitives';
import { CatalogueToolbar } from './catalogue/CatalogueToolbar';
import { CatalogueIndexView } from './catalogue/CatalogueIndexView';
import { CatalogueGridView } from './catalogue/CatalogueGridView';
import { CompareTray } from './catalogue/CompareTray';
import type {
  Compound,
  JurisdictionCode,
  JurisdictionEligibility,
} from '@/lib/domain/types';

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
  const [sortBy, setSortBy] = useState<CatalogueSortKey>('code');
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

  const filtered = useMemo(
    () =>
      filterAndSortCompounds(compounds, {
        query,
        category,
        regulatoryClass: regulatoryFilter,
        evidenceTier: evidenceFilter,
        sortBy,
      }),
    [compounds, query, category, regulatoryFilter, evidenceFilter, sortBy]
  );

  const toggleCompare = (slug: string) => {
    setCompareSlugs((prev) => {
      if (prev.includes(slug)) return prev.filter((s) => s !== slug);
      if (prev.length >= 4) return prev;
      return [...prev, slug];
    });
  };

  return (
    <div className="bg-paper min-h-screen text-primary">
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
              <p className="text-[32px] font-serif text-ink leading-none">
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

      <CatalogueToolbar
        query={query}
        onQueryChange={setQuery}
        category={category}
        onCategoryChange={setCategory}
        regulatoryFilter={regulatoryFilter}
        onRegulatoryFilterChange={setRegulatoryFilter}
        evidenceFilter={evidenceFilter}
        onEvidenceFilterChange={setEvidenceFilter}
        evidenceTiers={evidenceTiers}
        sortBy={sortBy}
        onSortChange={setSortBy}
        jurisdiction={jurisdiction}
        onJurisdictionChange={setJurisdiction}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
      />

      <section data-header-surface="light" className="py-12 pb-28">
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
            <CatalogueIndexView
              compounds={filtered}
              eligibilityLookup={eligibilityLookup}
              jurisdiction={jurisdiction}
              compareSlugs={compareSlugs}
              onToggleCompare={toggleCompare}
            />
          ) : (
            <CatalogueGridView
              compounds={filtered}
              eligibilityLookup={eligibilityLookup}
              jurisdiction={jurisdiction}
              compareSlugs={compareSlugs}
              onToggleCompare={toggleCompare}
            />
          )}
        </div>
      </section>

      <CompareTray
        compareSlugs={compareSlugs}
        onClear={() => setCompareSlugs([])}
      />
    </div>
  );
}
