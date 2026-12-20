import { SYNTHETIC_BATCH_LOTS, SYNTHETIC_SUPPLIERS } from '@/lib/domain/provenance-data';
import { ProvenanceClient } from '@/components/ProvenanceClient';

export default function ProvenancePage() {
  return (
    <ProvenanceClient
      suppliers={SYNTHETIC_SUPPLIERS}
      lots={SYNTHETIC_BATCH_LOTS}
    />
  );
}
