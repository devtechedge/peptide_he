import { COMPOUNDS } from '@/lib/domain/compounds-data';
import { getStore } from '@/lib/domain/store';
import { CatalogueExplorer } from '@/components/CatalogueExplorer';

export const dynamic = 'force-dynamic';

export default function CataloguePage() {
  const store = getStore();
  return (
    <CatalogueExplorer
      compounds={COMPOUNDS}
      eligibilityMatrix={store.eligibilityMatrix}
      globalEmergencyHold={store.globalEmergencyHold}
    />
  );
}
