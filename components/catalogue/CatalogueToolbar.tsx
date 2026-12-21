'use client';

import { LayoutGrid, List, Search } from 'lucide-react';
import { COMPOUND_CATEGORIES } from '@/lib/domain/compounds-data';
import { JURISDICTIONS } from '@/lib/domain/compliance';
import type { CatalogueSortKey } from '@/lib/domain/chemistry';
import type { JurisdictionCode } from '@/lib/domain/types';

export interface CatalogueToolbarProps {
  query: string;
  onQueryChange: (v: string) => void;
  category: string;
  onCategoryChange: (v: string) => void;
  regulatoryFilter: string;
  onRegulatoryFilterChange: (v: string) => void;
  evidenceFilter: string;
  onEvidenceFilterChange: (v: string) => void;
  evidenceTiers: string[];
  sortBy: CatalogueSortKey;
  onSortChange: (v: CatalogueSortKey) => void;
  jurisdiction: JurisdictionCode;
  onJurisdictionChange: (v: JurisdictionCode) => void;
  viewMode: 'index' | 'grid';
  onViewModeChange: (v: 'index' | 'grid') => void;
}

export function CatalogueToolbar({
  query,
  onQueryChange,
  category,
  onCategoryChange,
  regulatoryFilter,
  onRegulatoryFilterChange,
  evidenceFilter,
  onEvidenceFilterChange,
  evidenceTiers,
  sortBy,
  onSortChange,
  jurisdiction,
  onJurisdictionChange,
  viewMode,
  onViewModeChange,
}: CatalogueToolbarProps) {
  return (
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
              onChange={(e) => onQueryChange(e.target.value)}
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
              onChange={(e) => onRegulatoryFilterChange(e.target.value)}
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
              onChange={(e) => onEvidenceFilterChange(e.target.value)}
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
                onClick={() => onJurisdictionChange(j.code)}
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

        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            {COMPOUND_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => onCategoryChange(cat)}
                className={`px-2.5 py-1.5 text-[11.5px] font-medium border rounded-[2px] transition-colors whitespace-nowrap cursor-pointer ${
                  category === cat
                    ? 'bg-petrol text-on-ink border-petrol'
                    : 'bg-surface text-secondary border-hairline-strong hover:border-ink hover:text-ink'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3 text-[12px] text-secondary shrink-0">
            <div className="flex items-center gap-2">
              <label htmlFor="catalogue-sort">Sort:</label>
              <select
                id="catalogue-sort"
                value={sortBy}
                onChange={(e) => onSortChange(e.target.value as CatalogueSortKey)}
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
                onClick={() => onViewModeChange('index')}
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
                onClick={() => onViewModeChange('grid')}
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
  );
}
