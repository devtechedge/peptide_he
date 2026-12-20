'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { X } from 'lucide-react';
import { analyzeComparisonGaps } from '@/lib/domain/compliance';
import { EligibilityText, RegulatoryClassLabel } from './ComplianceChip';
import type { Compound, JurisdictionEligibility } from '@/lib/domain/types';

export function CompareClient({
  compounds,
  eligibilityMatrix,
  initialSlugs,
}: {
  compounds: Compound[];
  eligibilityMatrix: JurisdictionEligibility[];
  initialSlugs: string[];
}) {
  const [selectedSlugs, setSelectedSlugs] = useState<string[]>(() => {
    const valid = initialSlugs.filter((s) => compounds.some((c) => c.slug === s));
    return valid.length > 0
      ? valid.slice(0, 4)
      : ['bpc-157', 'tb-500', 'thymosin-beta-4', 'retatrutide'];
  });

  const selected = useMemo(
    () =>
      selectedSlugs
        .map((s) => compounds.find((c) => c.slug === s))
        .filter((c): c is Compound => Boolean(c)),
    [selectedSlugs, compounds]
  );

  const gapReport = useMemo(() => analyzeComparisonGaps(selected), [selected]);

  const toggleCompound = (slug: string) => {
    setSelectedSlugs((prev) => {
      if (prev.includes(slug)) return prev.filter((s) => s !== slug);
      if (prev.length >= 4) return prev;
      return [...prev, slug];
    });
  };

  return (
    <div className="bg-white min-h-screen">
      <section className="bg-[#06080d] text-white border-b border-[#1b2434] py-16">
        <div className="mx-auto max-w-[1360px] px-6 md:px-10 space-y-4">
          <p className="text-xs font-medium tracking-wide text-[#22d3ee]">
            Side-by-Side Analysis
          </p>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-medium tracking-tight">
            Compare up to four compounds.
          </h1>
          <p className="text-base text-slate-300 max-w-2xl leading-relaxed">
            Evaluate verified molecular identities, evidence tiers, regulatory classifications, and explicitly exposed missing or unverified data fields without transferring evidence across distinct substances.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-[1360px] px-6 md:px-10 py-12 space-y-10">
        {/* Selector Strip */}
        <div className="space-y-3 border-b border-[#e1e6ed] pb-8">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
            <span>Select up to 4 compounds ({selected.length}/4 active)</span>
            <button
              type="button"
              onClick={() => setSelectedSlugs(['bpc-157', 'tb-500', 'thymosin-beta-4'])}
              className="text-[#06080d] font-medium hover:text-[#0ea5b7] transition-colors"
            >
              Load Core Triad (BPC-157 · TB-500 · TB-4)
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {compounds.map((c) => {
              const active = selectedSlugs.includes(c.slug);
              const disabled = !active && selectedSlugs.length >= 4;
              return (
                <button
                  key={c.slug}
                  type="button"
                  disabled={disabled}
                  onClick={() => toggleCompound(c.slug)}
                  className={`px-3 py-1.5 text-xs font-medium border transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#06080d] text-white border-[#06080d]'
                      : disabled
                      ? 'bg-[#f5f7f9] text-slate-400 border-[#e1e6ed] cursor-not-allowed'
                      : 'bg-white text-slate-700 border-[#cbd5e1] hover:border-[#06080d]'
                  }`}
                >
                  {c.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Identity Separation Warning */}
        {gapReport.distinctFamilyNote && (
          <div className="bg-[#f5f7f9] border border-[#cbd5e1] p-5 text-sm text-[#0d131d] leading-relaxed">
            <strong className="font-semibold">Identity Separation Notice: </strong>
            {gapReport.distinctFamilyNote}
          </div>
        )}

        {/* Comparison Matrix */}
        {selected.length === 0 ? (
          <div className="py-16 text-center text-sm text-slate-600">
            Select at least one compound above to compare specifications.
          </div>
        ) : (
          <div className="overflow-x-auto border border-[#e1e6ed]">
            <table className="w-full min-w-[760px] text-left border-collapse">
              <thead>
                <tr className="bg-[#f5f7f9] border-b border-[#e1e6ed]">
                  <th className="w-52 p-4 text-xs font-medium text-slate-600 align-top">
                    Specification Field
                  </th>
                  {selected.map((c) => (
                    <th key={c.slug} className="p-4 align-top border-l border-[#e1e6ed]">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="font-mono-data text-[11px] text-slate-500 block">
                            {c.code}
                          </span>
                          <Link
                            href={`/compounds/${c.slug}`}
                            className="font-display text-2xl font-medium text-[#06080d] hover:text-[#0ea5b7] transition-colors"
                          >
                            {c.name}
                          </Link>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleCompound(c.slug)}
                          aria-label={`Remove ${c.name} from comparison`}
                          className="p-1 text-slate-500 hover:text-[#06080d]"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e1e6ed] text-xs">
                <tr>
                  <td className="p-4 font-medium text-slate-600">Regulatory Class</td>
                  {selected.map((c) => (
                    <td key={c.slug} className="p-4 border-l border-[#e1e6ed] text-[#06080d]">
                      {RegulatoryClassLabel(c.regulatoryClass)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-medium text-slate-600">Evidence Tier</td>
                  {selected.map((c) => (
                    <td key={c.slug} className="p-4 border-l border-[#e1e6ed] font-medium text-[#06080d]">
                      {c.evidenceTier}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-medium text-slate-600">CAS (Free Base)</td>
                  {selected.map((c) => (
                    <td key={c.slug} className="p-4 border-l border-[#e1e6ed] font-mono-data text-[#06080d]">
                      {c.casFreeBase}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-medium text-slate-600">CAS (Salt Form)</td>
                  {selected.map((c) => (
                    <td key={c.slug} className="p-4 border-l border-[#e1e6ed] font-mono-data">
                      {c.casSalt ? (
                        <span className="text-[#06080d]">{c.casSalt}</span>
                      ) : (
                        <span className="text-amber-700">△ Not established</span>
                      )}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-medium text-slate-600">Molecular Weight</td>
                  {selected.map((c) => (
                    <td key={c.slug} className="p-4 border-l border-[#e1e6ed] font-mono-data text-[#06080d]">
                      {c.molecularWeight.toFixed(2)} g/mol
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-medium text-slate-600">Residue Count</td>
                  {selected.map((c) => (
                    <td key={c.slug} className="p-4 border-l border-[#e1e6ed] font-mono-data text-[#06080d]">
                      {c.residueCount} aa
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-medium text-slate-600">Sequence</td>
                  {selected.map((c) => (
                    <td key={c.slug} className="p-4 border-l border-[#e1e6ed] font-mono-data text-slate-700 break-all">
                      {c.sequenceOneLetter}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-medium text-slate-600">UniProt ID</td>
                  {selected.map((c) => (
                    <td key={c.slug} className="p-4 border-l border-[#e1e6ed] font-mono-data">
                      {c.uniprotId ? (
                        <span className="text-[#06080d]">{c.uniprotId}</span>
                      ) : (
                        <span className="text-amber-700">△ Not mapped</span>
                      )}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-medium text-slate-600">USP Monograph</td>
                  {selected.map((c) => (
                    <td key={c.slug} className="p-4 border-l border-[#e1e6ed] text-slate-700">
                      {c.uspMonograph}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-medium text-slate-600">WADA 2026</td>
                  {selected.map((c) => (
                    <td key={c.slug} className="p-4 border-l border-[#e1e6ed] text-slate-700">
                      {c.wadaClass}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-medium text-slate-600">EU Eligibility State</td>
                  {selected.map((c) => {
                    const row = eligibilityMatrix.find(
                      (e) => e.compoundSlug === c.slug && e.jurisdiction === 'EU'
                    );
                    return (
                      <td key={c.slug} className="p-4 border-l border-[#e1e6ed]">
                        {row ? <EligibilityText state={row.state} /> : 'Unlisted'}
                      </td>
                    );
                  })}
                </tr>
                <tr>
                  <td className="p-4 font-medium text-slate-600">IN (CDSCO) State</td>
                  {selected.map((c) => {
                    const row = eligibilityMatrix.find(
                      (e) => e.compoundSlug === c.slug && e.jurisdiction === 'IN'
                    );
                    return (
                      <td key={c.slug} className="p-4 border-l border-[#e1e6ed]">
                        {row ? <EligibilityText state={row.state} /> : 'Unlisted'}
                      </td>
                    );
                  })}
                </tr>
                <tr>
                  <td className="p-4 font-medium text-slate-600 align-top">
                    Exposed Evidence Gaps
                  </td>
                  {selected.map((c) => (
                    <td key={c.slug} className="p-4 border-l border-[#e1e6ed] align-top text-slate-600">
                      <ul className="space-y-1.5">
                        {c.missingOrUnverified.map((m) => (
                          <li key={m}>△ {m}</li>
                        ))}
                      </ul>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        )}

        <p className="text-xs text-slate-500">
          Gap audit across selection: <span className="font-mono-data">{gapReport.unverifiedCount}</span> unverified or absent data items explicitly surfaced.
        </p>
      </div>
    </div>
  );
}
