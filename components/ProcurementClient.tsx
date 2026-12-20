'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Info } from 'lucide-react';
import { EligibilityText } from './ComplianceChip';
import { PageHero } from './PageHero';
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
    <div className="bg-[#faf9f6] min-h-screen text-[#161d27]">
      <PageHero
        eyebrow="Institutional Procurement Workspace"
        title="Eligibility-gated RFQ & shipments."
        description="Every request for quotation is independently re-evaluated on the server against jurisdiction approval state, emergency holds, document expiry, and verified institutional credentials. Client-side UI states are never trusted."
      >
        {globalEmergencyHold && (
          <p className="text-sm font-medium text-[#f09aa5] pt-2">
            ■ Emergency global compliance hold is active — all new RFQs will be rejected server-side.
          </p>
        )}
      </PageHero>

      <div className="mx-auto max-w-[1360px] px-6 md:px-10 py-14 space-y-14">
        <div className="bg-[#f2f0eb] border border-[#c8c1b4] p-4 flex items-start gap-3 text-xs text-[#252c36]">
          <Info className="h-4 w-4 text-[#0e6f75] shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong>Demo Persistence Mode:</strong> RFQ evaluation runs through real server-side compliance gates and persists to the local demonstration store (<code className="font-mono-data">/data/kallisto-store.json</code>, with in-memory fallback). No commercial orders, payments, or shipments are executed from this environment.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* RFQ Builder */}
          <section className="lg:col-span-6 space-y-6">
            <div className="border-b border-[#08101c] pb-4 space-y-1">
              <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#08101c]">
                Submit Institutional RFQ
              </h2>
              <p className="text-xs text-[#4f5866]">
                Active session:{' '}
                <span className="font-medium text-[#08101c]">{session.actorLabel}</span>{' '}
                (<span className="font-mono-data">{session.role}</span>)
              </p>
            </div>

            {!session.authenticated && (
              <div className="border border-[#8a560f]/40 bg-[#fbf5eb] p-4 text-xs text-[#69400a] space-y-2">
                <p>
                  You are browsing as a public visitor. Activate a scoped demo institution session or submit an institutional application before testing RFQ compliance checks.
                </p>
                <Link href="/access" className="inline-block font-semibold underline underline-offset-4">
                  Go to Institutional Access →
                </Link>
              </div>
            )}

            {feedback && (
              <div
                className={`border p-4 text-xs space-y-2 ${
                  feedback.type === 'ok'
                    ? 'border-[#155e42]/40 bg-[#eef6f2] text-[#155e42]'
                    : 'border-[#8c2633]/40 bg-[#f9eff0] text-[#751d28]'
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

            <form onSubmit={submitRfq} className="space-y-5 bg-white border border-[#ded9cf] p-6 sm:p-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="rfq-compound" className="block text-xs font-medium text-[#08101c]">
                    Research Material
                  </label>
                  <select
                    id="rfq-compound"
                    value={compoundSlug}
                    onChange={(e) => setCompoundSlug(e.target.value)}
                    className="w-full h-11 px-3 border border-[#c8c1b4] text-sm bg-[#faf9f6] text-[#08101c] focus:outline-none focus:border-[#0e6f75]"
                  >
                    {compounds.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.name} ({c.code})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="rfq-jur" className="block text-xs font-medium text-[#08101c]">
                    Target Jurisdiction
                  </label>
                  <select
                    id="rfq-jur"
                    value={jurisdiction}
                    onChange={(e) => setJurisdiction(e.target.value as JurisdictionCode)}
                    className="w-full h-11 px-3 border border-[#c8c1b4] text-sm bg-[#faf9f6] text-[#08101c] focus:outline-none focus:border-[#0e6f75]"
                  >
                    <option value="EU">EU</option>
                    <option value="UK">UK</option>
                    <option value="US">US</option>
                    <option value="IN">IN (CDSCO)</option>
                  </select>
                </div>
              </div>

              {activeRow && (
                <div className="bg-[#f2f0eb] border border-[#ded9cf] p-4 space-y-1.5 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[#4f5866]">Current Jurisdiction State</span>
                    <EligibilityText state={activeRow.state} />
                  </div>
                  <p className="text-[#4f5866]">Legal basis: {activeRow.legalBasis}</p>
                </div>
              )}

              <div className="space-y-1.5">
                <label htmlFor="rfq-qty" className="block text-xs font-medium text-[#08101c]">
                  Quantity (mg — analytical reference scale)
                </label>
                <input
                  id="rfq-qty"
                  type="number"
                  min={1}
                  max={10000}
                  value={quantityMg}
                  onChange={(e) => setQuantityMg(Number(e.target.value))}
                  className="w-full h-11 px-3.5 bg-[#faf9f6] border border-[#c8c1b4] text-sm font-mono-data text-[#08101c] focus:outline-none focus:border-[#0e6f75]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="rfq-use" className="block text-xs font-medium text-[#08101c]">
                  Non-Clinical Intended-Use Statement
                </label>
                <textarea
                  id="rfq-use"
                  rows={3}
                  required
                  value={intendedUse}
                  onChange={(e) => setIntendedUse(e.target.value)}
                  className="w-full p-3.5 bg-[#faf9f6] border border-[#c8c1b4] text-sm text-[#08101c] focus:outline-none focus:border-[#0e6f75]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-3 bg-[#08101c] text-[#f5f3ee] text-sm font-medium hover:bg-[#0e6f75] disabled:opacity-50 transition-colors"
              >
                {submitting ? 'Verifying Server Gate…' : 'Verify & Submit RFQ'}
              </button>
            </form>
          </section>

          {/* RFQ History */}
          <section className="lg:col-span-6 space-y-6">
            <div className="border-b border-[#c8c1b4] pb-4">
              <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#08101c]">
                RFQ Ledger
              </h2>
              <p className="text-xs text-[#4f5866] mt-1">
                Historical and submitted institutional requests (tenant-scoped).
              </p>
            </div>

            {rfqs.length === 0 ? (
              <p className="text-sm text-[#4f5866] py-8 border border-[#ded9cf] bg-white p-6">
                No RFQ records found for this scope.
              </p>
            ) : (
              <div className="divide-y divide-[#ded9cf] border border-[#ded9cf] bg-white">
                {rfqs.map((r) => (
                  <div key={r.id} className="p-5 space-y-2 text-xs">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="font-mono-data text-sm font-medium text-[#08101c]">
                        {r.referenceCode}
                      </span>
                      <span className="font-mono-data text-[#4f5866]">
                        {r.status} · {r.jurisdiction}
                      </span>
                    </div>
                    <p className="text-[#252c36] font-medium">{r.institutionName}</p>
                    <p className="text-[#4f5866]">
                      Items: {r.items.map((i) => `${i.compoundSlug} (${i.quantityMg} mg)`).join(', ')}
                    </p>
                    <p className="text-[#525c6b]">{r.complianceSnapshot}</p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Purchase Orders & Shipment Milestones */}
        <section className="space-y-6 border-t border-[#c8c1b4] pt-14">
          <div className="border-b border-[#ded9cf] pb-4">
            <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#08101c]">
              Purchase Orders &amp; Cold-Chain Milestones
            </h2>
            <p className="text-xs text-[#4f5866] mt-1">
              Synthetic demo historical record illustrating post-approval traceability milestones.
            </p>
          </div>

          <div className="space-y-6">
            {initialPos.map((po) => (
              <div key={po.id} className="bg-white border border-[#ded9cf] p-6 sm:p-8 space-y-6">
                <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#ded9cf] pb-4">
                  <div>
                    <p className="font-mono-data text-base font-semibold text-[#08101c]">
                      {po.poNumber}
                    </p>
                    <p className="text-xs text-[#4f5866]">
                      {po.institutionName} · {po.compoundSlug} · Lot {po.lotNumber}
                    </p>
                  </div>
                  <span className="font-mono-data text-xs text-[#252c36]">
                    {po.quantityMg} mg · ${po.totalUsd.toLocaleString()} (Synthetic Demo)
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {po.milestones.map((m) => (
                    <div key={m.label} className="space-y-1 text-xs">
                      <p className={`font-medium ${m.completed ? 'text-[#155e42]' : 'text-[#525c6b]'}`}>
                        {m.completed ? '●' : '○'} {m.label}
                      </p>
                      <p className="font-mono-data text-[#525c6b]">{m.date}</p>
                      <p className="text-[#3f4856]">{m.note}</p>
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
