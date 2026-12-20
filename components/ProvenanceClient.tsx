'use client';

import { useState } from 'react';
import Link from 'next/link';
import { FileCheck2, FlaskConical, ShieldAlert } from 'lucide-react';
import { HplcChart, MassSpecChart } from './AnalyticalCharts';
import { PageHero } from './PageHero';
import { Reveal } from './Reveal';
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
    <div className="bg-[#faf9f6] min-h-screen text-[#161d27]">
      <PageHero
        eyebrow="Quality & Provenance Centre"
        title="Batch traceability & analytical packets."
        description="Illustrative analytical dossiers showing supplier qualification, RP-HPLC UV-214 nm purity traces, ESI-MS charge-state envelopes, counter-ion TFA tracking, and SHA-256 document history. Every record shown below is transparently marked Synthetic Demo."
      >
        <div className="pt-2 flex flex-wrap gap-x-6 gap-y-2 text-xs text-[#b7c2d0] font-mono-data">
          <span>{lots.length} Synthetic Demo Lots</span>
          <span>{suppliers.length} Placeholder Supplier Entities</span>
          <span>Not genuine release COAs</span>
        </div>
      </PageHero>

      <div className="mx-auto max-w-[1360px] px-6 md:px-10 py-16 space-y-20">
        {/* Explicit Non-Genuine Banner */}
        <div className="bg-[#f2f0eb] border border-[#c8c1b4] p-6 flex items-start gap-4 text-sm text-[#161d27]">
          <ShieldAlert className="h-5 w-5 text-[#8a560f] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-semibold text-[#08101c]">
              Synthetic Demonstration Records — Not Genuine Certificates of Analysis
            </p>
            <p className="text-[13px] text-[#3f4856] leading-relaxed max-w-[82ch]">
              All supplier entities, lot identifiers, HPLC chromatograms, mass spectra, endotoxin values, and SHA-256 digests in this portal are illustrative synthetic demo records generated from theoretical molecular weights. They are provided solely to demonstrate provenance documentation structure and must not be relied upon as commercial release certificates.
            </p>
          </div>
        </div>

        {/* Interactive Lot Inspector */}
        <Reveal>
          <section className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#08101c] pb-5">
              <div className="space-y-1">
                <p className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.08em] text-[#0e6f75]">
                  <FlaskConical className="h-3.5 w-3.5" />
                  Analytical Lot Inspector · Synthetic Demo
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#08101c]">
                  Inspect chromatographic &amp; mass-spec packets
                </h2>
              </div>
              <div className="flex flex-wrap gap-2">
                {lots.map((lot) => (
                  <button
                    key={lot.id}
                    type="button"
                    onClick={() => setActiveLotId(lot.id)}
                    className={`px-3 py-1.5 text-xs font-mono-data border transition-colors ${
                      activeLot?.id === lot.id
                        ? 'bg-[#08101c] text-[#f5f3ee] border-[#08101c]'
                        : 'bg-[#faf9f6] text-[#252c36] border-[#c8c1b4] hover:border-[#08101c]'
                    }`}
                  >
                    {lot.lotNumber}
                  </button>
                ))}
              </div>
            </div>

            {activeLot && (
              <div className="bg-white border border-[#ded9cf] p-6 sm:p-10 space-y-10">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-8 border-b border-[#ded9cf]">
                  <div className="lg:col-span-5 space-y-2">
                    <p className="font-mono-data text-[11px] uppercase tracking-[0.06em] text-[#8a560f]">
                      Synthetic Demo · {activeLot.verificationStatus}
                    </p>
                    <h3 className="font-display text-4xl font-medium text-[#08101c]">
                      {activeLot.lotNumber}
                    </h3>
                    <p className="text-xs text-[#4f5866]">
                      Compound:{' '}
                      <Link
                        href={`/compounds/${activeLot.compoundSlug}`}
                        className="font-mono-data text-[#08101c] border-b border-[#c8c1b4] hover:border-[#0e6f75] hover:text-[#0e6f75]"
                      >
                        {activeLot.compoundSlug}
                      </Link>
                      {' · '}
                      Supplier: {activeSupplier?.name ?? activeLot.supplierId}
                    </p>
                  </div>

                  <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-6 text-xs border-t lg:border-t-0 lg:border-l border-[#ded9cf] pt-6 lg:pt-0 lg:pl-8">
                    <div>
                      <span className="text-[#525c6b] block mb-1">RP-HPLC Purity</span>
                      <span className="font-mono-data text-xl text-[#08101c] font-medium">
                        {activeLot.hplcPurityPercent !== null
                          ? `${activeLot.hplcPurityPercent.toFixed(2)}%`
                          : 'Pending'}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#525c6b] block mb-1">ESI-MS Observed</span>
                      <span className="font-mono-data text-xl text-[#08101c] font-medium">
                        {activeLot.esiMsObservedDa
                          ? `${activeLot.esiMsObservedDa.toFixed(2)}`
                          : '—'}
                      </span>
                      <span className="text-[11px] text-[#525c6b] ml-1">Da</span>
                    </div>
                    <div>
                      <span className="text-[#525c6b] block mb-1">Moisture (KF)</span>
                      <span className="font-mono-data text-xl text-[#08101c] font-medium">
                        {activeLot.waterContentPercent !== null
                          ? `${activeLot.waterContentPercent}%`
                          : 'Missing'}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#525c6b] block mb-1">Residual TFA</span>
                      <span className="font-mono-data text-xl text-[#08101c] font-medium">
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

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6 border-t border-[#ded9cf]">
                  <div className="space-y-3 text-xs">
                    <h4 className="inline-flex items-center gap-1.5 font-semibold text-[#08101c]">
                      <FileCheck2 className="h-3.5 w-3.5 text-[#0e6f75]" />
                      Document Integrity Checksum (Simulated)
                    </h4>
                    <p className="font-mono-data text-[#3f4856] break-all bg-[#f2f0eb] border border-[#ded9cf] p-3.5">
                      SHA-256: {activeLot.sha256Digest}
                    </p>
                    <p className="text-[#4f5866] leading-relaxed">
                      Salt Form: {activeLot.saltForm} · Appearance: {activeLot.appearance} · Endotoxin: {activeLot.endotoxinEuPerMg}
                    </p>
                  </div>

                  <div className="space-y-3 text-xs">
                    <h4 className="font-semibold text-[#08101c]">
                      Document Version History
                    </h4>
                    <div className="divide-y divide-[#ded9cf] border border-[#ded9cf] bg-[#faf9f6]">
                      {activeLot.documentHistory.map((h) => (
                        <div key={h.version} className="p-3.5 flex justify-between gap-4">
                          <div>
                            <span className="font-mono-data font-medium text-[#08101c]">
                              {h.version}
                            </span>{' '}
                            <span className="text-[#3f4856]">— {h.action}</span>
                          </div>
                          <span className="font-mono-data text-[#525c6b] whitespace-nowrap">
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
        </Reveal>

        {/* Supplier Directory */}
        <Reveal>
          <section className="space-y-8">
            <div className="border-b border-[#c8c1b4] pb-4 space-y-1">
              <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#525c6b]">
                Illustrative Directory · Non-Genuine Entities
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#08101c]">
                Synthetic Demo Supplier Registry
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {suppliers.map((sup) => (
                <div
                  key={sup.id}
                  className="bg-white border border-[#ded9cf] p-7 space-y-5 flex flex-col justify-between"
                >
                  <div className="space-y-2.5">
                    <p className="font-mono-data text-xs text-[#525c6b]">
                      {sup.code} · {sup.city}, {sup.country}
                    </p>
                    <h3 className="font-display text-2xl font-medium text-[#08101c]">
                      {sup.name}
                    </h3>
                    <p className="text-xs font-medium text-[#0e6f75]">
                      Synthetic Demo · {sup.auditStatus}
                    </p>
                    <ul className="pt-2 space-y-1.5 text-xs text-[#3f4856] border-t border-[#ded9cf]">
                      {sup.accreditations.map((a) => (
                        <li key={a}>— {a}</li>
                      ))}
                    </ul>
                  </div>
                  <p className="text-xs text-[#525c6b] pt-3 border-t border-[#ded9cf]">
                    Last Demo Audit: <span className="font-mono-data text-[#08101c]">{sup.lastAuditDate}</span>
                  </p>
                </div>
              ))}
            </div>
          </section>
        </Reveal>
      </div>
    </div>
  );
}
