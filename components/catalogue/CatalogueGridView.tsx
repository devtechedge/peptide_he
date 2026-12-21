'use client';

import Link from 'next/link';
import { ArrowRight, Check } from 'lucide-react';
import { motion } from 'motion/react';
import { EligibilityText, RegulatoryClassLabel } from '@/components/ComplianceChip';
import { formatMolecularFormula } from '@/lib/domain/chemistry';
import type {
  Compound,
  JurisdictionCode,
  JurisdictionEligibility,
} from '@/lib/domain/types';

export function CatalogueGridView({
  compounds,
  eligibilityLookup,
  jurisdiction,
  compareSlugs,
  onToggleCompare,
}: {
  compounds: Compound[];
  eligibilityLookup: Map<string, JurisdictionEligibility>;
  jurisdiction: JurisdictionCode;
  compareSlugs: string[];
  onToggleCompare: (slug: string) => void;
}) {
  return (
    <div className="pt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {compounds.map((c) => {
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
                <div className="flex justify-between gap-2 font-mono text-secondary">
                  <span className="font-sans text-muted">Formula</span>
                  <span className="text-right">
                    {formatMolecularFormula(c.molecularFormula)}
                  </span>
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
                onClick={() => onToggleCompare(c.slug)}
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
  );
}
