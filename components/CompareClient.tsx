'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Check, Link2, X } from 'lucide-react';
import { analyzeComparisonGaps } from '@/lib/domain/compliance';
import { formatMass, formatMolecularFormula } from '@/lib/domain/chemistry';
import { EligibilityText, RegulatoryClassLabel } from './ComplianceChip';
import { EditorialReveal, HairlineRule, ScaleBar } from './MotionPrimitives';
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

  const maxMw = useMemo(
    () => Math.max(1, ...selected.map((c) => c.molecularWeight)),
    [selected]
  );
  const maxResidues = useMemo(
    () => Math.max(1, ...selected.map((c) => c.residueCount)),
    [selected]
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
    <div className="bg-paper min-h-screen text-primary">
      <section
        data-header-surface="mineral"
        className="bg-mineral border-b border-hairline-strong pt-12 pb-12 lg:pt-16 lg:pb-14"
      >
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <EditorialReveal className="max-w-3xl space-y-4">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-petrol">
              Analytical Workbench · Side-by-Side Matrix
            </p>
            <h1 className="font-serif text-[clamp(2.35rem,4.4vw,3.9rem)] leading-[1.06] tracking-[-0.025em] text-ink [text-wrap:balance]">
              Compare up to four <em className="italic text-petrol">distinct</em>{' '}
              molecules.
            </h1>
            <p className="text-[15px] sm:text-[16px] leading-[1.68] text-secondary">
              Inspect verified sequence lengths, free-base vs. salt-form molecular masses,
              WADA status, and live jurisdiction eligibility without transferring evidence
              across separate compounds.
            </p>
          </EditorialReveal>
          <HairlineRule className="mt-10" colorClass="bg-hairline-strong" />
        </div>
      </section>

      <div
        data-header-surface="light"
        className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-12 space-y-10"
      >
        {/* Selector Strip */}
        <div className="space-y-4 border-b border-hairline-strong pb-8">
          <div className="flex flex-wrap items-center justify-between gap-3 text-[12px] text-secondary">
            <span className="font-mono tabular-nums">
              Select up to 4 compounds ({selected.length}/4 active)
            </span>
            <div className="flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() => setSelectedSlugs(['bpc-157', 'tb-500', 'thymosin-beta-4'])}
                className="text-ink font-medium hover:text-petrol transition-colors cursor-pointer"
              >
                Load Core Triad (BPC-157 · TB-500 · TB-4)
              </button>
              <button
                type="button"
                onClick={copyShareUrl}
                disabled={selected.length === 0}
                className="inline-flex items-center gap-1.5 text-ink font-medium hover:text-petrol disabled:opacity-40 transition-colors cursor-pointer"
              >
                {copiedLink ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-verified" />
                    <span className="text-verified">Link Copied</span>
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
                  className={`px-3 py-1.5 text-[12px] font-medium border rounded-[2px] transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-ink text-on-ink border-ink'
                      : disabled
                      ? 'bg-mineral text-muted/60 border-hairline cursor-not-allowed'
                      : 'bg-surface text-secondary border-hairline-strong hover:border-ink hover:text-ink'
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
          <div className="bg-mineral border border-hairline-strong rounded-[2px] p-5 text-[14px] text-ink leading-relaxed">
            <strong className="font-semibold">Identity Separation Notice: </strong>
            {gapReport.distinctFamilyNote}
          </div>
        )}

        {/* Proportional Mass & Residue-Length Visual Scale */}
        {selected.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 border border-hairline-strong bg-surface rounded-[2px] p-6 sm:p-7">
            <div className="space-y-4">
              <div className="space-y-1">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-petrol">
                  Proportional Free-Base Mass
                </p>
                <p className="text-[12px] text-secondary">
                  Scaled relative to heaviest selected molecule ({formatMass(maxMw)})
                </p>
              </div>
              <div className="space-y-3.5">
                {selected.map((c, idx) => (
                  <div key={c.slug} className="space-y-1">
                    <div className="flex items-baseline justify-between gap-2 text-[13px]">
                      <span className="font-medium text-ink">{c.name}</span>
                      <span className="font-mono text-[12px] text-secondary tabular-nums">
                        {formatMass(c.molecularWeight)}
                      </span>
                    </div>
                    <ScaleBar
                      fraction={c.molecularWeight / maxMw}
                      colorClass={
                        idx === 0
                          ? 'bg-petrol'
                          : idx === 1
                          ? 'bg-metal-deep'
                          : idx === 2
                          ? 'bg-sage-deep'
                          : 'bg-ink'
                      }
                      delay={idx * 0.04}
                      label={`${c.name} molecular weight ${formatMass(c.molecularWeight)}`}
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4 lg:border-l lg:border-hairline lg:pl-8">
              <div className="space-y-1">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-petrol">
                  Proportional Sequence Length
                </p>
                <p className="text-[12px] text-secondary">
                  Scaled relative to longest selected chain ({maxResidues} aa)
                </p>
              </div>
              <div className="space-y-3.5">
                {selected.map((c, idx) => (
                  <div key={c.slug} className="space-y-1">
                    <div className="flex items-baseline justify-between gap-2 text-[13px]">
                      <span className="font-medium text-ink">{c.name}</span>
                      <span className="font-mono text-[12px] text-secondary tabular-nums">
                        {c.residueCount} residues
                      </span>
                    </div>
                    <ScaleBar
                      fraction={c.residueCount / maxResidues}
                      colorClass={
                        idx === 0
                          ? 'bg-petrol/75'
                          : idx === 1
                          ? 'bg-metal'
                          : idx === 2
                          ? 'bg-sage-deep/75'
                          : 'bg-ink/75'
                      }
                      delay={idx * 0.04}
                      label={`${c.name} length ${c.residueCount} residues`}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Comparison Matrix */}
        {selected.length === 0 ? (
          <div className="py-16 text-center text-[14px] text-secondary">
            Select at least one compound above to compare specifications.
          </div>
        ) : (
          <div className="overflow-x-auto border border-hairline-strong rounded-[2px] bg-surface">
            <table className="w-full min-w-[760px] text-left border-collapse">
              <thead>
                <tr className="bg-mineral border-b border-hairline-strong">
                  <th className="sticky left-0 z-10 bg-mineral w-52 p-4 font-mono text-[11px] uppercase tracking-[0.12em] font-medium text-secondary align-top border-r border-hairline-strong">
                    Specification Field
                  </th>
                  {selected.map((c) => (
                    <th key={c.slug} className="p-4 align-top border-l border-hairline-strong">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="font-mono text-[11px] text-muted block tabular-nums">
                            {c.code}
                          </span>
                          <Link
                            href={`/compounds/${c.slug}`}
                            className="font-serif text-[24px] leading-tight text-ink hover:text-petrol transition-colors"
                          >
                            {c.name}
                          </Link>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleCompound(c.slug)}
                          aria-label={`Remove ${c.name} from comparison`}
                          className="p-1 text-muted hover:text-ink cursor-pointer"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline text-[12px]">
                <tr>
                  <td className="sticky left-0 z-10 bg-surface p-4 font-medium text-secondary border-r border-hairline-strong">
                    Regulatory Class
                  </td>
                  {selected.map((c) => (
                    <td key={c.slug} className="p-4 border-l border-hairline text-ink">
                      {RegulatoryClassLabel(c.regulatoryClass)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="sticky left-0 z-10 bg-surface p-4 font-medium text-secondary border-r border-hairline-strong">
                    Evidence Tier
                  </td>
                  {selected.map((c) => (
                    <td key={c.slug} className="p-4 border-l border-hairline font-medium text-ink">
                      {c.evidenceTier}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="sticky left-0 z-10 bg-surface p-4 font-medium text-secondary border-r border-hairline-strong">
                    Molecular Formula
                  </td>
                  {selected.map((c) => (
                    <td key={c.slug} className="p-4 border-l border-hairline font-mono text-ink">
                      {formatMolecularFormula(c.molecularFormula)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="sticky left-0 z-10 bg-surface p-4 font-medium text-secondary border-r border-hairline-strong">
                    CAS (Free Base)
                  </td>
                  {selected.map((c) => (
                    <td key={c.slug} className="p-4 border-l border-hairline font-mono text-ink tabular-nums">
                      {c.casFreeBase}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="sticky left-0 z-10 bg-surface p-4 font-medium text-secondary border-r border-hairline-strong">
                    CAS (Salt Form)
                  </td>
                  {selected.map((c) => (
                    <td key={c.slug} className="p-4 border-l border-hairline font-mono tabular-nums">
                      {c.casSalt ? (
                        <span className="text-ink">{c.casSalt}</span>
                      ) : (
                        <span className="text-review">△ Data not available</span>
                      )}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="sticky left-0 z-10 bg-surface p-4 font-medium text-secondary border-r border-hairline-strong">
                    Molecular Weight (Free Base)
                  </td>
                  {selected.map((c) => (
                    <td key={c.slug} className="p-4 border-l border-hairline font-mono text-ink tabular-nums">
                      {formatMass(c.molecularWeight)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="sticky left-0 z-10 bg-surface p-4 font-medium text-secondary border-r border-hairline-strong">
                    Salt Form MW
                  </td>
                  {selected.map((c) => (
                    <td key={c.slug} className="p-4 border-l border-hairline font-mono tabular-nums">
                      {c.molecularWeightSaltForm ? (
                        <span className="text-petrol font-medium">{c.molecularWeightSaltForm}</span>
                      ) : (
                        <span className="text-muted">Not specified / Free base ref.</span>
                      )}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="sticky left-0 z-10 bg-surface p-4 font-medium text-secondary border-r border-hairline-strong">
                    Residue Count
                  </td>
                  {selected.map((c) => (
                    <td key={c.slug} className="p-4 border-l border-hairline font-mono text-ink tabular-nums">
                      {c.residueCount} aa
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="sticky left-0 z-10 bg-surface p-4 font-medium text-secondary border-r border-hairline-strong">
                    Sequence
                  </td>
                  {selected.map((c) => (
                    <td key={c.slug} className="p-4 border-l border-hairline font-mono text-secondary break-all">
                      {c.sequenceOneLetter}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="sticky left-0 z-10 bg-surface p-4 font-medium text-secondary border-r border-hairline-strong">
                    UniProt ID
                  </td>
                  {selected.map((c) => (
                    <td key={c.slug} className="p-4 border-l border-hairline font-mono">
                      {c.uniprotId ? (
                        <span className="text-ink">{c.uniprotId}</span>
                      ) : (
                        <span className="text-review">△ Data not available</span>
                      )}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="sticky left-0 z-10 bg-surface p-4 font-medium text-secondary border-r border-hairline-strong">
                    WADA 2026
                  </td>
                  {selected.map((c) => (
                    <td key={c.slug} className="p-4 border-l border-hairline text-ink">
                      {c.wadaClass}
                    </td>
                  ))}
                </tr>
                {(['US', 'IN', 'UK', 'EU'] as const).map((jur) => (
                  <tr key={jur}>
                    <td className="sticky left-0 z-10 bg-surface p-4 font-medium text-secondary border-r border-hairline-strong">
                      {jur === 'IN' ? 'IN (CDSCO) State' : `${jur} Eligibility State`}
                    </td>
                    {selected.map((c) => {
                      const row = eligibilityMatrix.find(
                        (e) => e.compoundSlug === c.slug && e.jurisdiction === jur
                      );
                      return (
                        <td key={c.slug} className="p-4 border-l border-hairline">
                          {row ? <EligibilityText state={row.state} /> : 'Data not available'}
                        </td>
                      );
                    })}
                  </tr>
                ))}
                <tr>
                  <td className="sticky left-0 z-10 bg-surface p-4 font-medium text-secondary align-top border-r border-hairline-strong">
                    Exposed Evidence Gaps
                  </td>
                  {selected.map((c) => (
                    <td key={c.slug} className="p-4 border-l border-hairline align-top text-secondary">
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

        <p className="text-[12px] text-muted">
          Gap audit across selection:{' '}
          <span className="font-mono tabular-nums text-ink">{gapReport.unverifiedCount}</span>{' '}
          unverified or absent data items explicitly surfaced.
        </p>
      </div>
    </div>
  );
}
