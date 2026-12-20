'use client';

import type { EligibilityState } from '@/lib/domain/types';

const LABEL_MAP: Record<EligibilityState, { text: string; glyph: string; tone: string }> = {
  discovery: { text: 'Discovery — Unavailable', glyph: '○', tone: 'text-muted' },
  legal_review: { text: 'Legal Review — Unavailable', glyph: '◐', tone: 'text-review' },
  document_review: { text: 'Document Review — Unavailable', glyph: '◑', tone: 'text-pending' },
  jurisdiction_approval: { text: 'Final Approval Pending', glyph: '◕', tone: 'text-petrol' },
  active: { text: 'Active — Eligible', glyph: '●', tone: 'text-verified' },
  suspended: { text: 'Suspended — Blocked', glyph: '■', tone: 'text-blocked' },
  rejected: { text: 'Rejected — Blocked', glyph: '✕', tone: 'text-blocked' },
  expired: { text: 'Expired — Blocked', glyph: '△', tone: 'text-review' },
};

const DARK_TONE_MAP: Record<EligibilityState, string> = {
  discovery: 'text-on-ink-muted',
  legal_review: 'text-metal-soft',
  document_review: 'text-on-ink',
  jurisdiction_approval: 'text-sage',
  active: 'text-sage-soft',
  suspended: 'text-rose-300',
  rejected: 'text-rose-300',
  expired: 'text-metal-soft',
};

export function EligibilityText({
  state,
  dark = false,
}: {
  state: EligibilityState;
  dark?: boolean;
}) {
  const info = LABEL_MAP[state];

  return (
    <span
      className={`inline-flex items-center gap-1.5 text-[12px] font-medium whitespace-nowrap ${
        dark ? DARK_TONE_MAP[state] : info.tone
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
