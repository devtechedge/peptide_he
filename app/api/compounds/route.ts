import { NextResponse } from 'next/server';
import { COMPOUNDS } from '@/lib/domain/compounds-data';
import { getStore } from '@/lib/domain/store';
import type { JurisdictionCode } from '@/lib/domain/types';

export async function GET(req: Request) {
  const url = new URL(req.url);
  const q = (url.searchParams.get('q') ?? '').trim().toLowerCase();
  const category = url.searchParams.get('category') ?? 'All';
  const regulatoryClass = url.searchParams.get('regulatoryClass') ?? 'all';
  const jurisdiction = (url.searchParams.get('jurisdiction') ?? 'EU') as JurisdictionCode;
  const store = getStore();

  const items = COMPOUNDS.filter((c) => {
    if (category !== 'All' && c.category !== category) return false;
    if (regulatoryClass !== 'all' && c.regulatoryClass !== regulatoryClass) return false;
    if (!q) return true;
    return (
      c.name.toLowerCase().includes(q) ||
      c.fullName.toLowerCase().includes(q) ||
      c.code.toLowerCase().includes(q) ||
      c.casFreeBase.toLowerCase().includes(q) ||
      c.sequenceOneLetter.toLowerCase().includes(q) ||
      c.category.toLowerCase().includes(q)
    );
  }).map((c) => {
    const elig = store.eligibilityMatrix.find(
      (e) => e.compoundSlug === c.slug && e.jurisdiction === jurisdiction
    );
    return {
      ...c,
      eligibility: elig ?? null,
      allJurisdictions: store.eligibilityMatrix.filter((e) => e.compoundSlug === c.slug),
    };
  });

  return NextResponse.json({
    items,
    total: items.length,
    globalEmergencyHold: store.globalEmergencyHold,
    jurisdiction,
  });
}
