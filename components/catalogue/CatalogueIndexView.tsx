'use client';

import Link from 'next/link';
import { ArrowRight, Check } from 'lucide-react';
import { motion } from 'motion/react';
import { EligibilityText, RegulatoryClassLabel } from '@/components/ComplianceChip';
import { formatMass, formatMolecularFormula } from '@/lib/domain/chemistry';
import type {
  Compound,
  JurisdictionCode,
  JurisdictionEligibility,
} from '@/lib/domain/types';

export function CatalogueIndexView({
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
    <div className="divide-y divide-hairline border-b border-hairline">
      {compounds.map((c) => {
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
              <p className="font-mono text-ink tabular-nums">CAS {c.casFreeBase}</p>
              <p className="font-mono text-secondary tabular-nums">
                {formatMass(c.molecularWeight)} · {c.residueCount} aa
              </p>
              {c.molecularWeightSaltForm ? (
                <p className="font-mono text-[11px] text-petrol truncate max-w-[280px]">
                  Salt: {c.molecularWeightSaltForm}
                </p>
              ) : (
                <p className="text-muted truncate max-w-[260px] font-mono text-[11px]">
                  {formatMolecularFormula(c.molecularFormula)}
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
          </motion.div>
        );
      })}
    </div>
  );
}
