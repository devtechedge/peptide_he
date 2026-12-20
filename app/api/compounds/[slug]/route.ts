import { NextResponse } from 'next/server';
import { getCompoundBySlug } from '@/lib/domain/compounds-data';
import { getLotsForCompound, SYNTHETIC_SUPPLIERS } from '@/lib/domain/provenance-data';
import { getStore } from '@/lib/domain/store';

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const compound = getCompoundBySlug(slug);
  if (!compound) {
    return NextResponse.json({ error: 'Compound dossier not found.' }, { status: 404 });
  }
  const store = getStore();
  const eligibility = store.eligibilityMatrix.filter((e) => e.compoundSlug === slug);
  const lots = getLotsForCompound(slug).map((l) => ({
    ...l,
    supplier: SYNTHETIC_SUPPLIERS.find((s) => s.id === l.supplierId) ?? null,
  }));

  return NextResponse.json({
    compound,
    eligibility,
    lots,
    globalEmergencyHold: store.globalEmergencyHold,
  });
}
