'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Info } from 'lucide-react';
import { EligibilityText } from './ComplianceChip';
import { EditorialReveal, HairlineRule } from './MotionPrimitives';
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
    <div className="bg-paper min-h-screen text-primary">
      {/* Calm Light Procurement Workspace Opening */}
      <section
        data-header-surface="light"
        className="bg-paper border-b border-hairline pt-12 pb-12 lg:pt-16 lg:pb-14"
      >
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <EditorialReveal className="max-w-3xl space-y-4">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-petrol">
              Institutional Procurement Workspace
            </p>
            <h1 className="font-serif text-[clamp(2.35rem,4.4vw,3.9rem)] leading-[1.06] tracking-[-0.025em] text-ink [text-wrap:balance]">
              Eligibility-gated RFQ &amp;{' '}
              <em className="italic text-petrol">shipments.</em>
            </h1>
            <p className="text-[15px] sm:text-[16px] leading-[1.68] text-secondary">
              Every request for quotation is independently re-evaluated on the server
              against jurisdiction approval state, emergency holds, document expiry, and
              verified institutional credentials. Client-side UI states are never trusted.
            </p>
            {globalEmergencyHold && (
              <p className="text-[13px] font-medium text-blocked pt-1">
                ■ Emergency global compliance hold is active — all new RFQs will be
                rejected server-side.
              </p>
            )}
          </EditorialReveal>
          <HairlineRule className="mt-10" />
        </div>
      </section>

      <div
        data-header-surface="light"
        className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-14 space-y-14"
      >
        <div className="bg-mineral border border-hairline-strong rounded-[2px] p-4 flex items-start gap-3 text-[12px] text-secondary">
          <Info className="h-4 w-4 text-petrol shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong className="text-ink">Demo Persistence Mode:</strong> RFQ evaluation
            runs through real server-side compliance gates and persists to the local
            demonstration store (
            <code className="font-mono text-ink">/data/kallisto-store.json</code>, with
            in-memory fallback). No commercial orders, payments, or shipments are executed
            from this environment.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* RFQ Builder */}
          <section className="lg:col-span-6 space-y-6">
            <div className="border-b border-ink pb-4 space-y-1">
              <h2 className="font-serif text-[32px] leading-tight text-ink">
                Submit Institutional RFQ
              </h2>
              <p className="text-[12px] text-secondary">
                Active session:{' '}
                <span className="font-medium text-ink">{session.actorLabel}</span> (
                <span className="font-mono">{session.role}</span>)
              </p>
            </div>

            {!session.authenticated && (
              <div className="border border-review/30 bg-review-bg rounded-[2px] p-4 text-[12px] text-review space-y-2">
                <p>
                  You are browsing as a public visitor. Activate a scoped demo institution
                  session or submit an institutional application before testing RFQ
                  compliance checks.
                </p>
                <Link
                  href="/access"
                  className="inline-block font-semibold underline underline-offset-4"
                >
                  Go to Institutional Access →
                </Link>
              </div>
            )}

            {feedback && (
              <div
                className={`border rounded-[2px] p-4 text-[12px] space-y-2 ${
                  feedback.type === 'ok'
                    ? 'border-verified/30 bg-verified-bg text-verified'
                    : 'border-blocked/30 bg-blocked-bg text-blocked'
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

            <form
              onSubmit={submitRfq}
              className="space-y-5 bg-surface border border-hairline-strong rounded-[2px] p-6 sm:p-8"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="rfq-compound" className="block text-[12px] font-medium text-ink">
                    Research Material
                  </label>
                  <select
                    id="rfq-compound"
                    value={compoundSlug}
                    onChange={(e) => setCompoundSlug(e.target.value)}
                    className="w-full h-11 px-3 border border-hairline-strong rounded-[2px] text-[13px] bg-paper text-ink focus:outline-none focus:border-petrol"
                  >
                    {compounds.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.name} ({c.code})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="rfq-jur" className="block text-[12px] font-medium text-ink">
                    Target Jurisdiction
                  </label>
                  <select
                    id="rfq-jur"
                    value={jurisdiction}
                    onChange={(e) => setJurisdiction(e.target.value as JurisdictionCode)}
                    className="w-full h-11 px-3 border border-hairline-strong rounded-[2px] text-[13px] bg-paper text-ink focus:outline-none focus:border-petrol"
                  >
                    <option value="EU">EU</option>
                    <option value="UK">UK</option>
                    <option value="US">US</option>
                    <option value="IN">IN (CDSCO)</option>
                  </select>
                </div>
              </div>

              {activeRow && (
                <div className="bg-mineral border border-hairline rounded-[2px] p-4 space-y-1.5 text-[12px]">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-secondary">Current Jurisdiction State</span>
                    <EligibilityText state={activeRow.state} />
                  </div>
                  <p className="text-secondary">Legal basis: {activeRow.legalBasis}</p>
                </div>
              )}

              <div className="space-y-1.5">
                <label htmlFor="rfq-qty" className="block text-[12px] font-medium text-ink">
                  Quantity (mg — analytical reference scale)
                </label>
                <input
                  id="rfq-qty"
                  type="number"
                  min={1}
                  max={10000}
                  value={quantityMg}
                  onChange={(e) => setQuantityMg(Number(e.target.value))}
                  className="w-full h-11 px-3.5 bg-paper border border-hairline-strong rounded-[2px] text-[13px] font-mono text-ink tabular-nums focus:outline-none focus:border-petrol"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="rfq-use" className="block text-[12px] font-medium text-ink">
                  Non-Clinical Intended-Use Statement
                </label>
                <textarea
                  id="rfq-use"
                  rows={3}
                  required
                  value={intendedUse}
                  onChange={(e) => setIntendedUse(e.target.value)}
                  className="w-full p-3.5 bg-paper border border-hairline-strong rounded-[2px] text-[13px] text-ink focus:outline-none focus:border-petrol"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-3 bg-ink text-on-ink rounded-[2px] text-[13px] font-medium hover:bg-petrol disabled:opacity-50 transition-colors cursor-pointer"
              >
                {submitting ? 'Verifying Server Gate…' : 'Verify & Submit RFQ'}
              </button>
            </form>
          </section>

          {/* RFQ History */}
          <section className="lg:col-span-6 space-y-6">
            <div className="border-b border-hairline-strong pb-4">
              <h2 className="font-serif text-[32px] leading-tight text-ink">
                RFQ Ledger
              </h2>
              <p className="text-[12px] text-secondary mt-1">
                Historical and submitted institutional requests (tenant-scoped).
              </p>
            </div>

            {rfqs.length === 0 ? (
              <p className="text-[14px] text-secondary py-8 border border-hairline-strong rounded-[2px] bg-surface p-6">
                No RFQ records found for this scope.
              </p>
            ) : (
              <div className="divide-y divide-hairline border border-hairline-strong rounded-[2px] bg-surface">
                {rfqs.map((r) => (
                  <div key={r.id} className="p-5 space-y-2 text-[12px]">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="font-mono text-[14px] font-medium text-ink tabular-nums">
                        {r.referenceCode}
                      </span>
                      <span className="font-mono text-secondary">
                        {r.status} · {r.jurisdiction}
                      </span>
                    </div>
                    <p className="text-ink font-medium">{r.institutionName}</p>
                    <p className="text-secondary">
                      Items:{' '}
                      {r.items
                        .map((i) => `${i.compoundSlug} (${i.quantityMg} mg)`)
                        .join(', ')}
                    </p>
                    <p className="text-muted">{r.complianceSnapshot}</p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Purchase Orders & Shipment Milestones */}
        <section className="space-y-6 border-t border-hairline-strong pt-14">
          <div className="border-b border-hairline pb-4">
            <h2 className="font-serif text-[32px] leading-tight text-ink">
              Purchase Orders &amp; Cold-Chain Milestones
            </h2>
            <p className="text-[12px] text-secondary mt-1">
              Synthetic demo historical record illustrating post-approval traceability
              milestones.
            </p>
          </div>

          <div className="space-y-6">
            {initialPos.map((po) => (
              <div
                key={po.id}
                className="bg-surface border border-hairline-strong rounded-[2px] p-6 sm:p-8 space-y-6"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-hairline pb-4">
                  <div>
                    <p className="font-mono text-[15px] font-semibold text-ink tabular-nums">
                      {po.poNumber}
                    </p>
                    <p className="text-[12px] text-secondary">
                      {po.institutionName} · {po.compoundSlug} · Lot {po.lotNumber}
                    </p>
                  </div>
                  <span className="font-mono text-[12px] text-ink tabular-nums">
                    {po.quantityMg} mg · ${po.totalUsd.toLocaleString()} (Synthetic Demo)
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {po.milestones.map((m) => (
                    <div key={m.label} className="space-y-1 text-[12px]">
                      <p
                        className={`font-medium ${
                          m.completed ? 'text-verified' : 'text-muted'
                        }`}
                      >
                        {m.completed ? '●' : '○'} {m.label}
                      </p>
                      <p className="font-mono text-muted tabular-nums">{m.date}</p>
                      <p className="text-secondary">{m.note}</p>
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
