'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { FileCheck2, FlaskConical, ShieldAlert } from 'lucide-react';
import { HplcChart, MassSpecChart } from './AnalyticalCharts';
import { CurtainReveal, EditorialReveal } from './MotionPrimitives';
import type { BatchLot, SupplierRecord } from '@/lib/domain/types';

export function ProvenanceClient({
  suppliers,
  lots,
}: {
  suppliers: SupplierRecord[];
  lots: BatchLot[];
}) {
  const [activeLotId, setActiveLotId] = useState<string>(lots[0]?.id ?? '');
  const activeLot = lots.find((l) => l.id === activeLotId) ?? lots[0];
  const activeSupplier = suppliers.find((s) => s.id === activeLot?.supplierId);

  return (
    <div className="bg-paper min-h-screen text-primary">
      {/* Deep Petrol Analytical Opening */}
      <section
        data-header-surface="petrol"
        className="bg-petrol text-on-ink border-b border-petrol-line py-14 lg:py-20"
      >
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <EditorialReveal className="lg:col-span-6 space-y-5">
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-metal-soft">
                Quality &amp; Provenance Centre
              </p>
              <h1 className="font-serif text-[clamp(2.4rem,4.5vw,4rem)] leading-[1.06] tracking-[-0.025em] text-on-ink [text-wrap:balance]">
                Batch traceability &amp;{' '}
                <em className="italic text-metal-soft">orthogonal</em> QC packets.
              </h1>
              <p className="max-w-xl text-[15px] sm:text-[16px] leading-[1.7] text-on-ink/80">
                Illustrative analytical dossiers pairing supplier qualification, RP-HPLC
                UV-214 nm purity traces, ESI-MS charge-state envelopes, counter-ion
                tracking, and SHA-256 document history. Every record shown below is
                transparently labelled Synthetic Demo.
              </p>
              <div className="pt-2 flex flex-wrap gap-x-5 gap-y-2 text-[12px] text-on-ink-muted font-mono tabular-nums">
                <span>{lots.length} Synthetic Demo Lots</span>
                <span>·</span>
                <span>{suppliers.length} Placeholder Suppliers</span>
                <span>·</span>
                <span>Not genuine release COAs</span>
              </div>
            </EditorialReveal>

            <div className="lg:col-span-6">
              <CurtainReveal className="relative aspect-[16/10] w-full rounded-[2px] border border-petrol-line bg-petrol-light/40">
                <Image
                  src="/images/atlas-analytical-bench.jpg"
                  alt="Illustrative analytical laboratory bench representing chromatographic provenance workflows"
                  fill
                  sizes="(min-width: 1024px) 48vw, 95vw"
                  referrerPolicy="no-referrer"
                  className="object-cover"
                />
              </CurtainReveal>
            </div>
          </div>
        </div>
      </section>

      <div
        data-header-surface="light"
        className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-16 space-y-20"
      >
        {/* Explicit Non-Genuine Banner */}
        <div className="bg-mineral border border-hairline-strong rounded-[2px] p-6 flex items-start gap-4 text-[14px] text-ink">
          <ShieldAlert className="h-5 w-5 text-review shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-semibold text-ink">
              Synthetic Demonstration Records — Not Genuine Certificates of Analysis
            </p>
            <p className="text-[13px] text-secondary leading-relaxed max-w-[82ch]">
              All supplier entities, lot identifiers, HPLC chromatograms, mass spectra,
              endotoxin values, and SHA-256 digests in this portal are illustrative
              synthetic demo records generated from theoretical molecular weights. They
              are provided solely to demonstrate provenance documentation structure and
              must not be relied upon as commercial release certificates.
            </p>
          </div>
        </div>

        {/* Interactive Lot Inspector */}
        <EditorialReveal>
          <section className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-ink pb-5">
              <div className="space-y-1">
                <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-petrol">
                  <FlaskConical className="h-3.5 w-3.5" />
                  Analytical Lot Inspector · Synthetic Demo
                </p>
                <h2 className="font-serif text-3xl sm:text-[38px] leading-tight text-ink">
                  Inspect chromatographic &amp; mass-spec packets
                </h2>
              </div>
              <div className="flex flex-wrap gap-2">
                {lots.map((lot) => (
                  <button
                    key={lot.id}
                    type="button"
                    onClick={() => setActiveLotId(lot.id)}
                    className={`px-3 py-1.5 text-[12px] font-mono border rounded-[2px] transition-colors cursor-pointer ${
                      activeLot?.id === lot.id
                        ? 'bg-ink text-on-ink border-ink'
                        : 'bg-surface text-secondary border-hairline-strong hover:border-ink hover:text-ink'
                    }`}
                  >
                    {lot.lotNumber}
                  </button>
                ))}
              </div>
            </div>

            {activeLot && (
              <div className="bg-surface border border-hairline-strong rounded-[2px] p-6 sm:p-10 space-y-10">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-8 border-b border-hairline">
                  <div className="lg:col-span-5 space-y-2">
                    <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-review">
                      Synthetic Demo · {activeLot.verificationStatus}
                    </p>
                    <h3 className="font-serif text-[36px] leading-tight text-ink tabular-nums">
                      {activeLot.lotNumber}
                    </h3>
                    <p className="text-[12px] text-secondary">
                      Compound:{' '}
                      <Link
                        href={`/compounds/${activeLot.compoundSlug}`}
                        className="font-mono text-ink border-b border-hairline-strong hover:border-petrol hover:text-petrol"
                      >
                        {activeLot.compoundSlug}
                      </Link>
                      {' · '}
                      Supplier: {activeSupplier?.name ?? activeLot.supplierId}
                    </p>
                  </div>

                  <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-6 text-[12px] border-t lg:border-t-0 lg:border-l border-hairline pt-6 lg:pt-0 lg:pl-8">
                    <div>
                      <span className="text-muted block mb-1">RP-HPLC Purity</span>
                      <span className="font-mono text-[20px] text-ink font-medium tabular-nums">
                        {activeLot.hplcPurityPercent !== null
                          ? `${activeLot.hplcPurityPercent.toFixed(2)}%`
                          : 'Pending'}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted block mb-1">ESI-MS Observed</span>
                      <span className="font-mono text-[20px] text-ink font-medium tabular-nums">
                        {activeLot.esiMsObservedDa
                          ? `${activeLot.esiMsObservedDa.toFixed(2)}`
                          : '—'}
                      </span>
                      <span className="text-[11px] text-muted ml-1">Da</span>
                    </div>
                    <div>
                      <span className="text-muted block mb-1">Moisture (KF)</span>
                      <span className="font-mono text-[20px] text-ink font-medium tabular-nums">
                        {activeLot.waterContentPercent !== null
                          ? `${activeLot.waterContentPercent}%`
                          : 'Missing'}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted block mb-1">Residual TFA</span>
                      <span className="font-mono text-[20px] text-ink font-medium tabular-nums">
                        {activeLot.tfaContentPercent !== null
                          ? `${activeLot.tfaContentPercent}%`
                          : 'Missing'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <HplcChart data={activeLot.chromatogram} lotNumber={activeLot.lotNumber} />
                  <MassSpecChart
                    data={activeLot.massSpectrum}
                    theoreticalDa={activeLot.esiMsTheoreticalDa}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6 border-t border-hairline">
                  <div className="space-y-3 text-[12px]">
                    <h4 className="inline-flex items-center gap-1.5 font-semibold text-ink">
                      <FileCheck2 className="h-3.5 w-3.5 text-petrol" />
                      Document Integrity Checksum (Simulated)
                    </h4>
                    <p className="font-mono text-secondary break-all bg-mineral border border-hairline rounded-[2px] p-3.5">
                      SHA-256: {activeLot.sha256Digest}
                    </p>
                    <p className="text-secondary leading-relaxed">
                      Salt Form: {activeLot.saltForm} · Appearance: {activeLot.appearance} · Endotoxin: {activeLot.endotoxinEuPerMg}
                    </p>
                  </div>

                  <div className="space-y-3 text-[12px]">
                    <h4 className="font-semibold text-ink">Document Version History</h4>
                    <div className="divide-y divide-hairline border border-hairline rounded-[2px] bg-paper">
                      {activeLot.documentHistory.map((h) => (
                        <div key={h.version} className="p-3.5 flex justify-between gap-4">
                          <div>
                            <span className="font-mono font-medium text-ink">
                              {h.version}
                            </span>{' '}
                            <span className="text-secondary">— {h.action}</span>
                          </div>
                          <span className="font-mono text-muted whitespace-nowrap tabular-nums">
                            {h.date}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </section>
        </EditorialReveal>

        {/* Supplier Directory */}
        <EditorialReveal>
          <section className="space-y-8">
            <div className="border-b border-hairline-strong pb-4 space-y-1">
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-muted">
                Illustrative Directory · Non-Genuine Entities
              </p>
              <h2 className="font-serif text-3xl sm:text-[38px] leading-tight text-ink">
                Synthetic Demo Supplier Registry
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {suppliers.map((sup) => (
                <div
                  key={sup.id}
                  className="bg-surface border border-hairline-strong rounded-[2px] p-7 space-y-5 flex flex-col justify-between"
                >
                  <div className="space-y-2.5">
                    <p className="font-mono text-[11px] text-muted">
                      {sup.code} · {sup.city}, {sup.country}
                    </p>
                    <h3 className="font-serif text-[25px] leading-snug text-ink">
                      {sup.name}
                    </h3>
                    <p className="text-[12px] font-medium text-petrol">
                      Synthetic Demo · {sup.auditStatus}
                    </p>
                    <ul className="pt-2 space-y-1.5 text-[12px] text-secondary border-t border-hairline">
                      {sup.accreditations.map((a) => (
                        <li key={a}>— {a}</li>
                      ))}
                    </ul>
                  </div>
                  <p className="text-[12px] text-muted pt-3 border-t border-hairline">
                    Last Demo Audit:{' '}
                    <span className="font-mono text-ink tabular-nums">
                      {sup.lastAuditDate}
                    </span>
                  </p>
                </div>
              ))}
            </div>
          </section>
        </EditorialReveal>
      </div>
    </div>
  );
}
