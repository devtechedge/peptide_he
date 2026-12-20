import { notFound } from 'next/navigation';
import { getCompoundBySlug } from '@/lib/domain/compounds-data';
import { getLotsForCompound, SYNTHETIC_SUPPLIERS } from '@/lib/domain/provenance-data';
import { getStore } from '@/lib/domain/store';
import { DossierClient } from '@/components/DossierClient';

export const dynamic = 'force-dynamic';

export default async function CompoundDossierPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const compound = getCompoundBySlug(slug);
  if (!compound) notFound();

  const store = getStore();
  const eligibility = store.eligibilityMatrix.filter((e) => e.compoundSlug === slug);
  const lots = getLotsForCompound(slug).map((l) => ({
    ...l,
    supplier: SYNTHETIC_SUPPLIERS.find((s) => s.id === l.supplierId) ?? null,
  }));

  return (
    <DossierClient
      compound={compound}
      eligibility={eligibility}
      lots={lots}
      globalEmergencyHold={store.globalEmergencyHold}
    />
  );
}
