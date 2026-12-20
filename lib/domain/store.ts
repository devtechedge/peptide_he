import fs from 'node:fs';
import path from 'node:path';
import { COMPOUNDS } from './compounds-data';
import { createAuditEntry } from './audit';
import { JURISDICTIONS } from './compliance';
import type {
  AuditLogEntry,
  EligibilityState,
  InstitutionAccount,
  JurisdictionCode,
  JurisdictionEligibility,
  PurchaseOrder,
  RfqRecord,
} from './types';

export interface KallistoDatabaseState {
  version: number;
  globalEmergencyHold: boolean;
  adminPasscodeHash: string | null;
  adminEmail: string | null;
  eligibilityMatrix: JurisdictionEligibility[];
  institutions: InstitutionAccount[];
  rfqs: RfqRecord[];
  purchaseOrders: PurchaseOrder[];
  auditLog: AuditLogEntry[];
}

const DATA_FILE = path.resolve(process.cwd(), 'data', 'kallisto-store.json');

export function buildInitialState(): KallistoDatabaseState {
  const now = '2026-12-20T04:00:00.000Z';

  // EVERY compound × jurisdiction combination defaults strictly to UNAVAILABLE
  // pending documented legal basis, licence requirements, and authorised reviewer approval.
  const eligibilityMatrix: JurisdictionEligibility[] = [];
  for (const compound of COMPOUNDS) {
    for (const jur of JURISDICTIONS) {
      let state: EligibilityState = 'discovery';
      if (compound.regulatoryClass === 'approved_prescription') {
        state = 'suspended'; // Segregated from unapproved research-material procurement
      } else if (compound.isPriorityCore) {
        state = jur.code === 'EU' ? 'document_review' : 'legal_review';
      } else if (compound.regulatoryClass === 'investigational_therapy') {
        state = 'legal_review';
      }

      const jNote = compound.jurisdictionNotes[jur.code];
      eligibilityMatrix.push({
        id: `${compound.slug}:${jur.code}`,
        compoundSlug: compound.slug,
        jurisdiction: jur.code,
        state,
        legalBasis: jNote.legalBasisRequired,
        requiredLicences:
          jur.code === 'IN'
            ? ['CDSCO Form 11 Test Licence', 'DSIR Certificate (Academic)']
            : jur.code === 'US'
            ? ['Institutional R&D Entity Verification', 'Non-Clinical Use Undertaking']
            : jur.code === 'UK'
            ? ['Verified B2B Lab Consignee', 'SDS & HMR 2012 Declaration']
            : ['EU REACH/CLP Safety Documentation', 'Verified Lab EORI'],
        reviewerNote:
          compound.regulatoryClass === 'approved_prescription'
            ? 'Segregated approved prescription medicinal product — excluded from general RUO procurement.'
            : 'Pending formal legal and compliance reviewer approval. Unavailable for procurement by default.',
        approvedBy: null,
        approvedAt: null,
        expiresAt: null,
        updatedAt: now,
      });
    }
  }

  const institutions: InstitutionAccount[] = [
    {
      id: 'inst-demo-helvetica',
      name: 'Helvetica Peptide Analytics Lab (Synthetic Demo)',
      type: 'Analytical Contract Lab',
      jurisdiction: 'EU',
      registrationId: 'DEMO-CHE-402.881.201',
      licenceReference: 'DEMO-REACH-LAB-2026-09',
      contactEmail: 'procurement@helvetica-demo.invalid',
      status: 'verified',
      submittedDocuments: ['Institutional Registry Extract (Demo)', 'ISO/IEC 17025 Scope Summary (Demo)', 'Non-Clinical Undertaking (Demo)'],
      reviewerNotes: 'Synthetic demonstration institution pre-verified for evaluating procurement & RBAC workflows.',
      createdAt: '2026-10-01T08:00:00.000Z',
      updatedAt: '2026-10-14T11:20:00.000Z',
      isSyntheticDemo: true,
    },
    {
      id: 'inst-demo-deccan',
      name: 'Deccan Molecular Research Institute (Synthetic Demo)',
      type: 'Academic University',
      jurisdiction: 'IN',
      registrationId: 'DEMO-DSIR-IN-2026-114',
      licenceReference: 'DEMO-CDSCO-F11-PENDING',
      contactEmail: 'labops@deccan-demo.invalid',
      status: 'pending_review',
      submittedDocuments: ['DSIR Recognition Copy (Demo)', 'Form 11 Draft Filing (Demo)'],
      reviewerNotes: 'Awaiting compliance reviewer verification of Form 11 Test Licence issuance.',
      createdAt: '2026-12-08T09:15:00.000Z',
      updatedAt: '2026-12-08T09:15:00.000Z',
      isSyntheticDemo: true,
    },
  ];

  const rfqs: RfqRecord[] = [
    {
      id: 'rfq-demo-001',
      referenceCode: 'RFQ-DEMO-2026-0041',
      institutionId: 'inst-demo-helvetica',
      institutionName: 'Helvetica Peptide Analytics Lab (Synthetic Demo)',
      jurisdiction: 'EU',
      status: 'blocked_compliance',
      items: [
        {
          compoundSlug: 'bpc-157',
          jurisdiction: 'EU',
          quantityMg: 50,
          intendedUseStatement: 'LC-QTOF reference retention calibration (non-clinical in-vitro only)',
          eligibilityCheckAtAdd: 'document_review',
        },
      ],
      quotationAmountUsd: null,
      complianceSnapshot: 'Blocked by default-deny compliance gate: bpc-157:EU is in document_review state pending authorised approval.',
      createdAt: '2026-12-12T10:30:00.000Z',
      updatedAt: '2026-12-12T10:30:00.000Z',
      isSyntheticDemo: true,
    },
  ];

  const purchaseOrders: PurchaseOrder[] = [
    {
      id: 'po-demo-001',
      poNumber: 'PO-DEMO-2026-0007',
      rfqId: 'rfq-demo-archive',
      institutionId: 'inst-demo-helvetica',
      institutionName: 'Helvetica Peptide Analytics Lab (Synthetic Demo)',
      compoundSlug: 'ghk-cu',
      lotNumber: 'DEMO-KM009-REF',
      jurisdiction: 'EU',
      quantityMg: 250,
      totalUsd: 680,
      shipmentStatus: 'documentation_hold',
      milestones: [
        { label: 'Compliance Gate Verified', date: '2026-12-01', completed: true, note: 'Synthetic demo historical reference record' },
        { label: 'COA & SDS Packet Issued', date: '2026-12-03', completed: true, note: 'SHA-256 packet archived in Provenance Centre' },
        { label: 'Cold-Chain Dispatch (2–8 °C)', date: 'Pending', completed: false, note: 'Awaiting customs confirmation' },
        { label: 'Institutional Receiving', date: 'Pending', completed: false, note: 'Signature required from verified lab officer' },
      ],
      createdAt: '2026-12-01T14:00:00.000Z',
      isSyntheticDemo: true,
    },
  ];

  const a1 = createAuditEntry({
    id: 'aud-0001',
    timestamp: '2026-12-01T09:00:00.000Z',
    actor: 'System Genesis',
    actorRole: 'platform_admin',
    action: 'REGISTRY_INITIALIZED',
    entityType: 'system',
    entityId: 'kallisto-core',
    summary: `Initialized ${COMPOUNDS.length * JURISDICTIONS.length} compound × jurisdiction compliance records in default-unavailable posture.`,
    prevHash: 'GENESIS',
  });

  const a2 = createAuditEntry({
    id: 'aud-0002',
    timestamp: '2026-12-12T10:30:00.000Z',
    actor: 'Compliance Gate',
    actorRole: 'compliance_reviewer',
    action: 'RFQ_BLOCKED_DEFAULT_DENY',
    entityType: 'rfq',
    entityId: 'rfq-demo-001',
    summary: 'Blocked synthetic demo RFQ-DEMO-2026-0041 (bpc-157:EU) because jurisdiction state is document_review.',
    prevHash: a1.hash,
  });

  return {
    version: 1,
    globalEmergencyHold: false,
    adminPasscodeHash: null,
    adminEmail: null,
    eligibilityMatrix,
    institutions,
    rfqs,
    purchaseOrders,
    auditLog: [a1, a2],
  };
}

declare global {
  var _kallistoDbState: KallistoDatabaseState | undefined;
}

export function getStore(): KallistoDatabaseState {
  if (global._kallistoDbState) return global._kallistoDbState;
  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, 'utf8');
      const parsed = JSON.parse(raw) as KallistoDatabaseState;
      if (parsed && Array.isArray(parsed.eligibilityMatrix) && Array.isArray(parsed.auditLog)) {
        global._kallistoDbState = parsed;
        return parsed;
      }
    }
  } catch (err) {
    console.warn('Could not read persisted store, initializing fresh state:', err);
  }
  const initial = buildInitialState();
  global._kallistoDbState = initial;
  saveStore(initial);
  return initial;
}

export function saveStore(state: KallistoDatabaseState): void {
  global._kallistoDbState = state;
  try {
    const dir = path.dirname(DATA_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    const tmp = `${DATA_FILE}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(state, null, 2), 'utf8');
    fs.renameSync(tmp, DATA_FILE);
  } catch (err) {
    // Graceful fallback when running on read-only container filesystem
    console.warn('Store persisted in memory only (filesystem unavailable):', err);
  }
}

export function appendAudit(
  state: KallistoDatabaseState,
  params: Omit<Parameters<typeof createAuditEntry>[0], 'id' | 'prevHash'>
): AuditLogEntry {
  const prevHash = state.auditLog.length > 0 ? state.auditLog[state.auditLog.length - 1].hash : 'GENESIS';
  const entry = createAuditEntry({
    id: `aud-${String(state.auditLog.length + 1).padStart(4, '0')}`,
    prevHash,
    ...params,
  });
  state.auditLog.push(entry);
  return entry;
}

export function resetStore(): KallistoDatabaseState {
  const existingHash = global._kallistoDbState?.adminPasscodeHash ?? null;
  const existingEmail = global._kallistoDbState?.adminEmail ?? null;
  const fresh = buildInitialState();
  fresh.adminPasscodeHash = existingHash;
  fresh.adminEmail = existingEmail;
  appendAudit(fresh, {
    actor: 'Administrator',
    actorRole: 'platform_admin',
    action: 'DEMO_STATE_RESET',
    entityType: 'system',
    entityId: 'kallisto-core',
    summary: 'Workspace records reset to default-unavailable compliance baseline.',
  });
  saveStore(fresh);
  return fresh;
}

export function getEligibilityRecord(
  state: KallistoDatabaseState,
  compoundSlug: string,
  jurisdiction: JurisdictionCode
): JurisdictionEligibility | undefined {
  return state.eligibilityMatrix.find(
    (e) => e.compoundSlug === compoundSlug && e.jurisdiction === jurisdiction
  );
}
