import { COMPOUNDS } from '@/lib/domain/compounds-data';
import { getStore } from '@/lib/domain/store';
import { CatalogueClient } from '@/components/CatalogueClient';

export const dynamic = 'force-dynamic';

export default function CataloguePage() {
  const store = getStore();
  return (
    <CatalogueClient
      compounds={COMPOUNDS}
      eligibilityMatrix={store.eligibilityMatrix}
      globalEmergencyHold={store.globalEmergencyHold}
    />
  );
}
