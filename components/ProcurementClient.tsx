'use client';

import { useState } from 'react';
import Link from 'next/link';
import { EligibilityText } from './ComplianceChip';
import type {
  Compound,
  EligibilityDecision,
  JurisdictionCode,
  JurisdictionEligibility,
  PurchaseOrder,
  RfqRecord,
  SessionInfo,
} from '@/lib/domain/types';

export function ProcurementClient({
  compounds,
  eligibilityMatrix,
  initialRfqs,
  initialPos,
  globalEmergencyHold,
  session,
  defaultCompoundSlug,
}: {
  compounds: Compound[];
  eligibilityMatrix: JurisdictionEligibility[];
  initialRfqs: RfqRecord[];
  initialPos: PurchaseOrder[];
  globalEmergencyHold: boolean;
  session: SessionInfo;
  defaultCompoundSlug?: string;
}) {
  const [rfqs, setRfqs] = useState(initialRfqs);
  const [compoundSlug, setCompoundSlug] = useState(
    defaultCompoundSlug && compounds.some((c) => c.slug === defaultCompoundSlug)
      ? defaultCompoundSlug
      : 'bpc-157'
  );
  const [jurisdiction, setJurisdiction] = useState<JurisdictionCode>('EU');
  const [quantityMg, setQuantityMg] = useState(25);
  const [intendedUse, setIntendedUse] = useState(
    'Non-clinical LC-MS analytical retention calibration in accredited laboratory.'
  );
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'ok' | 'blocked';
    title: string;
    reasons: string[];
  } | null>(null);

  const activeRow = eligibilityMatrix.find(
    (e) => e.compoundSlug === compoundSlug && e.jurisdiction === jurisdiction
  );

  const submitRfq = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/procurement/rfq', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'KallistoMolecular',
        },
        body: JSON.stringify({
          compoundSlug,
          jurisdiction,
          quantityMg: Number(quantityMg),
          intendedUseStatement: intendedUse,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        const decision = data.decision as EligibilityDecision | undefined;
        setFeedback({
          type: 'blocked',
          title: data.error ?? 'Blocked by server-side compliance gate.',
          reasons: decision?.reasons ?? [],
        });
      } else {
        setRfqs((prev) => [data.rfq, ...prev]);
        setFeedback({
          type: 'ok',
          title: `Eligible RFQ ${data.rfq.referenceCode} recorded.`,
          reasons: [data.rfq.complianceSnapshot],
        });
      }
    } catch {
      setFeedback({
        type: 'blocked',
        title: 'Network error contacting compliance gate.',
        reasons: [],
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white min-h-screen">
      <section className="bg-[#06080d] text-white border-b border-[#1b2434] py-16">
        <div className="mx-auto max-w-[1360px] px-6 md:px-10 space-y-4">
          <p className="text-xs font-medium tracking-wide text-[#22d3ee]">
            Institutional Procurement Workspace
          </p>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-medium tracking-tight">
            Eligibility-gated RFQ &amp; shipments.
          </h1>
          <p className="text-base text-slate-300 max-w-2xl leading-relaxed">
            Every request for quotation is independently re-evaluated on the server against jurisdiction approval state, emergency holds, document expiry, and verified institutional credentials. Client-side UI states are never trusted.
          </p>
          {globalEmergencyHold && (
            <p className="text-sm font-medium text-rose-300 pt-2">
              ■ Emergency global compliance hold is active — all new RFQs will be rejected server-side.
            </p>
          )}
        </div>
      </section>

      <div className="mx-auto max-w-[1360px] px-6 md:px-10 py-14 space-y-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* RFQ Builder */}
          <section className="lg:col-span-6 space-y-6">
            <div className="border-b border-[#e1e6ed] pb-4 space-y-1">
              <h2 className="font-display text-3xl text-[#06080d]">
                Submit Institutional RFQ
              </h2>
              <p className="text-xs text-slate-600">
                Active session:{' '}
                <span className="font-medium text-[#06080d]">{session.actorLabel}</span>{' '}
                ({session.role})
              </p>
            </div>

            {!session.authenticated && (
              <div className="border border-amber-300 bg-amber-50 p-4 text-xs text-amber-900 space-y-2">
                <p>
                  You are browsing as a public visitor. Activate a scoped demo institution session or submit an institutional application before testing RFQ compliance checks.
                </p>
                <Link href="/access" className="inline-block font-semibold underline">
                  Go to Institutional Access →
                </Link>
              </div>
            )}

            {feedback && (
              <div
                className={`border p-4 text-xs space-y-2 ${
                  feedback.type === 'ok'
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
                    : 'border-rose-300 bg-rose-50 text-rose-950'
                }`}
              >
                <p className="font-semibold">{feedback.title}</p>
                {feedback.reasons.length > 0 && (
                  <ul className="space-y-1">
                    {feedback.reasons.map((r) => (
                      <li key={r}>— {r}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            <form onSubmit={submitRfq} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="rfq-compound" className="block text-xs font-medium text-[#06080d]">
                    Research Material
                  </label>
                  <select
                    id="rfq-compound"
                    value={compoundSlug}
                    onChange={(e) => setCompoundSlug(e.target.value)}
                    className="w-full h-11 px-3 border border-[#cbd5e1] text-sm bg-white focus:outline-none focus:border-[#0ea5b7]"
                  >
                    {compounds.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.name} ({c.code})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="rfq-jur" className="block text-xs font-medium text-[#06080d]">
                    Target Jurisdiction
                  </label>
                  <select
                    id="rfq-jur"
                    value={jurisdiction}
                    onChange={(e) => setJurisdiction(e.target.value as JurisdictionCode)}
                    className="w-full h-11 px-3 border border-[#cbd5e1] text-sm bg-white focus:outline-none focus:border-[#0ea5b7]"
                  >
                    <option value="EU">EU</option>
                    <option value="UK">UK</option>
                    <option value="US">US</option>
                    <option value="IN">IN (CDSCO)</option>
                  </select>
                </div>
              </div>

              {activeRow && (
                <div className="bg-[#f5f7f9] border border-[#e1e6ed] p-4 space-y-1.5 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-slate-600">Current Jurisdiction State</span>
                    <EligibilityText state={activeRow.state} />
                  </div>
                  <p className="text-slate-600">Legal basis: {activeRow.legalBasis}</p>
                </div>
              )}

              <div className="space-y-1.5">
                <label htmlFor="rfq-qty" className="block text-xs font-medium text-[#06080d]">
                  Quantity (mg — analytical reference scale)
                </label>
                <input
                  id="rfq-qty"
                  type="number"
                  min={1}
                  max={10000}
                  value={quantityMg}
                  onChange={(e) => setQuantityMg(Number(e.target.value))}
                  className="w-full h-11 px-3.5 border border-[#cbd5e1] text-sm font-mono-data focus:outline-none focus:border-[#0ea5b7]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="rfq-use" className="block text-xs font-medium text-[#06080d]">
                  Non-Clinical Intended-Use Statement
                </label>
                <textarea
                  id="rfq-use"
                  rows={3}
                  required
                  value={intendedUse}
                  onChange={(e) => setIntendedUse(e.target.value)}
                  className="w-full p-3.5 border border-[#cbd5e1] text-sm focus:outline-none focus:border-[#0ea5b7]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-3 bg-[#06080d] text-white text-sm font-medium hover:bg-[#1b2434] disabled:opacity-50 transition-colors"
              >
                {submitting ? 'Verifying Server Gate…' : 'Verify & Submit RFQ'}
              </button>
            </form>
          </section>

          {/* RFQ History */}
          <section className="lg:col-span-6 space-y-6">
            <div className="border-b border-[#e1e6ed] pb-4">
              <h2 className="font-display text-3xl text-[#06080d]">
                RFQ Ledger
              </h2>
              <p className="text-xs text-slate-600 mt-1">
                Historical and submitted institutional requests (tenant-scoped).
              </p>
            </div>

            {rfqs.length === 0 ? (
              <p className="text-sm text-slate-600 py-8">No RFQ records found for this scope.</p>
            ) : (
              <div className="divide-y divide-[#e1e6ed] border border-[#e1e6ed]">
                {rfqs.map((r) => (
                  <div key={r.id} className="p-5 space-y-2 text-xs">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="font-mono-data text-sm font-medium text-[#06080d]">
                        {r.referenceCode}
                      </span>
                      <span className="font-mono-data text-slate-600">
                        {r.status} · {r.jurisdiction}
                      </span>
                    </div>
                    <p className="text-slate-700">{r.institutionName}</p>
                    <p className="text-slate-600">
                      Items: {r.items.map((i) => `${i.compoundSlug} (${i.quantityMg} mg)`).join(', ')}
                    </p>
                    <p className="text-slate-500">{r.complianceSnapshot}</p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Purchase Orders & Shipment Milestones */}
        <section className="space-y-6 border-t border-[#e1e6ed] pt-14">
          <div className="border-b border-[#e1e6ed] pb-4">
            <h2 className="font-display text-3xl text-[#06080d]">
              Purchase Orders &amp; Cold-Chain Milestones
            </h2>
            <p className="text-xs text-slate-600 mt-1">
              Synthetic demo historical record illustrating post-approval traceability milestones.
            </p>
          </div>

          <div className="space-y-6">
            {initialPos.map((po) => (
              <div key={po.id} className="border border-[#e1e6ed] p-6 space-y-6">
                <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#e1e6ed] pb-4">
                  <div>
                    <p className="font-mono-data text-base font-semibold text-[#06080d]">
                      {po.poNumber}
                    </p>
                    <p className="text-xs text-slate-600">
                      {po.institutionName} · {po.compoundSlug} · Lot {po.lotNumber}
                    </p>
                  </div>
                  <span className="font-mono-data text-xs text-slate-700">
                    {po.quantityMg} mg · ${po.totalUsd.toLocaleString()} (Synthetic Demo)
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {po.milestones.map((m) => (
                    <div key={m.label} className="space-y-1 text-xs">
                      <p className={`font-medium ${m.completed ? 'text-emerald-700' : 'text-slate-500'}`}>
                        {m.completed ? '●' : '○'} {m.label}
                      </p>
                      <p className="font-mono-data text-slate-500">{m.date}</p>
                      <p className="text-slate-600">{m.note}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
