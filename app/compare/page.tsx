import { COMPOUNDS } from '@/lib/domain/compounds-data';
import { getStore } from '@/lib/domain/store';
import { CompareClient } from '@/components/CompareClient';

export const dynamic = 'force-dynamic';

export default async function ComparePage({
  searchParams,
}: {
  searchParams: Promise<{ compounds?: string }>;
}) {
  const sp = await searchParams;
  const initialSlugs = sp.compounds
    ? sp.compounds.split(',').map((s) => s.trim()).filter(Boolean)
    : ['bpc-157', 'tb-500', 'thymosin-beta-4', 'retatrutide'];
  const store = getStore();

  return (
    <CompareClient
      compounds={COMPOUNDS}
      eligibilityMatrix={store.eligibilityMatrix}
      initialSlugs={initialSlugs}
    />
  );
}
