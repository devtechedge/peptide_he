import { headers } from 'next/headers';
import { getSessionFromRequest } from '@/lib/domain/auth';
import { COMPOUNDS } from '@/lib/domain/compounds-data';
import { getStore } from '@/lib/domain/store';
import { ProcurementClient } from '@/components/ProcurementClient';
import type { SessionInfo } from '@/lib/domain/types';

export const dynamic = 'force-dynamic';

export default async function ProcurementPage({
  searchParams,
}: {
  searchParams: Promise<{ compound?: string }>;
}) {
  const sp = await searchParams;
  const hdrs = await headers();
  const fakeReq = new Request('http://localhost:3000/procurement', {
    headers: { cookie: hdrs.get('cookie') ?? '' },
  });
  const sess = getSessionFromRequest(fakeReq);
  const store = getStore();

  const isAdmin =
    sess?.role === 'platform_admin' || sess?.role === 'compliance_reviewer';

  const rfqs = isAdmin
    ? store.rfqs
    : sess?.institutionId
    ? store.rfqs.filter((r) => r.institutionId === sess.institutionId)
    : store.rfqs.filter((r) => r.isSyntheticDemo);

  const pos = isAdmin
    ? store.purchaseOrders
    : sess?.institutionId
    ? store.purchaseOrders.filter((p) => p.institutionId === sess.institutionId)
    : store.purchaseOrders.filter((p) => p.isSyntheticDemo);

  const session: SessionInfo = {
    authenticated: Boolean(sess),
    role: sess?.role ?? 'public',
    actorLabel: sess?.actorLabel ?? 'Public Visitor',
    institutionId: sess?.institutionId ?? null,
    adminClaimed: Boolean(store.adminPasscodeHash),
    envPasscodeConfigured: Boolean(process.env.KALLISTO_ADMIN_PASSCODE?.trim()),
  };

  return (
    <ProcurementClient
      compounds={COMPOUNDS}
      eligibilityMatrix={store.eligibilityMatrix}
      initialRfqs={rfqs}
      initialPos={pos}
      globalEmergencyHold={store.globalEmergencyHold}
      session={session}
      defaultCompoundSlug={sp.compound}
    />
  );
}
