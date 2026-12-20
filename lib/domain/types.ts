export type JurisdictionCode = 'US' | 'IN' | 'UK' | 'EU';

export type EligibilityState =
  | 'discovery'
  | 'legal_review'
  | 'document_review'
  | 'jurisdiction_approval'
  | 'active'
  | 'suspended'
  | 'rejected'
  | 'expired';

export type RegulatoryClass =
  | 'approved_prescription'
  | 'investigational_therapy'
  | 'unapproved_research'
  | 'cosmetic_topical_ingredient';

export type EvidenceTier =
  | 'Approved Labelled Therapy'
  | 'Phase 3 Clinical'
  | 'Phase 2 Clinical'
  | 'Early Human / Pilot'
  | 'Preclinical Only';

export type UserRole =
  | 'public'
  | 'researcher'
  | 'procurement_officer'
  | 'institution_admin'
  | 'compliance_reviewer'
  | 'platform_admin';

export interface PrimaryReference {
  id: string;
  source: string;
  title: string;
  year: number;
  url: string;
  identifier?: string;
}

export interface ClinicalTrialRecord {
  nctId: string;
  title: string;
  phase: string;
  status: string;
  sponsor: string;
  summary: string;
  lastChecked: string;
}

export interface JurisdictionNote {
  jurisdiction: JurisdictionCode;
  authority: string;
  classification: string;
  legalBasisRequired: string;
  summary: string;
  reviewDate: string;
}

export interface Compound {
  slug: string;
  code: string;
  name: string;
  fullName: string;
  category:
    | 'Core Tissue & Matrix'
    | 'Metabolic & Incretin'
    | 'Endocrine & Growth Axis'
    | 'Neuroactive & Regulatory'
    | 'Mitochondrial & Longevity'
    | 'Dermatological & Copper'
    | 'Melanocortin & Sexual Health';
  isPriorityCore: boolean;
  regulatoryClass: RegulatoryClass;
  evidenceTier: EvidenceTier;
  sequenceOneLetter: string;
  sequenceThreeLetter: string;
  residueCount: number;
  modifications: string;
  molecularFormula: string;
  molecularWeight: number;
  molecularWeightSaltForm?: string | null;
  chemicalFormNote?: string;
  casFreeBase: string;
  casSalt?: string | null;
  pubchemCid: string;
  uniprotId: string | null;
  wadaClass: string;
  wadaStatus: string;
  uspMonograph: string;
  distinctIdentityNote?: string;
  summary: string;
  biologicalMechanisms: string[];
  preclinicalEvidence: string;
  humanClinicalEvidence: string;
  safetyUncertainties: string[];
  missingOrUnverified: string[];
  clinicalTrials: ClinicalTrialRecord[];
  jurisdictionNotes: Record<JurisdictionCode, JurisdictionNote>;
  references: PrimaryReference[];
  visualMotif: 'helix' | 'beta_loop' | 'cyclic_ring' | 'linear_chain' | 'copper_chelate' | 'lipidated_helix';
  accentHex: string;
  reviewedAt: string;
}

export interface JurisdictionEligibility {
  id: string; // `${compoundSlug}:${jurisdiction}`
  compoundSlug: string;
  jurisdiction: JurisdictionCode;
  state: EligibilityState;
  legalBasis: string;
  requiredLicences: string[];
  reviewerNote: string;
  approvedBy: string | null;
  approvedAt: string | null;
  expiresAt: string | null;
  updatedAt: string;
}

export interface SupplierRecord {
  id: string;
  code: string;
  name: string;
  country: string;
  city: string;
  accreditations: string[];
  auditStatus: 'Qualified (Demo)' | 'Under Review (Demo)' | 'Suspended (Demo)';
  lastAuditDate: string;
  capabilities: string[];
  isSyntheticDemo: true;
}

export interface ChromatogramPoint {
  timeMin: number;
  uv214: number;
}

export interface MassSpecPeak {
  mz: number;
  intensity: number;
  label: string;
}

export interface BatchLot {
  id: string;
  lotNumber: string;
  compoundSlug: string;
  supplierId: string;
  synthesisDate: string;
  saltForm: string;
  appearance: string;
  hplcPurityPercent: number | null;
  esiMsObservedDa: number | null;
  esiMsTheoreticalDa: number;
  waterContentPercent: number | null;
  tfaContentPercent: number | null;
  endotoxinEuPerMg: string;
  verificationStatus: 'Documented (Synthetic Demo)' | 'Quarantined (Synthetic Demo)' | 'Pending Review (Synthetic Demo)';
  sha256Digest: string;
  chromatogram: ChromatogramPoint[];
  massSpectrum: MassSpecPeak[];
  documentHistory: {
    version: string;
    date: string;
    action: string;
    author: string;
  }[];
  isSyntheticDemo: true;
}

export interface IntelligenceEntry {
  id: string;
  slug: string;
  title: string;
  category: 'Regulatory' | 'Clinical Trial' | 'Publication' | 'Anti-Doping' | 'Analytical Standard';
  authority: string;
  publishedDate: string;
  jurisdictions: JurisdictionCode[];
  relatedCompounds: string[];
  eventDate?: string;
  evidenceGrade: 'Primary Regulatory Record' | 'Peer-Reviewed / Conference' | 'Registered Trial Update' | 'Enforcement Advisory';
  summary: string;
  keyTakeaways: string[];
  sourceUrl: string;
  isSyntheticDemo: false;
}

export interface InstitutionAccount {
  id: string;
  name: string;
  type: 'Academic University' | 'Licensed Biotech R&D' | 'Analytical Contract Lab' | 'Hospital Research Dept';
  jurisdiction: JurisdictionCode;
  registrationId: string;
  licenceReference: string;
  contactEmail: string;
  status: 'pending_review' | 'verified' | 'suspended' | 'rejected';
  submittedDocuments: string[];
  reviewerNotes: string;
  createdAt: string;
  updatedAt: string;
  isSyntheticDemo: boolean;
}

export interface RfqItem {
  compoundSlug: string;
  jurisdiction: JurisdictionCode;
  quantityMg: number;
  intendedUseStatement: string;
  eligibilityCheckAtAdd: EligibilityState;
}

export interface RfqRecord {
  id: string;
  referenceCode: string;
  institutionId: string;
  institutionName: string;
  jurisdiction: JurisdictionCode;
  status: 'draft' | 'submitted' | 'quoted' | 'blocked_compliance' | 'approved_po';
  items: RfqItem[];
  quotationAmountUsd: number | null;
  complianceSnapshot: string;
  createdAt: string;
  updatedAt: string;
  isSyntheticDemo: boolean;
}

export interface PurchaseOrder {
  id: string;
  poNumber: string;
  rfqId: string;
  institutionId: string;
  institutionName: string;
  compoundSlug: string;
  lotNumber: string;
  jurisdiction: JurisdictionCode;
  quantityMg: number;
  totalUsd: number;
  shipmentStatus: 'documentation_hold' | 'cold_chain_prepared' | 'customs_clearance' | 'delivered';
  milestones: {
    label: string;
    date: string;
    completed: boolean;
    note: string;
  }[];
  createdAt: string;
  isSyntheticDemo: boolean;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  actorRole: UserRole;
  action: string;
  entityType: 'eligibility' | 'institution' | 'rfq' | 'po' | 'system' | 'auth' | 'lot';
  entityId: string;
  summary: string;
  prevHash: string;
  hash: string;
}

export interface SessionInfo {
  authenticated: boolean;
  role: UserRole;
  actorLabel: string;
  institutionId: string | null;
  adminClaimed: boolean;
  envPasscodeConfigured: boolean;
}

export interface EligibilityDecision {
  allowed: boolean;
  state: EligibilityState | 'unlisted';
  reasons: string[];
  checkedAt: string;
}
