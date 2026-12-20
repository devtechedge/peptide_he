import type {
  Compound,
  EligibilityDecision,
  EligibilityState,
  InstitutionAccount,
  JurisdictionCode,
  JurisdictionEligibility,
} from './types';

export const JURISDICTIONS: {
  code: JurisdictionCode;
  label: string;
  authority: string;
  framework: string;
}[] = [
  {
    code: 'US',
    label: 'United States',
    authority: 'FDA / HHS',
    framework: 'FD&C Act §§ 503A/503B, IND/NDA Framework & RUO Policy',
  },
  {
    code: 'IN',
    label: 'India',
    authority: 'CDSCO',
    framework: 'Drugs & Cosmetics Act 1940, Drugs Rules 1945 (Form 11 Test Licence)',
  },
  {
    code: 'UK',
    label: 'United Kingdom',
    authority: 'MHRA',
    framework: 'Human Medicines Regulations 2012 & Misuse of Drugs Act 1971',
  },
  {
    code: 'EU',
    label: 'European Union',
    authority: 'EMA / ECHA',
    framework: 'EMA/CHMP/CVMP/QWP/367182/2025 (June 2026) & REACH/CLP',
  },
];

export const ELIGIBILITY_STATE_LABELS: Record<EligibilityState, string> = {
  discovery: 'Discovery',
  legal_review: 'Legal Review',
  document_review: 'Document Review',
  jurisdiction_approval: 'Jurisdiction Approval',
  active: 'Active',
  suspended: 'Suspended',
  rejected: 'Rejected',
  expired: 'Expired',
};

export const ALLOWED_TRANSITIONS: Record<EligibilityState, EligibilityState[]> = {
  discovery: ['legal_review', 'rejected', 'suspended'],
  legal_review: ['document_review', 'rejected', 'suspended', 'discovery'],
  document_review: ['jurisdiction_approval', 'legal_review', 'rejected', 'suspended'],
  jurisdiction_approval: ['active', 'document_review', 'rejected', 'suspended'],
  active: ['suspended', 'expired', 'legal_review'],
  suspended: ['legal_review', 'rejected'],
  rejected: ['discovery', 'legal_review'],
  expired: ['document_review', 'legal_review', 'suspended'],
};

export function canTransitionEligibility(
  from: EligibilityState,
  to: EligibilityState
): boolean {
  if (from === to) return false;
  return ALLOWED_TRANSITIONS[from]?.includes(to) ?? false;
}

export function validateTransitionRequirements(params: {
  nextState: EligibilityState;
  legalBasis: string;
  requiredLicences: string[];
  approvedBy: string | null;
  expiresAt: string | null;
  nowIso?: string;
}): string[] {
  const errors: string[] = [];
  const nowMs = params.nowIso ? Date.parse(params.nowIso) : Date.now();

  if (
    params.nextState === 'document_review' ||
    params.nextState === 'jurisdiction_approval' ||
    params.nextState === 'active'
  ) {
    if (!params.legalBasis || params.legalBasis.trim().length < 10) {
      errors.push('A documented legal basis (at least 10 characters) is required for this stage.');
    }
  }

  if (params.nextState === 'jurisdiction_approval' || params.nextState === 'active') {
    if (!params.requiredLicences || params.requiredLicences.length === 0) {
      errors.push('At least one required institutional licence or permit must be specified.');
    }
  }

  if (params.nextState === 'active') {
    if (!params.approvedBy || params.approvedBy.trim().length < 2) {
      errors.push('Named authorised reviewer approval is required to activate a jurisdiction.');
    }
    if (!params.expiresAt || Number.isNaN(Date.parse(params.expiresAt))) {
      errors.push('A valid future review expiry date is required to activate a jurisdiction.');
    } else if (Date.parse(params.expiresAt) <= nowMs) {
      errors.push('Expiry date must be in the future.');
    }
  }

  return errors;
}

export function evaluateProcurementEligibility(params: {
  compound: Compound | undefined;
  eligibility: JurisdictionEligibility | undefined;
  institution: InstitutionAccount | undefined;
  globalEmergencyHold: boolean;
  nowIso?: string;
}): EligibilityDecision {
  const checkedAt = params.nowIso ?? new Date().toISOString();
  const reasons: string[] = [];

  if (!params.compound) {
    return {
      allowed: false,
      state: 'unlisted',
      reasons: ['Compound dossier was not found in the registry.'],
      checkedAt,
    };
  }

  if (params.globalEmergencyHold) {
    reasons.push('Global emergency compliance hold is active across all jurisdictions.');
  }

  if (params.compound.regulatoryClass === 'approved_prescription') {
    reasons.push(
      'Approved prescription medicinal products are strictly segregated from general research-material procurement.'
    );
  }

  if (!params.eligibility) {
    return {
      allowed: false,
      state: 'unlisted',
      reasons: [
        ...reasons,
        'No jurisdiction compliance review exists yet; default status is unavailable pending review.',
      ],
      checkedAt,
    };
  }

  const state = params.eligibility.state;

  if (state !== 'active') {
    reasons.push(
      `Current compound × jurisdiction state is "${ELIGIBILITY_STATE_LABELS[state]}". Only "Active" materials may enter procurement.`
    );
  }

  if (!params.eligibility.legalBasis || params.eligibility.legalBasis.trim().length < 10) {
    reasons.push('Documented legal basis is incomplete.');
  }

  if (!params.eligibility.approvedBy) {
    reasons.push('Authorised reviewer sign-off is missing.');
  }

  if (!params.eligibility.expiresAt || Date.parse(params.eligibility.expiresAt) <= Date.parse(checkedAt)) {
    reasons.push('Jurisdiction compliance approval has expired or lacks an expiry date.');
  }

  if (!params.institution) {
    reasons.push('No verified institutional account is attached to this session.');
  } else {
    if (params.institution.status !== 'verified') {
      reasons.push(`Institution status is "${params.institution.status}". Verification is required prior to RFQ.`);
    }
    if (params.institution.jurisdiction !== params.eligibility.jurisdiction) {
      reasons.push(
        `Institution jurisdiction (${params.institution.jurisdiction}) does not match target clearance (${params.eligibility.jurisdiction}).`
      );
    }
  }

  return {
    allowed: reasons.length === 0,
    state,
    reasons,
    checkedAt,
  };
}

export interface ComparisonGapSummary {
  totalFieldsChecked: number;
  unverifiedCount: number;
  missingItems: { compoundSlug: string; field: string }[];
  hasIdentityOverlapWarning: boolean;
  distinctFamilyNote: string | null;
}

export function analyzeComparisonGaps(selected: Compound[]): ComparisonGapSummary {
  const missingItems: { compoundSlug: string; field: string }[] = [];
  for (const c of selected) {
    for (const gap of c.missingOrUnverified) {
      missingItems.push({ compoundSlug: c.slug, field: gap });
    }
    if (!c.uniprotId) {
      missingItems.push({ compoundSlug: c.slug, field: 'UniProt parent protein mapping absent' });
    }
    if (!c.casSalt) {
      missingItems.push({ compoundSlug: c.slug, field: 'Salt-form CAS identifier not separately established' });
    }
  }

  const slugs = new Set(selected.map((c) => c.slug));
  const hasTb500AndTb4 = slugs.has('tb-500') && slugs.has('thymosin-beta-4');
  const hasBpcWithTb = slugs.has('bpc-157') && (slugs.has('tb-500') || slugs.has('thymosin-beta-4'));

  let distinctFamilyNote: string | null = null;
  if (hasTb500AndTb4) {
    distinctFamilyNote =
      'TB-500 (Ac-LKKTETQ, 7 aa, 889.02 Da, CAS 885340-08-9) and full-length Thymosin β4 (43 aa, ~4,963.5 Da, CAS 77591-33-4) are chemically distinct molecules. Clinical and preclinical evidence must never be transferred across these two entries.';
  } else if (hasBpcWithTb) {
    distinctFamilyNote =
      'BPC-157 and Thymosin β4-family peptides represent unrelated primary sequences and molecular targets. Keep analytical records and evidence classifications strictly segregated.';
  }

  return {
    totalFieldsChecked: selected.length * 10,
    unverifiedCount: missingItems.length,
    missingItems,
    hasIdentityOverlapWarning: hasTb500AndTb4 || hasBpcWithTb,
    distinctFamilyNote,
  };
}

// Simple bounded in-memory sliding-window rate limiter for API mutations
const rateBuckets = new Map<string, number[]>();

export function checkRateLimit(
  key: string,
  maxRequests = 30,
  windowMs = 60_000,
  nowMs = Date.now()
): { allowed: boolean; remaining: number } {
  const history = (rateBuckets.get(key) ?? []).filter((t) => nowMs - t < windowMs);
  if (history.length >= maxRequests) {
    rateBuckets.set(key, history);
    return { allowed: false, remaining: 0 };
  }
  history.push(nowMs);
  rateBuckets.set(key, history);
  if (rateBuckets.size > 500) {
    for (const [k, vals] of rateBuckets.entries()) {
      if (vals.every((t) => nowMs - t >= windowMs)) rateBuckets.delete(k);
    }
  }
  return { allowed: true, remaining: Math.max(0, maxRequests - history.length) };
}
