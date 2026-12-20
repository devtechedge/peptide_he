'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Check, Link2, X } from 'lucide-react';
import { analyzeComparisonGaps } from '@/lib/domain/compliance';
import { EligibilityText, RegulatoryClassLabel } from './ComplianceChip';
import { PageHero } from './PageHero';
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
  const [copiedLink, setCopiedLink] = useState(false);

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

  const copyShareUrl = async () => {
    try {
      const url = `${window.location.origin}/compare?compounds=${selectedSlugs.join(',')}`;
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      setCopiedLink(false);
    }
  };

  return (
    <div className="bg-[#faf9f6] min-h-screen text-[#161d27]">
      <PageHero
        eyebrow="Side-by-Side Analysis"
        title="Compare up to four compounds."
        description="Evaluate verified molecular identities, evidence tiers, regulatory status across all four monitored jurisdictions, and explicitly surfaced missing fields without transferring evidence across distinct substances."
      />

      <div className="mx-auto max-w-[1360px] px-6 md:px-10 py-12 space-y-10">
        {/* Selector Strip */}
        <div className="space-y-4 border-b border-[#ded9cf] pb-8">
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#47505c]">
            <span>Select up to 4 compounds ({selected.length}/4 active)</span>
            <div className="flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() => setSelectedSlugs(['bpc-157', 'tb-500', 'thymosin-beta-4'])}
                className="text-[#08101c] font-medium hover:text-[#0e6f75] transition-colors"
              >
                Load Core Triad (BPC-157 · TB-500 · TB-4)
              </button>
              <button
                type="button"
                onClick={copyShareUrl}
                disabled={selected.length === 0}
                className="inline-flex items-center gap-1.5 text-[#08101c] font-medium hover:text-[#0e6f75] disabled:opacity-40 transition-colors"
              >
                {copiedLink ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#155e42]" />
                    <span className="text-[#155e42]">Link Copied</span>
                  </>
                ) : (
                  <>
                    <Link2 className="h-3.5 w-3.5" />
                    <span>Copy Link</span>
                  </>
                )}
              </button>
            </div>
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
                      ? 'bg-[#08101c] text-[#faf9f6] border-[#08101c]'
                      : disabled
                      ? 'bg-[#f2f0eb] text-[#9b958a] border-[#ded9cf] cursor-not-allowed'
                      : 'bg-[#faf9f6] text-[#252c36] border-[#c8c1b4] hover:border-[#08101c]'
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
          <div className="bg-[#f2f0eb] border border-[#c8c1b4] p-5 text-sm text-[#161d27] leading-relaxed">
            <strong className="font-semibold">Identity Separation Notice: </strong>
            {gapReport.distinctFamilyNote}
          </div>
        )}

        {/* Comparison Matrix with sticky left column */}
        {selected.length === 0 ? (
          <div className="py-16 text-center text-sm text-[#47505c]">
            Select at least one compound above to compare specifications.
          </div>
        ) : (
          <div className="overflow-x-auto border border-[#ded9cf] bg-white">
            <table className="w-full min-w-[740px] text-left border-collapse">
              <thead>
                <tr className="bg-[#f2f0eb] border-b border-[#ded9cf]">
                  <th className="sticky left-0 z-10 bg-[#f2f0eb] w-48 p-4 text-xs font-medium text-[#47505c] align-top border-r border-[#ded9cf]">
                    Specification Field
                  </th>
                  {selected.map((c) => (
                    <th key={c.slug} className="p-4 align-top border-l border-[#ded9cf]">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="font-mono-data text-[11px] text-[#5d6774] block">
                            {c.code}
                          </span>
                          <Link
                            href={`/compounds/${c.slug}`}
                            className="font-display text-2xl font-medium text-[#08101c] hover:text-[#0e6f75] transition-colors"
                          >
                            {c.name}
                          </Link>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleCompound(c.slug)}
                          aria-label={`Remove ${c.name} from comparison`}
                          className="p-1 text-[#5d6774] hover:text-[#08101c]"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e5e0d7] text-xs">
                <tr>
                  <td className="sticky left-0 z-10 bg-[#faf9f6] p-4 font-medium text-[#47505c] border-r border-[#ded9cf]">
                    Regulatory Class
                  </td>
                  {selected.map((c) => (
                    <td key={c.slug} className="p-4 border-l border-[#e5e0d7] text-[#08101c]">
                      {RegulatoryClassLabel(c.regulatoryClass)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="sticky left-0 z-10 bg-[#faf9f6] p-4 font-medium text-[#47505c] border-r border-[#ded9cf]">
                    Evidence Tier
                  </td>
                  {selected.map((c) => (
                    <td key={c.slug} className="p-4 border-l border-[#e5e0d7] font-medium text-[#08101c]">
                      {c.evidenceTier}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="sticky left-0 z-10 bg-[#faf9f6] p-4 font-medium text-[#47505c] border-r border-[#ded9cf]">
                    CAS (Free Base)
                  </td>
                  {selected.map((c) => (
                    <td key={c.slug} className="p-4 border-l border-[#e5e0d7] font-mono-data text-[#08101c]">
                      {c.casFreeBase}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="sticky left-0 z-10 bg-[#faf9f6] p-4 font-medium text-[#47505c] border-r border-[#ded9cf]">
                    CAS (Salt Form)
                  </td>
                  {selected.map((c) => (
                    <td key={c.slug} className="p-4 border-l border-[#e5e0d7] font-mono-data">
                      {c.casSalt ? (
                        <span className="text-[#08101c]">{c.casSalt}</span>
                      ) : (
                        <span className="text-[#8a560f]">△ Data not available</span>
                      )}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="sticky left-0 z-10 bg-[#faf9f6] p-4 font-medium text-[#47505c] border-r border-[#ded9cf]">
                    Molecular Weight
                  </td>
                  {selected.map((c) => (
                    <td key={c.slug} className="p-4 border-l border-[#e5e0d7] font-mono-data text-[#08101c]">
                      {c.molecularWeight.toFixed(2)} g/mol
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="sticky left-0 z-10 bg-[#faf9f6] p-4 font-medium text-[#47505c] border-r border-[#ded9cf]">
                    Residue Count
                  </td>
                  {selected.map((c) => (
                    <td key={c.slug} className="p-4 border-l border-[#e5e0d7] font-mono-data text-[#08101c]">
                      {c.residueCount} aa
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="sticky left-0 z-10 bg-[#faf9f6] p-4 font-medium text-[#47505c] border-r border-[#ded9cf]">
                    Sequence
                  </td>
                  {selected.map((c) => (
                    <td key={c.slug} className="p-4 border-l border-[#e5e0d7] font-mono-data text-[#252c36] break-all">
                      {c.sequenceOneLetter}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="sticky left-0 z-10 bg-[#faf9f6] p-4 font-medium text-[#47505c] border-r border-[#ded9cf]">
                    UniProt ID
                  </td>
                  {selected.map((c) => (
                    <td key={c.slug} className="p-4 border-l border-[#e5e0d7] font-mono-data">
                      {c.uniprotId ? (
                        <span className="text-[#08101c]">{c.uniprotId}</span>
                      ) : (
                        <span className="text-[#8a560f]">△ Data not available</span>
                      )}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="sticky left-0 z-10 bg-[#faf9f6] p-4 font-medium text-[#47505c] border-r border-[#ded9cf]">
                    WADA 2026
                  </td>
                  {selected.map((c) => (
                    <td key={c.slug} className="p-4 border-l border-[#e5e0d7] text-[#252c36]">
                      {c.wadaClass}
                    </td>
                  ))}
                </tr>
                {(['US', 'IN', 'UK', 'EU'] as const).map((jur) => (
                  <tr key={jur}>
                    <td className="sticky left-0 z-10 bg-[#faf9f6] p-4 font-medium text-[#47505c] border-r border-[#ded9cf]">
                      {jur === 'IN' ? 'IN (CDSCO) State' : `${jur} Eligibility State`}
                    </td>
                    {selected.map((c) => {
                      const row = eligibilityMatrix.find(
                        (e) => e.compoundSlug === c.slug && e.jurisdiction === jur
                      );
                      return (
                        <td key={c.slug} className="p-4 border-l border-[#e5e0d7]">
                          {row ? <EligibilityText state={row.state} /> : 'Data not available'}
                        </td>
                      );
                    })}
                  </tr>
                ))}
                <tr>
                  <td className="sticky left-0 z-10 bg-[#faf9f6] p-4 font-medium text-[#47505c] align-top border-r border-[#ded9cf]">
                    Exposed Evidence Gaps
                  </td>
                  {selected.map((c) => (
                    <td key={c.slug} className="p-4 border-l border-[#e5e0d7] align-top text-[#47505c]">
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

        <p className="text-xs text-[#5d6774]">
          Gap audit across selection: <span className="font-mono-data">{gapReport.unverifiedCount}</span> unverified or absent data items explicitly surfaced.
        </p>
      </div>
    </div>
  );
}
