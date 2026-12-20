import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSessionFromRequest, verifyCsrfOrigin } from '@/lib/domain/auth';
import { checkRateLimit } from '@/lib/domain/compliance';
import { appendAudit, getStore, saveStore } from '@/lib/domain/store';
import type { InstitutionAccount } from '@/lib/domain/types';

const RegisterInstitutionSchema = z.object({
  name: z.string().min(3).max(160),
  type: z.enum([
    'Academic University',
    'Licensed Biotech R&D',
    'Analytical Contract Lab',
    'Hospital Research Dept',
  ]),
  jurisdiction: z.enum(['US', 'IN', 'UK', 'EU']),
  registrationId: z.string().min(4).max(80),
  licenceReference: z.string().min(3).max(100),
  contactEmail: z.string().email().max(120),
  submittedDocuments: z.array(z.string().min(2).max(120)).min(1).max(10),
});

export async function GET(req: Request) {
  const store = getStore();
  const session = getSessionFromRequest(req);
  const isAdmin = session?.role === 'platform_admin' || session?.role === 'compliance_reviewer';

  if (isAdmin) {
    return NextResponse.json({ institutions: store.institutions });
  }

  // Tenant-isolated view for public / demo institution visitors: expose synthetic demo list only
  const scoped = store.institutions.filter(
    (i) => i.isSyntheticDemo || (session?.institutionId && i.id === session.institutionId)
  );
  return NextResponse.json({ institutions: scoped });
}

export async function POST(req: Request) {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json({ error: 'Cross-origin request rejected.' }, { status: 403 });
  }
  const rl = checkRateLimit(`inst-reg:${req.headers.get('x-forwarded-for') ?? 'local'}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: 'Rate limit exceeded. Please try again later.' }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 });
  }

  const parsed = RegisterInstitutionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Please complete all required institutional fields.', details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const store = getStore();
  const now = new Date().toISOString();
  const newInst: InstitutionAccount = {
    id: `inst-${Date.now()}`,
    ...parsed.data,
    status: 'pending_review',
    reviewerNotes: 'Application submitted. Awaiting compliance reviewer verification before procurement eligibility.',
    createdAt: now,
    updatedAt: now,
    isSyntheticDemo: false,
  };

  store.institutions.unshift(newInst);
  appendAudit(store, {
    actor: parsed.data.contactEmail,
    actorRole: 'public',
    action: 'INSTITUTION_APPLICATION_SUBMITTED',
    entityType: 'institution',
    entityId: newInst.id,
    summary: `Submitted institutional verification request for ${newInst.name} (${newInst.jurisdiction}).`,
  });
  saveStore(store);

  return NextResponse.json({ institution: newInst }, { status: 201 });
}
