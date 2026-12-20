import { COMPOUNDS } from '@/lib/domain/compounds-data';
import { INTELLIGENCE_ENTRIES } from '@/lib/domain/intelligence-data';
import { getStore } from '@/lib/domain/store';
import { HomeShowcase } from '@/components/HomeShowcase';

export const dynamic = 'force-dynamic';

export default function HomePage() {
  const store = getStore();
  const coreCompounds = COMPOUNDS.filter((c) => c.isPriorityCore);
  const latestIntel = INTELLIGENCE_ENTRIES.slice(0, 3);

  return (
    <HomeShowcase
      coreCompounds={coreCompounds}
      latestIntel={latestIntel}
      totalCompounds={COMPOUNDS.length}
      totalMatrixRows={store.eligibilityMatrix.length}
    />
  );
}
