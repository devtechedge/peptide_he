import { headers } from 'next/headers';
import { getSessionFromRequest } from '@/lib/domain/auth';
import { verifyAuditChain } from '@/lib/domain/audit';
import { getStore } from '@/lib/domain/store';
import { AdminClient } from '@/components/AdminClient';
import type { SessionInfo } from '@/lib/domain/types';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const hdrs = await headers();
  const fakeReq = new Request('http://localhost:3000/admin', {
    headers: { cookie: hdrs.get('cookie') ?? '' },
  });
  const sess = getSessionFromRequest(fakeReq);
  const store = getStore();
  const isAdmin =
    sess?.role === 'platform_admin' || sess?.role === 'compliance_reviewer';

  const initialSession: SessionInfo = {
    authenticated: Boolean(sess),
    role: sess?.role ?? 'public',
    actorLabel: sess?.actorLabel ?? 'Public Visitor',
    institutionId: sess?.institutionId ?? null,
    adminClaimed: Boolean(store.adminPasscodeHash),
    envPasscodeConfigured: Boolean(process.env.KALLISTO_ADMIN_PASSCODE?.trim()),
  };

  return (
    <AdminClient
      initialSession={initialSession}
      initialMatrix={store.eligibilityMatrix}
      initialInstitutions={isAdmin ? store.institutions : []}
      initialAuditLog={isAdmin ? [...store.auditLog].reverse() : []}
      initialHold={store.globalEmergencyHold}
      initialChainValid={verifyAuditChain(store.auditLog).valid}
    />
  );
}
