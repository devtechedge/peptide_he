import { NextResponse } from 'next/server';
import { z } from 'zod';
import {
  buildClearSessionCookieHeader,
  buildSessionCookieHeader,
  getSessionFromRequest,
  hashPasscode,
  signSessionToken,
  verifyCsrfOrigin,
  verifyPasscode,
  verifyTimingSafeString,
} from '@/lib/domain/auth';
import { checkRateLimit } from '@/lib/domain/compliance';
import { appendAudit, getStore, saveStore } from '@/lib/domain/store';
import type { SessionInfo } from '@/lib/domain/types';

const AuthActionSchema = z.discriminatedUnion('mode', [
  z.object({
    mode: z.literal('admin_claim'),
    email: z.string().email().max(120),
    passcode: z.string().min(8).max(128),
  }),
  z.object({
    mode: z.literal('admin_login'),
    passcode: z.string().min(1).max(128),
  }),
  z.object({
    mode: z.literal('demo_institution'),
    institutionId: z.string().min(1).max(80),
  }),
]);

export async function GET(req: Request) {
  const store = getStore();
  const session = getSessionFromRequest(req);
  const envConfigured = Boolean(process.env.KALLISTO_ADMIN_PASSCODE?.trim());

  const info: SessionInfo = {
    authenticated: Boolean(session),
    role: session?.role ?? 'public',
    actorLabel: session?.actorLabel ?? 'Public Visitor',
    institutionId: session?.institutionId ?? null,
    adminClaimed: Boolean(store.adminPasscodeHash),
    envPasscodeConfigured: envConfigured,
  };

  return NextResponse.json(info);
}

export async function POST(req: Request) {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json({ error: 'Cross-origin request rejected.' }, { status: 403 });
  }
  const ipKey = req.headers.get('x-forwarded-for') ?? 'local';
  const rl = checkRateLimit(`auth:${ipKey}`, 20, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: 'Too many authentication attempts. Please wait.' }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 });
  }

  const parsed = AuthActionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed.', details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const store = getStore();
  const envPasscode = process.env.KALLISTO_ADMIN_PASSCODE?.trim() ?? '';

  if (parsed.data.mode === 'admin_claim') {
    if (envPasscode) {
      return NextResponse.json(
        { error: 'Server passcode is configured via environment variables. Use admin sign-in.' },
        { status: 409 }
      );
    }
    if (store.adminPasscodeHash) {
      return NextResponse.json(
        { error: 'Administrator credentials have already been claimed. Please sign in.' },
        { status: 409 }
      );
    }
    store.adminPasscodeHash = hashPasscode(parsed.data.passcode);
    store.adminEmail = parsed.data.email;
    appendAudit(store, {
      actor: parsed.data.email,
      actorRole: 'platform_admin',
      action: 'ADMIN_CLAIM_COMPLETED',
      entityType: 'auth',
      entityId: 'platform-admin',
      summary: `Initial administrator account claimed by ${parsed.data.email} using scrypt-hashed credentials.`,
    });
    saveStore(store);

    const token = signSessionToken({
      sub: 'admin-primary',
      role: 'platform_admin',
      actorLabel: parsed.data.email,
      institutionId: null,
    });
    const res = NextResponse.json({
      authenticated: true,
      role: 'platform_admin',
      actorLabel: parsed.data.email,
      institutionId: null,
      adminClaimed: true,
      envPasscodeConfigured: false,
    });
    res.headers.set('Set-Cookie', buildSessionCookieHeader(token));
    return res;
  }

  if (parsed.data.mode === 'admin_login') {
    let valid = false;
    if (envPasscode) {
      valid = verifyTimingSafeString(parsed.data.passcode, envPasscode);
    } else if (store.adminPasscodeHash) {
      valid = verifyPasscode(parsed.data.passcode, store.adminPasscodeHash);
    } else {
      return NextResponse.json(
        { error: 'No administrator passcode is claimed yet. Complete first-run setup.' },
        { status: 400 }
      );
    }

    if (!valid) {
      return NextResponse.json({ error: 'Invalid administrator passcode.' }, { status: 401 });
    }

    const label = store.adminEmail ?? 'Platform Administrator';
    appendAudit(store, {
      actor: label,
      actorRole: 'platform_admin',
      action: 'ADMIN_SESSION_STARTED',
      entityType: 'auth',
      entityId: 'platform-admin',
      summary: `Authenticated administrator session started for ${label}.`,
    });
    saveStore(store);

    const token = signSessionToken({
      sub: 'admin-primary',
      role: 'platform_admin',
      actorLabel: label,
      institutionId: null,
    });
    const res = NextResponse.json({
      authenticated: true,
      role: 'platform_admin',
      actorLabel: label,
      institutionId: null,
      adminClaimed: Boolean(store.adminPasscodeHash),
      envPasscodeConfigured: Boolean(envPasscode),
    });
    res.headers.set('Set-Cookie', buildSessionCookieHeader(token));
    return res;
  }

  // Non-privileged synthetic demo institution workspace viewer
  const targetInstitutionId = parsed.data.institutionId;
  const inst = store.institutions.find((i) => i.id === targetInstitutionId);
  if (!inst || !inst.isSyntheticDemo) {
    return NextResponse.json({ error: 'Synthetic demo institution not found.' }, { status: 404 });
  }
  const token = signSessionToken({
    sub: inst.id,
    role: 'procurement_officer',
    actorLabel: inst.name,
    institutionId: inst.id,
  });
  const res = NextResponse.json({
    authenticated: true,
    role: 'procurement_officer',
    actorLabel: inst.name,
    institutionId: inst.id,
    adminClaimed: Boolean(store.adminPasscodeHash),
    envPasscodeConfigured: Boolean(envPasscode),
  });
  res.headers.set('Set-Cookie', buildSessionCookieHeader(token));
  return res;
}

export async function DELETE(req: Request) {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json({ error: 'Cross-origin request rejected.' }, { status: 403 });
  }
  const res = NextResponse.json({ ok: true });
  res.headers.set('Set-Cookie', buildClearSessionCookieHeader());
  return res;
}
