'use client';

import type { EligibilityState } from '@/lib/domain/types';

const LABEL_MAP: Record<EligibilityState, { text: string; glyph: string; tone: string }> = {
  discovery: { text: 'Discovery — Unavailable', glyph: '○', tone: 'text-slate-600' },
  legal_review: { text: 'Legal Review — Unavailable', glyph: '◐', tone: 'text-amber-700' },
  document_review: { text: 'Document Review — Unavailable', glyph: '◑', tone: 'text-sky-700' },
  jurisdiction_approval: { text: 'Final Approval Pending', glyph: '◕', tone: 'text-[#0e7490]' },
  active: { text: 'Active — Eligible', glyph: '●', tone: 'text-emerald-700' },
  suspended: { text: 'Suspended — Blocked', glyph: '■', tone: 'text-rose-700' },
  rejected: { text: 'Rejected — Blocked', glyph: '✕', tone: 'text-rose-800' },
  expired: { text: 'Expired — Blocked', glyph: '△', tone: 'text-amber-800' },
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
    discovery: 'text-slate-300',
    legal_review: 'text-amber-300',
    document_review: 'text-sky-300',
    jurisdiction_approval: 'text-cyan-300',
    active: 'text-emerald-300',
    suspended: 'text-rose-300',
    rejected: 'text-rose-300',
    expired: 'text-amber-300',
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
