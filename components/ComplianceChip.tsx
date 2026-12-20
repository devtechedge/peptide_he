'use client';

import type { EligibilityState } from '@/lib/domain/types';

const LABEL_MAP: Record<EligibilityState, { text: string; glyph: string; tone: string }> = {
  discovery: { text: 'Discovery — Unavailable', glyph: '○', tone: 'text-[#4f5866]' },
  legal_review: { text: 'Legal Review — Unavailable', glyph: '◐', tone: 'text-[#8a560f]' },
  document_review: { text: 'Document Review — Unavailable', glyph: '◑', tone: 'text-[#1e4b73]' },
  jurisdiction_approval: { text: 'Final Approval Pending', glyph: '◕', tone: 'text-[#0e6f75]' },
  active: { text: 'Active — Eligible', glyph: '●', tone: 'text-[#155e42]' },
  suspended: { text: 'Suspended — Blocked', glyph: '■', tone: 'text-[#8c2633]' },
  rejected: { text: 'Rejected — Blocked', glyph: '✕', tone: 'text-[#751d28]' },
  expired: { text: 'Expired — Blocked', glyph: '△', tone: 'text-[#8a560f]' },
};

export function EligibilityText({
  state,
  dark = false,
}: {
  state: EligibilityState;
  dark?: boolean;
}) {
  const info = LABEL_MAP[state];
  const darkTone: Record<EligibilityState, string> = {
    discovery: 'text-[#b7c2d0]',
    legal_review: 'text-[#f0c070]',
    document_review: 'text-[#90c3f0]',
    jurisdiction_approval: 'text-[#4ec3c7]',
    active: 'text-[#7fd4ab]',
    suspended: 'text-[#f09aa5]',
    rejected: 'text-[#f09aa5]',
    expired: 'text-[#f0c070]',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap ${
        dark ? darkTone[state] : info.tone
      }`}
    >
      <span aria-hidden="true" className="text-[11px] leading-none">
        {info.glyph}
      </span>
      <span>{info.text}</span>
    </span>
  );
}

export function RegulatoryClassLabel(cls: string): string {
  switch (cls) {
    case 'approved_prescription':
      return 'Approved Prescription (Segregated)';
    case 'investigational_therapy':
      return 'Investigational Therapy';
    case 'cosmetic_topical_ingredient':
      return 'Cosmetic / Topical Ingredient';
    default:
      return 'Unapproved Research Substance';
  }
}
