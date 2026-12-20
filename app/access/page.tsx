import { headers } from 'next/headers';
import { getSessionFromRequest } from '@/lib/domain/auth';
import { getStore } from '@/lib/domain/store';
import { AccessClient } from '@/components/AccessClient';
import type { SessionInfo } from '@/lib/domain/types';

export const dynamic = 'force-dynamic';

export default async function AccessPage() {
  const hdrs = await headers();
  const cookie = hdrs.get('cookie') ?? '';
  const fakeReq = new Request('http://localhost:3000/access', { headers: { cookie } });
  const sess = getSessionFromRequest(fakeReq);
  const store = getStore();

  const initialSession: SessionInfo = {
    authenticated: Boolean(sess),
    role: sess?.role ?? 'public',
    actorLabel: sess?.actorLabel ?? 'Public Visitor',
    institutionId: sess?.institutionId ?? null,
    adminClaimed: Boolean(store.adminPasscodeHash),
    envPasscodeConfigured: Boolean(process.env.KALLISTO_ADMIN_PASSCODE?.trim()),
  };

  const scopedInsts = store.institutions.filter(
    (i) => i.isSyntheticDemo || (sess?.institutionId && i.id === sess.institutionId) || sess?.role === 'platform_admin'
  );

  return (
    <AccessClient
      initialInstitutions={scopedInsts}
      initialSession={initialSession}
    />
  );
}
