'use client';

import { useState } from 'react';
import Link from 'next/link';
import { HplcChart, MassSpecChart } from './AnalyticalCharts';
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
    <div className="bg-white min-h-screen">
      <section className="bg-[#06080d] text-white border-b border-[#1b2434] py-16">
        <div className="mx-auto max-w-[1360px] px-6 md:px-10 space-y-4">
          <p className="text-xs font-medium tracking-wide text-[#22d3ee]">
            Quality &amp; Provenance Centre
          </p>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-medium tracking-tight">
            Batch traceability &amp; analytical packets.
          </h1>
          <p className="text-base text-slate-300 max-w-2xl leading-relaxed">
            Every analytical dossier below is transparently labelled <strong>Synthetic Demo</strong> to demonstrate supplier qualification, RP-HPLC UV-214 nm purity traces, ESI-MS charge-state deconvolution, counter-ion TFA tracking, and SHA-256 document history without misrepresenting simulated records as genuine certificates.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-[1360px] px-6 md:px-10 py-14 space-y-16">
        {/* Explicit Non-Genuine Banner */}
        <div className="bg-[#f5f7f9] border border-[#cbd5e1] p-5 text-sm text-[#0d131d]">
          <strong className="font-semibold">Notice on Synthetic Demonstration Records: </strong>
          All supplier entities, lot identifiers, HPLC chromatograms, mass spectra, and SHA-256 digests shown in this view are illustrative synthetic demo records generated from theoretical molecular weights. They are not real Certificates of Analysis or commercial release documents.
        </div>

        {/* Interactive Lot Inspector */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#e1e6ed] pb-4">
            <div>
              <h2 className="font-display text-3xl text-[#06080d]">
                Analytical Lot Inspector
              </h2>
              <p className="text-xs text-slate-600 mt-1">
                Select a synthetic demonstration batch to examine simulated chromatographic and mass-spectrometric traces.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {lots.map((lot) => (
                <button
                  key={lot.id}
                  type="button"
                  onClick={() => setActiveLotId(lot.id)}
                  className={`px-3 py-1.5 text-xs font-mono-data border transition-colors ${
                    activeLot?.id === lot.id
                      ? 'bg-[#06080d] text-white border-[#06080d]'
                      : 'bg-white text-slate-700 border-[#cbd5e1] hover:border-[#06080d]'
                  }`}
                >
                  {lot.lotNumber}
                </button>
              ))}
            </div>
          </div>

          {activeLot && (
            <div className="border border-[#e1e6ed] p-6 sm:p-8 space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 pb-6 border-b border-[#e1e6ed]">
                <div className="md:col-span-5 space-y-1.5">
                  <p className="font-mono-data text-xs text-slate-500">
                    {activeLot.verificationStatus}
                  </p>
                  <h3 className="font-display text-3xl text-[#06080d]">
                    {activeLot.lotNumber}
                  </h3>
                  <p className="text-xs text-slate-600">
                    Compound:{' '}
                    <Link
                      href={`/compounds/${activeLot.compoundSlug}`}
                      className="font-mono-data underline hover:text-[#0ea5b7]"
                    >
                      {activeLot.compoundSlug}
                    </Link>
                    {' · '}
                    Supplier: {activeSupplier?.name ?? activeLot.supplierId}
                  </p>
                </div>

                <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                  <div>
                    <span className="text-slate-500 block">RP-HPLC Purity</span>
                    <span className="font-mono-data text-lg text-[#06080d]">
                      {activeLot.hplcPurityPercent !== null
                        ? `${activeLot.hplcPurityPercent.toFixed(2)}%`
                        : 'Pending'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">ESI-MS Observed</span>
                    <span className="font-mono-data text-lg text-[#06080d]">
                      {activeLot.esiMsObservedDa
                        ? `${activeLot.esiMsObservedDa.toFixed(2)}`
                        : '—'}
                    </span>
                    <span className="text-[11px] text-slate-500 ml-1">Da</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Moisture (KF)</span>
                    <span className="font-mono-data text-lg text-[#06080d]">
                      {activeLot.waterContentPercent !== null
                        ? `${activeLot.waterContentPercent}%`
                        : 'Missing'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Residual TFA</span>
                    <span className="font-mono-data text-lg text-[#06080d]">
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

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4 border-t border-[#e1e6ed]">
                <div className="space-y-2 text-xs">
                  <h4 className="font-semibold text-[#06080d]">
                    Document Integrity Checksum (Simulated)
                  </h4>
                  <p className="font-mono-data text-slate-600 break-all bg-[#f8fafc] border border-[#e1e6ed] p-3">
                    SHA-256: {activeLot.sha256Digest}
                  </p>
                  <p className="text-slate-500">
                    Salt Form: {activeLot.saltForm} · Appearance: {activeLot.appearance} · Endotoxin: {activeLot.endotoxinEuPerMg}
                  </p>
                </div>

                <div className="space-y-2 text-xs">
                  <h4 className="font-semibold text-[#06080d]">
                    Document Version History
                  </h4>
                  <div className="divide-y divide-[#e1e6ed] border border-[#e1e6ed]">
                    {activeLot.documentHistory.map((h) => (
                      <div key={h.version} className="p-3 flex justify-between gap-4">
                        <div>
                          <span className="font-mono-data font-medium text-[#06080d]">
                            {h.version}
                          </span>{' '}
                          <span className="text-slate-600">— {h.action}</span>
                        </div>
                        <span className="font-mono-data text-slate-500 whitespace-nowrap">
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

        {/* Supplier Directory */}
        <section className="space-y-6">
          <div className="border-b border-[#e1e6ed] pb-4">
            <h2 className="font-display text-3xl text-[#06080d]">
              Synthetic Demo Supplier Registry
            </h2>
            <p className="text-xs text-slate-600 mt-1">
              Illustrative manufacturing and analytical testing records — non-genuine placeholder entities.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {suppliers.map((sup) => (
              <div
                key={sup.id}
                className="border border-[#e1e6ed] p-6 space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <p className="font-mono-data text-xs text-slate-500">
                    {sup.code} · {sup.city}, {sup.country}
                  </p>
                  <h3 className="font-display text-2xl text-[#06080d]">
                    {sup.name}
                  </h3>
                  <p className="text-xs font-medium text-[#0ea5b7]">
                    {sup.auditStatus}
                  </p>
                  <ul className="pt-2 space-y-1 text-xs text-slate-600">
                    {sup.accreditations.map((a) => (
                      <li key={a}>— {a}</li>
                    ))}
                  </ul>
                </div>
                <p className="text-xs text-slate-500 pt-3 border-t border-[#e1e6ed]">
                  Last Demo Audit: <span className="font-mono-data">{sup.lastAuditDate}</span>
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
