import { ArrowUpRight } from 'lucide-react';
import { HplcChart, MassSpecChart } from '@/components/AnalyticalCharts';
import { EligibilityText } from '@/components/ComplianceChip';
import {
  BpcLinearSchematic,
  Tb4DomainMap,
  Tb500AlignmentDiagram,
} from '@/components/MolecularDiagrams';
import { formatMass, formatMolecularFormula } from '@/lib/domain/chemistry';
import { CopyButton } from './CopyButton';
import type {
  BatchLot,
  Compound,
  JurisdictionEligibility,
  SupplierRecord,
} from '@/lib/domain/types';

export function IdentitySection({ compound }: { compound: Compound }) {
  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-12">
      <div className="lg:col-span-4 space-y-2">
        <h2 className="font-serif text-[34px] leading-tight text-ink">
          Molecular Identity
        </h2>
        <p className="text-[14px] text-secondary leading-relaxed">
          Primary sequence, molecular formula, salt-form notes, identifiers, and
          compendial standing reviewed {compound.reviewedAt}.
        </p>
      </div>
      <div className="lg:col-span-8 space-y-6">
        <div className="border border-hairline-strong bg-mineral rounded-[2px] p-6 space-y-2">
          <div className="flex items-center justify-between gap-4">
            <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
              One-Letter Sequence
            </span>
            <CopyButton
              value={compound.sequenceOneLetter}
              label={`${compound.name} sequence`}
            />
          </div>
          <p className="font-mono text-[14px] sm:text-[15px] text-ink break-all leading-relaxed">
            {compound.sequenceOneLetter}
          </p>
          <p className="text-[12px] text-secondary pt-1">
            {compound.sequenceThreeLetter}
          </p>
        </div>

        {/* Compound-specific bespoke SVG diagram for the Core Triad */}
        {compound.slug === 'bpc-157' && (
          <div className="border border-hairline-strong bg-surface rounded-[2px] p-5 sm:p-6">
            <BpcLinearSchematic />
          </div>
        )}
        {compound.slug === 'tb-500' && (
          <div className="border border-hairline-strong bg-surface rounded-[2px] p-5 sm:p-6">
            <Tb500AlignmentDiagram variant="light" />
          </div>
        )}
        {compound.slug === 'thymosin-beta-4' && (
          <div className="border border-hairline-strong bg-surface rounded-[2px] p-5 sm:p-6">
            <Tb4DomainMap />
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-4 text-[13px] border-t border-hairline-strong pt-6">
          <div className="flex justify-between items-center gap-4 border-b border-hairline pb-3">
            <span className="text-muted">Molecular Formula</span>
            <span className="font-mono text-ink">
              {formatMolecularFormula(compound.molecularFormula)}
            </span>
          </div>
          <div className="flex justify-between items-center gap-4 border-b border-hairline pb-3">
            <span className="text-muted">Free Base MW</span>
            <span className="font-mono text-ink tabular-nums">
              {formatMass(compound.molecularWeight)}
            </span>
          </div>
          <div className="flex justify-between items-center gap-4 border-b border-hairline pb-3 sm:col-span-2">
            <span className="text-muted">Salt Form MW</span>
            <span className="font-mono text-petrol text-right">
              {compound.molecularWeightSaltForm ?? 'Not established (free base reference)'}
            </span>
          </div>
          <div className="flex justify-between items-center gap-4 border-b border-hairline pb-3">
            <span className="text-muted">CAS (Free Base)</span>
            <div className="inline-flex items-center gap-2">
              <span className="font-mono text-ink tabular-nums">
                {compound.casFreeBase}
              </span>
              <CopyButton value={compound.casFreeBase} label="CAS free base" />
            </div>
          </div>
          <div className="flex justify-between items-center gap-4 border-b border-hairline pb-3">
            <span className="text-muted">CAS (Salt Form)</span>
            {compound.casSalt ? (
              <div className="inline-flex items-center gap-2">
                <span className="font-mono text-ink tabular-nums">
                  {compound.casSalt}
                </span>
                <CopyButton value={compound.casSalt} label="CAS salt form" />
              </div>
            ) : (
              <span className="font-mono text-muted">Not established</span>
            )}
          </div>
          <div className="flex justify-between items-center gap-4 border-b border-hairline pb-3">
            <span className="text-muted">PubChem CID</span>
            <div className="inline-flex items-center gap-2">
              <span className="font-mono text-ink tabular-nums">
                {compound.pubchemCid}
              </span>
              <CopyButton value={compound.pubchemCid} label="PubChem CID" />
            </div>
          </div>
          <div className="flex justify-between items-center gap-4 border-b border-hairline pb-3">
            <span className="text-muted">UniProt ID</span>
            {compound.uniprotId ? (
              <div className="inline-flex items-center gap-2">
                <span className="font-mono text-ink">{compound.uniprotId}</span>
                <CopyButton value={compound.uniprotId} label="UniProt ID" />
              </div>
            ) : (
              <span className="font-mono text-muted">Not mapped (synthetic)</span>
            )}
          </div>
          <div className="flex justify-between items-center gap-4 border-b border-hairline pb-3 sm:col-span-2">
            <span className="text-muted">USP Monograph</span>
            <span className="text-ink text-right">{compound.uspMonograph}</span>
          </div>
          <div className="flex justify-between gap-4 border-b border-hairline pb-3 sm:col-span-2">
            <span className="text-muted">Modifications</span>
            <span className="text-ink text-right max-w-md">
              {compound.modifications}
            </span>
          </div>
          <div className="flex justify-between gap-4 border-b border-hairline pb-3 sm:col-span-2">
            <span className="text-muted">WADA 2026 Status</span>
            <span className="text-ink text-right max-w-md">
              {compound.wadaClass} — {compound.wadaStatus}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

export function EvidenceSection({
  compound,
  bordered,
}: {
  compound: Compound;
  bordered: boolean;
}) {
  return (
    <section
      className={`grid grid-cols-1 lg:grid-cols-12 gap-12 ${
        bordered ? 'border-t border-hairline-strong pt-16' : ''
      }`}
    >
      <div className="lg:col-span-4 space-y-2">
        <h2 className="font-serif text-[34px] leading-tight text-ink">
          Evidence Classification
        </h2>
        <p className="text-[14px] text-secondary leading-relaxed">
          Current tier:{' '}
          <span className="font-medium text-ink">{compound.evidenceTier}</span>. No
          dosing, injection, reconstitution, or therapeutic protocols are provided.
        </p>
      </div>
      <div className="lg:col-span-8 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-2">
            <h3 className="font-mono text-[11px] font-medium tracking-[0.12em] uppercase text-petrol">
              Preclinical Literature
            </h3>
            <p className="text-[14px] text-secondary leading-[1.72]">
              {compound.preclinicalEvidence}
            </p>
          </div>
          <div className="space-y-2">
            <h3 className="font-mono text-[11px] font-medium tracking-[0.12em] uppercase text-petrol">
              Human Clinical Evidence
            </h3>
            <p className="text-[14px] text-secondary leading-[1.72]">
              {compound.humanClinicalEvidence}
            </p>
          </div>
        </div>

        <div className="space-y-3 border-t border-hairline pt-6">
          <h3 className="font-mono text-[11px] font-medium tracking-[0.12em] uppercase text-ink">
            Biological Mechanisms Discussed in Literature
          </h3>
          <ul className="space-y-2 text-[14px] text-secondary">
            {compound.biologicalMechanisms.map((m) => (
              <li key={m} className="pb-2 border-b border-hairline">
                {m}
              </li>
            ))}
          </ul>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 border-t border-hairline pt-6">
          <div className="space-y-3">
            <h3 className="font-mono text-[11px] font-medium tracking-[0.12em] uppercase text-ink">
              Known Safety Uncertainties
            </h3>
            <ul className="space-y-2 text-[14px] text-secondary leading-relaxed">
              {compound.safetyUncertainties.map((s) => (
                <li key={s}>— {s}</li>
              ))}
            </ul>
          </div>
          <div className="space-y-3">
            <h3 className="font-mono text-[11px] font-medium tracking-[0.12em] uppercase text-review">
              Missing or Unverified Information
            </h3>
            <ul className="space-y-2 text-[14px] text-secondary leading-relaxed">
              {compound.missingOrUnverified.map((g) => (
                <li key={g}>△ {g}</li>
              ))}
            </ul>
          </div>
        </div>

        {compound.clinicalTrials.length > 0 && (
          <div className="space-y-4 border-t border-hairline pt-6">
            <h3 className="font-mono text-[11px] font-medium tracking-[0.12em] uppercase text-ink">
              Registered Clinical Trial Monitoring
            </h3>
            <div className="divide-y divide-hairline border border-hairline-strong rounded-[2px] bg-mineral/60">
              {compound.clinicalTrials.map((tr) => (
                <div key={tr.nctId} className="p-5 space-y-1.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="font-mono text-[12px] font-medium text-petrol tabular-nums">
                      {tr.nctId}
                    </span>
                    <span className="text-[12px] text-muted">
                      {tr.phase} · {tr.status}
                    </span>
                  </div>
                  <p className="text-[14px] font-medium text-ink">{tr.title}</p>
                  <p className="text-[12px] text-secondary leading-relaxed">
                    {tr.summary}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export function RegulatorySection({
  compound,
  eligibility,
  globalEmergencyHold,
  bordered,
}: {
  compound: Compound;
  eligibility: JurisdictionEligibility[];
  globalEmergencyHold: boolean;
  bordered: boolean;
}) {
  return (
    <section
      className={`grid grid-cols-1 lg:grid-cols-12 gap-12 ${
        bordered ? 'border-t border-hairline-strong pt-16' : ''
      }`}
    >
      <div className="lg:col-span-4 space-y-3">
        <h2 className="font-serif text-[34px] leading-tight text-ink">
          Jurisdiction Eligibility
        </h2>
        <p className="text-[14px] text-secondary leading-relaxed">
          Live server-side compliance states across US, India, UK, and EU. Default posture
          is unavailable pending documented legal basis and reviewer approval.
        </p>
        <p className="text-[12px] text-muted leading-relaxed">
          A &ldquo;Research Use Only&rdquo; label is not a legal exemption. Import,
          manufacture, compounding, or dispensing requires applicable statutory authority.
        </p>
        {globalEmergencyHold && (
          <p className="text-[12px] font-medium text-blocked pt-1">
            ■ Global emergency compliance hold is active.
          </p>
        )}
      </div>
      <div className="lg:col-span-8 divide-y divide-hairline border-t border-b border-hairline-strong">
        {(['US', 'IN', 'UK', 'EU'] as const).map((code) => {
          const note = compound.jurisdictionNotes[code];
          const row = eligibility.find((e) => e.jurisdiction === code);
          return (
            <div key={code} className="py-6 space-y-2">
              <div className="flex flex-wrap items-baseline justify-between gap-4">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-[13px] font-semibold text-ink">
                    {code}
                  </span>
                  <span className="text-[14px] font-medium text-secondary">
                    {note.authority}
                  </span>
                </div>
                {row && <EligibilityText state={row.state} />}
              </div>
              <p className="text-[12px] font-medium text-ink">{note.classification}</p>
              <p className="text-[14px] text-secondary leading-[1.68]">{note.summary}</p>
              <p className="text-[12px] text-muted">
                Required legal basis: {note.legalBasisRequired}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function ProvenanceSection({
  lots,
  bordered,
}: {
  lots: (BatchLot & { supplier: SupplierRecord | null })[];
  bordered: boolean;
}) {
  return (
    <section
      className={`grid grid-cols-1 lg:grid-cols-12 gap-12 ${
        bordered ? 'border-t border-hairline-strong pt-16' : ''
      }`}
    >
      <div className="lg:col-span-4 space-y-2">
        <h2 className="font-serif text-[34px] leading-tight text-ink">
          Analytical Provenance
        </h2>
        <p className="text-[14px] text-secondary leading-relaxed">
          Batch records displayed below are explicitly labelled{' '}
          <strong>Synthetic Demo</strong> samples illustrating our HPLC UV-214 nm and
          ESI-MS schema. They are not genuine commercial lots.
        </p>
      </div>
      <div className="lg:col-span-8">
        {lots.length === 0 ? (
          <div className="border border-hairline-strong bg-mineral rounded-[2px] p-8 space-y-2">
            <p className="text-[14px] font-medium text-ink">
              No certificate uploaded for this lot yet
            </p>
            <p className="text-[12px] text-secondary leading-relaxed">
              Provenance documentation remains pending supplier qualification and
              third-party LC-MS verification.
            </p>
          </div>
        ) : (
          <div className="space-y-10">
            {lots.map((lot) => (
              <div
                key={lot.id}
                className="border border-hairline-strong bg-surface rounded-[2px] p-6 space-y-6"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-hairline pb-4">
                  <div>
                    <p className="font-mono text-[14px] font-semibold text-ink tabular-nums">
                      {lot.lotNumber}
                    </p>
                    <p className="text-[12px] text-muted">
                      {lot.supplier?.name ?? lot.supplierId} · {lot.verificationStatus}
                    </p>
                  </div>
                  <span className="font-mono text-[12px] text-secondary tabular-nums">
                    Purity:{' '}
                    {lot.hplcPurityPercent !== null
                      ? `${lot.hplcPurityPercent.toFixed(2)}%`
                      : 'Unverified'}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <HplcChart data={lot.chromatogram} lotNumber={lot.lotNumber} />
                  <MassSpecChart
                    data={lot.massSpectrum}
                    theoreticalDa={lot.esiMsTheoreticalDa}
                  />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-[12px] pt-2">
                  <div>
                    <span className="text-muted block">Observed Mass</span>
                    <span className="font-mono text-ink tabular-nums">
                      {lot.esiMsObservedDa
                        ? `${lot.esiMsObservedDa.toFixed(2)} Da`
                        : 'Pending'}
                    </span>
                  </div>
                  <div>
                    <span className="text-muted block">Karl Fischer H₂O</span>
                    <span className="font-mono text-ink tabular-nums">
                      {lot.waterContentPercent !== null
                        ? `${lot.waterContentPercent}%`
                        : 'Missing'}
                    </span>
                  </div>
                  <div>
                    <span className="text-muted block">Residual TFA</span>
                    <span className="font-mono text-ink tabular-nums">
                      {lot.tfaContentPercent !== null
                        ? `${lot.tfaContentPercent}%`
                        : 'Missing'}
                    </span>
                  </div>
                  <div>
                    <span className="text-muted block">SHA-256 Digest</span>
                    <span className="font-mono text-ink truncate block">
                      {lot.sha256Digest.slice(0, 14)}…
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export function ReferencesSection({
  compound,
  bordered,
}: {
  compound: Compound;
  bordered: boolean;
}) {
  return (
    <section
      className={`grid grid-cols-1 lg:grid-cols-12 gap-12 ${
        bordered ? 'border-t border-hairline-strong pt-16' : ''
      }`}
    >
      <div className="lg:col-span-4 space-y-2">
        <h2 className="font-serif text-[34px] leading-tight text-ink">
          Primary References
        </h2>
        <p className="text-[14px] text-secondary leading-relaxed">
          Authoritative scientific, chemical registry, and regulatory citations checked{' '}
          {compound.reviewedAt}.
        </p>
      </div>
      <div className="lg:col-span-8 divide-y divide-hairline border-t border-b border-hairline-strong">
        {compound.references.map((ref) => (
          <div
            key={ref.id}
            className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="space-y-0.5">
              <p className="text-[14px] font-medium text-ink">{ref.title}</p>
              <p className="text-[12px] text-muted">
                {ref.source} · {ref.year}
                {ref.identifier ? ` · ${ref.identifier}` : ''}
              </p>
            </div>
            <a
              href={ref.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[12px] font-medium text-petrol hover:text-ink transition-colors whitespace-nowrap"
            >
              <span>Open Record</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        ))}
      </div>
    </section>
  );
}
