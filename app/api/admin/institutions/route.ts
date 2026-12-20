import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSessionFromRequest, verifyCsrfOrigin } from '@/lib/domain/auth';
import { appendAudit, getStore, saveStore } from '@/lib/domain/store';

const UpdateInstitutionSchema = z.object({
  institutionId: z.string().min(1).max(80),
  status: z.enum(['pending_review', 'verified', 'suspended', 'rejected']),
  reviewerNotes: z.string().min(4).max(400),
});

export async function PATCH(req: Request) {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json({ error: 'Cross-origin request rejected.' }, { status: 403 });
  }
  const session = getSessionFromRequest(req);
  if (!session || (session.role !== 'platform_admin' && session.role !== 'compliance_reviewer')) {
    return NextResponse.json({ error: 'Authorised administrator session required.' }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 });
  }

  const parsed = UpdateInstitutionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid institution review update.' }, { status: 400 });
  }

  const store = getStore();
  const inst = store.institutions.find((i) => i.id === parsed.data.institutionId);
  if (!inst) {
    return NextResponse.json({ error: 'Institution record not found.' }, { status: 404 });
  }

  const prev = inst.status;
  inst.status = parsed.data.status;
  inst.reviewerNotes = parsed.data.reviewerNotes;
  inst.updatedAt = new Date().toISOString();

  appendAudit(store, {
    actor: session.actorLabel,
    actorRole: session.role,
    action: `INSTITUTION_${prev.toUpperCase()}_TO_${inst.status.toUpperCase()}`,
    entityType: 'institution',
    entityId: inst.id,
    summary: `Updated ${inst.name} status from ${prev} to ${inst.status}. Note: ${inst.reviewerNotes}`,
  });
  saveStore(store);

  return NextResponse.json({ institution: inst });
}
