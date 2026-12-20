import { AtlasHero } from '@/components/home/AtlasHero';
import { PhilosophyStatement } from '@/components/home/PhilosophyStatement';
import { CoreTriadShowcase } from '@/components/home/CoreTriadShowcase';
import { IdentityComparisonStrip } from '@/components/home/IdentityComparisonStrip';
import { EvidenceDispatch } from '@/components/home/EvidenceDispatch';
import { ProvenanceFeature } from '@/components/home/ProvenanceFeature';
import { InstitutionalGate } from '@/components/home/InstitutionalGate';

export default function HomePage() {
  return (
    <>
      <AtlasHero />
      <PhilosophyStatement />
      <CoreTriadShowcase />
      <IdentityComparisonStrip />
      <EvidenceDispatch />
      <ProvenanceFeature />
      <InstitutionalGate />
    </>
  );
}
