import { INTELLIGENCE_ENTRIES } from '@/lib/domain/intelligence-data';
import { IntelligenceClient } from '@/components/IntelligenceClient';

export default function IntelligencePage() {
  return <IntelligenceClient entries={INTELLIGENCE_ENTRIES} />;
}
