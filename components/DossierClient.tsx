'use client';

import { useState } from 'react';
import { motion } from 'motion/react';
import { DossierHero } from './dossier/DossierHero';
import {
  EvidenceSection,
  IdentitySection,
  ProvenanceSection,
  ReferencesSection,
  RegulatorySection,
} from './dossier/DossierSections';
import type {
  BatchLot,
  Compound,
  JurisdictionEligibility,
  SupplierRecord,
} from '@/lib/domain/types';

const DOSSIER_TABS = [
  { id: 'all', label: 'Full Monograph' },
  { id: 'identity', label: 'Identity & Sequence' },
  { id: 'evidence', label: 'Evidence & Trials' },
  { id: 'regulatory', label: 'Regulatory & WADA' },
  { id: 'provenance', label: 'Analytical Provenance' },
  { id: 'references', label: 'References' },
] as const;

type DossierTabId = (typeof DOSSIER_TABS)[number]['id'];

export function DossierClient({
  compound,
  eligibility,
  lots,
  globalEmergencyHold,
}: {
  compound: Compound;
  eligibility: JurisdictionEligibility[];
  lots: (BatchLot & { supplier: SupplierRecord | null })[];
  globalEmergencyHold: boolean;
}) {
  const [activeTab, setActiveTab] = useState<DossierTabId>('all');

  const isWadaProhibited =
    /S0|S1|S2|S4|S5|Prohibited/i.test(compound.wadaClass) ||
    /Prohibited/i.test(compound.wadaStatus);

  const showSection = (id: Exclude<DossierTabId, 'all'>) =>
    activeTab === 'all' || activeTab === id;

  return (
    <div className="bg-paper min-h-screen text-primary">
      <DossierHero compound={compound} />

      {(compound.distinctIdentityNote || compound.chemicalFormNote || isWadaProhibited) && (
        <section
          data-header-surface="mineral"
          className="bg-mineral border-b border-hairline-strong py-5"
        >
          <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 space-y-2 text-[13px] text-ink leading-relaxed">
            {compound.distinctIdentityNote && (
              <p>
                <strong className="font-semibold">Molecular Identity Notice: </strong>
                {compound.distinctIdentityNote}
              </p>
            )}
            {compound.chemicalFormNote && (
              <p className="text-secondary">
                <strong className="font-semibold text-ink">Salt &amp; Chemical Form Note: </strong>
                {compound.chemicalFormNote}
              </p>
            )}
            {isWadaProhibited && (
              <p className="text-[12px] text-secondary">
                <strong className="font-semibold text-blocked">
                  Not for Athletic Use · WADA 2026:{' '}
                </strong>
                {compound.wadaClass} — {compound.wadaStatus}.
              </p>
            )}
          </div>
        </section>
      )}

      <nav
        aria-label="Monograph sections"
        className="sticky top-[72px] z-20 bg-paper/95 backdrop-blur-sm border-b border-hairline-strong"
      >
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 flex items-center gap-6 overflow-x-auto">
          {DOSSIER_TABS.map((t) => {
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`relative py-4 text-[12px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  active ? 'text-ink' : 'text-muted hover:text-ink'
                }`}
              >
                {t.label}
                {active && (
                  <motion.span
                    layoutId="dossier-active-tab"
                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute left-0 right-0 bottom-0 h-[2px] bg-petrol"
                  />
                )}
              </button>
            );
          })}
        </div>
      </nav>

      <div
        data-header-surface="light"
        className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-16 space-y-20"
      >
        {showSection('identity') && <IdentitySection compound={compound} />}
        {showSection('evidence') && (
          <EvidenceSection compound={compound} bordered={activeTab === 'all'} />
        )}
        {showSection('regulatory') && (
          <RegulatorySection
            compound={compound}
            eligibility={eligibility}
            globalEmergencyHold={globalEmergencyHold}
            bordered={activeTab === 'all'}
          />
        )}
        {showSection('provenance') && (
          <ProvenanceSection lots={lots} bordered={activeTab === 'all'} />
        )}
        {showSection('references') && (
          <ReferencesSection compound={compound} bordered={activeTab === 'all'} />
        )}
      </div>
    </div>
  );
}
