import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSessionFromRequest, verifyCsrfOrigin } from '@/lib/domain/auth';
import { verifyAuditChain } from '@/lib/domain/audit';
import {
  canTransitionEligibility,
  checkRateLimit,
  validateTransitionRequirements,
} from '@/lib/domain/compliance';
import { appendAudit, getStore, resetStore, saveStore } from '@/lib/domain/store';

const TransitionSchema = z.object({
  id: z.string().min(3).max(80),
  nextState: z.enum([
    'discovery',
    'legal_review',
    'document_review',
    'jurisdiction_approval',
    'active',
    'suspended',
    'rejected',
    'expired',
  ]),
  legalBasis: z.string().max(400).optional(),
  requiredLicences: z.array(z.string().min(2).max(120)).max(10).optional(),
  reviewerNote: z.string().max(400).optional(),
  expiresAt: z.string().nullable().optional(),
});

const AdminSystemActionSchema = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('toggle_emergency_hold'),
    enabled: z.boolean(),
    reason: z.string().min(5).max(300),
  }),
  z.object({
    action: z.literal('reset_demo'),
  }),
]);

function requireAdmin(req: Request) {
  const session = getSessionFromRequest(req);
  if (!session || (session.role !== 'platform_admin' && session.role !== 'compliance_reviewer')) {
    return null;
  }
  return session;
}

export async function GET(req: Request) {
  const store = getStore();
  const session = requireAdmin(req);
  const chainStatus = verifyAuditChain(store.auditLog);

  // Public summary of hold & non-sensitive state matrix is readable, full audit details require admin
  if (!session) {
    return NextResponse.json({
      globalEmergencyHold: store.globalEmergencyHold,
      eligibilityMatrix: store.eligibilityMatrix,
      chainStatus,
      restricted: true,
    });
  }

  return NextResponse.json({
    globalEmergencyHold: store.globalEmergencyHold,
    eligibilityMatrix: store.eligibilityMatrix,
    institutions: store.institutions,
    rfqs: store.rfqs,
    purchaseOrders: store.purchaseOrders,
    auditLog: [...store.auditLog].reverse(),
    chainStatus,
    restricted: false,
  });
}

export async function PATCH(req: Request) {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json({ error: 'Cross-origin request rejected.' }, { status: 403 });
  }
  const session = requireAdmin(req);
  if (!session) {
    return NextResponse.json({ error: 'Authorised administrator session required.' }, { status: 401 });
  }
  const rl = checkRateLimit(`admin-elig:${session.sub}`, 60, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: 'Rate limit exceeded.' }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 });
  }

  const parsed = TransitionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid transition request.' }, { status: 400 });
  }

  const store = getStore();
  const record = store.eligibilityMatrix.find((e) => e.id === parsed.data.id);
  if (!record) {
    return NextResponse.json({ error: 'Eligibility record not found.' }, { status: 404 });
  }

  if (!canTransitionEligibility(record.state, parsed.data.nextState)) {
    return NextResponse.json(
      {
        error: `Transition from "${record.state}" to "${parsed.data.nextState}" is not permitted by compliance state machine.`,
      },
      { status: 409 }
    );
  }

  const nextLegalBasis = parsed.data.legalBasis ?? record.legalBasis;
  const nextLicences = parsed.data.requiredLicences ?? record.requiredLicences;
  const nextExpiresAt =
    parsed.data.nextState === 'active'
      ? parsed.data.expiresAt ?? new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString()
      : parsed.data.expiresAt ?? record.expiresAt;

  const reqErrors = validateTransitionRequirements({
    nextState: parsed.data.nextState,
    legalBasis: nextLegalBasis,
    requiredLicences: nextLicences,
    approvedBy: parsed.data.nextState === 'active' ? session.actorLabel : record.approvedBy,
    expiresAt: nextExpiresAt,
  });

  if (reqErrors.length > 0) {
    return NextResponse.json({ error: reqErrors.join(' ') }, { status: 422 });
  }

  const prevState = record.state;
  const now = new Date().toISOString();
  record.state = parsed.data.nextState;
  record.legalBasis = nextLegalBasis;
  record.requiredLicences = nextLicences;
  record.reviewerNote = parsed.data.reviewerNote ?? record.reviewerNote;
  record.updatedAt = now;

  if (parsed.data.nextState === 'active') {
    record.approvedBy = session.actorLabel;
    record.approvedAt = now;
    record.expiresAt = nextExpiresAt;
  } else if (
    parsed.data.nextState === 'suspended' ||
    parsed.data.nextState === 'rejected' ||
    parsed.data.nextState === 'expired'
  ) {
    record.approvedBy = null;
    record.approvedAt = null;
  }

  appendAudit(store, {
    actor: session.actorLabel,
    actorRole: session.role,
    action: `ELIGIBILITY_${prevState.toUpperCase()}_TO_${record.state.toUpperCase()}`,
    entityType: 'eligibility',
    entityId: record.id,
    summary: `Transitioned ${record.id} from ${prevState} to ${record.state}. Note: ${record.reviewerNote}`,
  });
  saveStore(store);

  return NextResponse.json({ record, chainStatus: verifyAuditChain(store.auditLog) });
}

export async function POST(req: Request) {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json({ error: 'Cross-origin request rejected.' }, { status: 403 });
  }
  const session = requireAdmin(req);
  if (!session) {
    return NextResponse.json({ error: 'Authorised administrator session required.' }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 });
  }

  const parsed = AdminSystemActionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid admin action.' }, { status: 400 });
  }

  if (parsed.data.action === 'toggle_emergency_hold') {
    const store = getStore();
    store.globalEmergencyHold = parsed.data.enabled;
    appendAudit(store, {
      actor: session.actorLabel,
      actorRole: session.role,
      action: parsed.data.enabled ? 'EMERGENCY_HOLD_ENGAGED' : 'EMERGENCY_HOLD_RELEASED',
      entityType: 'system',
      entityId: 'global-procurement-switch',
      summary: `${parsed.data.enabled ? 'Engaged' : 'Released'} global emergency procurement hold: ${parsed.data.reason}`,
    });
    saveStore(store);
    return NextResponse.json({ globalEmergencyHold: store.globalEmergencyHold });
  }

  const reset = resetStore();
  return NextResponse.json({ ok: true, globalEmergencyHold: reset.globalEmergencyHold });
}
