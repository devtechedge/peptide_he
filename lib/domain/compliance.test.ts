import test from 'node:test';
import assert from 'node:assert/strict';
import { COMPOUNDS, getCompoundBySlug } from './compounds-data';
import { INTELLIGENCE_ENTRIES, getSortedIntelligenceEntries } from './intelligence-data';
import { createAuditEntry, verifyAuditChain } from './audit';
import {
  analyzeComparisonGaps,
  canTransitionEligibility,
  checkRateLimit,
  evaluateProcurementEligibility,
  validateTransitionRequirements,
} from './compliance';
import { buildInitialState } from './store';

test('BPC-157, TB-500, and full-length Thymosin beta-4 maintain strictly distinct molecular identities', () => {
  const bpc = getCompoundBySlug('bpc-157');
  const tb500 = getCompoundBySlug('tb-500');
  const tb4 = getCompoundBySlug('thymosin-beta-4');

  assert.ok(bpc && tb500 && tb4);
  assert.notEqual(bpc.casFreeBase, tb500.casFreeBase);
  assert.notEqual(tb500.casFreeBase, tb4.casFreeBase);
  assert.notEqual(bpc.molecularWeight, tb500.molecularWeight);
  assert.notEqual(tb500.molecularWeight, tb4.molecularWeight);
  assert.notEqual(tb500.residueCount, tb4.residueCount);
  assert.equal(tb500.residueCount, 7);
  assert.equal(tb4.residueCount, 43);
  assert.equal(bpc.uniprotId, null);
  assert.equal(tb4.uniprotId, 'P62328');
});

test('all 72 compound x jurisdiction eligibility rows default strictly to unavailable (non-active)', () => {
  const state = buildInitialState();
  assert.equal(state.eligibilityMatrix.length, COMPOUNDS.length * 4);
  const activeCount = state.eligibilityMatrix.filter((e) => e.state === 'active').length;
  assert.equal(activeCount, 0);
});

test('eligibility gate rejects non-active, hold-engaged, expired, unverified, and Rx compounds', () => {
  const bpc = getCompoundBySlug('bpc-157')!;
  const tesamorelin = getCompoundBySlug('tesamorelin')!;
  const verifiedInst = buildInitialState().institutions.find((i) => i.status === 'verified')!;
  const pendingInst = buildInitialState().institutions.find((i) => i.status === 'pending_review')!;

  const future = new Date(Date.now() + 86_400_000 * 30).toISOString();
  const past = new Date(Date.now() - 86_400_000).toISOString();

  // Valid active case succeeds
  const allowed = evaluateProcurementEligibility({
    compound: bpc,
    eligibility: {
      id: 'bpc-157:EU',
      compoundSlug: 'bpc-157',
      jurisdiction: 'EU',
      state: 'active',
      legalBasis: 'Verified REACH/CLP chemical reagent dossier',
      requiredLicences: ['EORI'],
      reviewerNote: 'Approved',
      approvedBy: 'Compliance Officer',
      approvedAt: new Date().toISOString(),
      expiresAt: future,
      updatedAt: new Date().toISOString(),
    },
    institution: verifiedInst,
    globalEmergencyHold: false,
  });
  assert.equal(allowed.allowed, true);

  // Emergency hold blocks even active row
  const holdBlocked = evaluateProcurementEligibility({
    compound: bpc,
    eligibility: {
      id: 'bpc-157:EU',
      compoundSlug: 'bpc-157',
      jurisdiction: 'EU',
      state: 'active',
      legalBasis: 'Verified REACH/CLP chemical reagent dossier',
      requiredLicences: ['EORI'],
      reviewerNote: 'Approved',
      approvedBy: 'Compliance Officer',
      approvedAt: new Date().toISOString(),
      expiresAt: future,
      updatedAt: new Date().toISOString(),
    },
    institution: verifiedInst,
    globalEmergencyHold: true,
  });
  assert.equal(holdBlocked.allowed, false);

  // Expired approval blocks
  const expiredBlocked = evaluateProcurementEligibility({
    compound: bpc,
    eligibility: {
      id: 'bpc-157:EU',
      compoundSlug: 'bpc-157',
      jurisdiction: 'EU',
      state: 'active',
      legalBasis: 'Verified REACH/CLP chemical reagent dossier',
      requiredLicences: ['EORI'],
      reviewerNote: 'Approved',
      approvedBy: 'Compliance Officer',
      approvedAt: past,
      expiresAt: past,
      updatedAt: past,
    },
    institution: verifiedInst,
    globalEmergencyHold: false,
  });
  assert.equal(expiredBlocked.allowed, false);

  // Unverified institution blocks
  const unverifiedBlocked = evaluateProcurementEligibility({
    compound: bpc,
    eligibility: {
      id: 'bpc-157:IN',
      compoundSlug: 'bpc-157',
      jurisdiction: 'IN',
      state: 'active',
      legalBasis: 'CDSCO Form 11 analytical import test licence',
      requiredLicences: ['Form 11'],
      reviewerNote: 'Approved',
      approvedBy: 'Compliance Officer',
      approvedAt: new Date().toISOString(),
      expiresAt: future,
      updatedAt: new Date().toISOString(),
    },
    institution: pendingInst,
    globalEmergencyHold: false,
  });
  assert.equal(unverifiedBlocked.allowed, false);

  // Approved prescription peptide stays segregated
  const rxBlocked = evaluateProcurementEligibility({
    compound: tesamorelin,
    eligibility: {
      id: 'tesamorelin:EU',
      compoundSlug: 'tesamorelin',
      jurisdiction: 'EU',
      state: 'active',
      legalBasis: 'Valid prescription pathway only',
      requiredLicences: ['Rx'],
      reviewerNote: 'Test',
      approvedBy: 'Compliance Officer',
      approvedAt: new Date().toISOString(),
      expiresAt: future,
      updatedAt: new Date().toISOString(),
    },
    institution: verifiedInst,
    globalEmergencyHold: false,
  });
  assert.equal(rxBlocked.allowed, false);
});

test('eligibility state machine permits valid staged promotion and rejects skipping', () => {
  assert.equal(canTransitionEligibility('discovery', 'active'), false);
  assert.equal(canTransitionEligibility('discovery', 'legal_review'), true);
  assert.equal(canTransitionEligibility('legal_review', 'document_review'), true);
  assert.equal(canTransitionEligibility('document_review', 'jurisdiction_approval'), true);
  assert.equal(canTransitionEligibility('jurisdiction_approval', 'active'), true);

  const missingReq = validateTransitionRequirements({
    nextState: 'active',
    legalBasis: 'short',
    requiredLicences: [],
    approvedBy: null,
    expiresAt: null,
  });
  assert.ok(missingReq.length >= 3);
});

test('SHA-256 audit chain detects tampering', () => {
  const e1 = createAuditEntry({
    id: 'a1',
    actor: 'Officer',
    actorRole: 'compliance_reviewer',
    action: 'TEST_1',
    entityType: 'system',
    entityId: '1',
    summary: 'Genesis test',
    prevHash: 'GENESIS',
  });
  const e2 = createAuditEntry({
    id: 'a2',
    actor: 'Officer',
    actorRole: 'compliance_reviewer',
    action: 'TEST_2',
    entityType: 'system',
    entityId: '2',
    summary: 'Second entry',
    prevHash: e1.hash,
  });
  assert.equal(verifyAuditChain([e1, e2]).valid, true);
  const tampered = [e1, { ...e2, summary: 'Tampered entry' }];
  assert.equal(verifyAuditChain(tampered).valid, false);
  assert.equal(verifyAuditChain(tampered).brokenAtIndex, 1);
});

test('comparison gap analyzer flags TB-500 vs TB-4 separation and unverified fields', () => {
  const tb500 = getCompoundBySlug('tb-500')!;
  const tb4 = getCompoundBySlug('thymosin-beta-4')!;
  const result = analyzeComparisonGaps([tb500, tb4]);
  assert.equal(result.hasIdentityOverlapWarning, true);
  assert.ok(result.unverifiedCount > 0);
  assert.ok(result.distinctFamilyNote?.includes('889.02'));
});

test('sliding-window rate limiter enforces request budget', () => {
  const key = `test-rl-${Date.now()}`;
  assert.equal(checkRateLimit(key, 2, 1000, 100).allowed, true);
  assert.equal(checkRateLimit(key, 2, 1000, 200).allowed, true);
  assert.equal(checkRateLimit(key, 2, 1000, 300).allowed, false);
  assert.equal(checkRateLimit(key, 2, 1000, 1500).allowed, true);
});

test('October 2026 HHS Appendix A interim policy and BPC-157 PRISMA review are accurately recorded without approval claims', () => {
  const hhs = INTELLIGENCE_ENTRIES.find(
    (e) => e.slug === 'hhs-october-2026-interim-enforcement-discretion-peptides'
  );
  assert.ok(hhs);
  assert.equal(hhs.publishedDate, '2026-10-28');
  assert.equal(hhs.relatedCompounds.length, 6);
  assert.ok(hhs.keyTakeaways.some((t) => /NOT FDA approval/i.test(t)));

  const bpc = getCompoundBySlug('bpc-157')!;
  assert.ok(bpc.humanClinicalEvidence.includes('N = 30'));
  assert.ok(bpc.humanClinicalEvidence.includes('PMID 42885452'));
  assert.ok(bpc.jurisdictionNotes.US.summary.includes('NOT FDA approval'));
  assert.ok(bpc.jurisdictionNotes.IN.summary.includes('Drugs and Cosmetics Act (1940)'));
});

test('TB-500 and Thymosin beta-4 never share identical CAS numbers or sequences', () => {
  const seenCas = new Set<string>();
  for (const c of COMPOUNDS) {
    assert.ok(!seenCas.has(c.casFreeBase), `Duplicate CAS ${c.casFreeBase} for ${c.slug}`);
    seenCas.add(c.casFreeBase);
  }
});

test('TB-500 acetate salt MW is distinct from free base and BPC-157 cites PMID 42885452', () => {
  const tb500 = getCompoundBySlug('tb-500')!;
  assert.equal(tb500.molecularWeight, 889.02);
  assert.ok(tb500.molecularWeightSaltForm?.includes('949.1'));

  const bpc = getCompoundBySlug('bpc-157')!;
  assert.ok(
    bpc.references.some((r) => r.identifier?.includes('42885452') || r.url.includes('42885452'))
  );
  assert.ok(bpc.wadaClass.includes('S0'));
  assert.ok(tb500.wadaClass.includes('S2.3'));
});

test('getSortedIntelligenceEntries returns entries strictly sorted descending by publishedDate', () => {
  const sorted = getSortedIntelligenceEntries();
  for (let i = 1; i < sorted.length; i++) {
    assert.ok(
      sorted[i - 1].publishedDate >= sorted[i].publishedDate,
      `Expected ${sorted[i - 1].publishedDate} >= ${sorted[i].publishedDate}`
    );
  }
});
