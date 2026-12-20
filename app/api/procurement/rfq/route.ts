import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSessionFromRequest, verifyCsrfOrigin } from '@/lib/domain/auth';
import { getCompoundBySlug } from '@/lib/domain/compounds-data';
import { checkRateLimit, evaluateProcurementEligibility } from '@/lib/domain/compliance';
import { appendAudit, getEligibilityRecord, getStore, saveStore } from '@/lib/domain/store';
import type { RfqRecord } from '@/lib/domain/types';

const CreateRfqSchema = z.object({
  compoundSlug: z.string().min(1).max(60),
  jurisdiction: z.enum(['US', 'IN', 'UK', 'EU']),
  quantityMg: z.number().int().min(1).max(10000),
  intendedUseStatement: z.string().min(12).max(400),
});

export async function GET(req: Request) {
  const store = getStore();
  const session = getSessionFromRequest(req);
  const isAdmin = session?.role === 'platform_admin' || session?.role === 'compliance_reviewer';

  if (isAdmin) {
    return NextResponse.json({
      rfqs: store.rfqs,
      purchaseOrders: store.purchaseOrders,
      globalEmergencyHold: store.globalEmergencyHold,
    });
  }

  const instId = session?.institutionId;
  return NextResponse.json({
    rfqs: instId ? store.rfqs.filter((r) => r.institutionId === instId) : store.rfqs.filter((r) => r.isSyntheticDemo),
    purchaseOrders: instId
      ? store.purchaseOrders.filter((p) => p.institutionId === instId)
      : store.purchaseOrders.filter((p) => p.isSyntheticDemo),
    globalEmergencyHold: store.globalEmergencyHold,
  });
}

export async function POST(req: Request) {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json({ error: 'Cross-origin request rejected.' }, { status: 403 });
  }
  const session = getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json(
      { error: 'Please activate an institutional session or sign in before submitting an RFQ.' },
      { status: 401 }
    );
  }
  const rl = checkRateLimit(`rfq:${session.sub}`, 20, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: 'Rate limit exceeded. Please try again shortly.' }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 });
  }

  const parsed = CreateRfqSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Please provide valid quantity and non-clinical intended-use statement (min 12 chars).' },
      { status: 400 }
    );
  }

  const store = getStore();
  const compound = getCompoundBySlug(parsed.data.compoundSlug);
  const eligibility = getEligibilityRecord(store, parsed.data.compoundSlug, parsed.data.jurisdiction);
  const institution = session.institutionId
    ? store.institutions.find((i) => i.id === session.institutionId)
    : undefined;

  const decision = evaluateProcurementEligibility({
    compound,
    eligibility,
    institution,
    globalEmergencyHold: store.globalEmergencyHold,
  });

  if (!decision.allowed) {
    appendAudit(store, {
      actor: session.actorLabel,
      actorRole: session.role,
      action: 'RFQ_BLOCKED_SERVER_GATE',
      entityType: 'rfq',
      entityId: `${parsed.data.compoundSlug}:${parsed.data.jurisdiction}`,
      summary: `Blocked RFQ for ${parsed.data.compoundSlug}:${parsed.data.jurisdiction} — ${decision.reasons[0]}`,
    });
    saveStore(store);

    return NextResponse.json(
      {
        error: 'Procurement request blocked by server-side compliance gate.',
        decision,
      },
      { status: 403 }
    );
  }

  const now = new Date().toISOString();
  const rfq: RfqRecord = {
    id: `rfq-${Date.now()}`,
    referenceCode: `RFQ-KM-${String(store.rfqs.length + 101).padStart(4, '0')}`,
    institutionId: institution!.id,
    institutionName: institution!.name,
    jurisdiction: parsed.data.jurisdiction,
    status: 'submitted',
    items: [
      {
        compoundSlug: parsed.data.compoundSlug,
        jurisdiction: parsed.data.jurisdiction,
        quantityMg: parsed.data.quantityMg,
        intendedUseStatement: parsed.data.intendedUseStatement,
        eligibilityCheckAtAdd: eligibility!.state,
      },
    ],
    quotationAmountUsd: null,
    complianceSnapshot: `Verified active (${eligibility!.id}) · Approved by ${eligibility!.approvedBy} · Expires ${eligibility!.expiresAt}`,
    createdAt: now,
    updatedAt: now,
    isSyntheticDemo: institution!.isSyntheticDemo,
  };

  store.rfqs.unshift(rfq);
  appendAudit(store, {
    actor: session.actorLabel,
    actorRole: session.role,
    action: 'RFQ_SUBMITTED_ELIGIBLE',
    entityType: 'rfq',
    entityId: rfq.id,
    summary: `Submitted eligible RFQ ${rfq.referenceCode} for ${parsed.data.compoundSlug}:${parsed.data.jurisdiction} (${parsed.data.quantityMg} mg).`,
  });
  saveStore(store);

  return NextResponse.json({ rfq, decision }, { status: 201 });
}
