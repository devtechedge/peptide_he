import test from 'node:test';
import assert from 'node:assert/strict';
import { COMPOUNDS } from './compounds-data';
import {
  annotateResidues,
  extractCanonicalResidues,
  filterAndSortCompounds,
  formatMass,
  formatMolecularFormula,
  getCoreTriad,
  parseSaltFormMass,
} from './chemistry';

test('formatMolecularFormula converts stoichiometric counts to unicode subscripts', () => {
  assert.equal(formatMolecularFormula('C62H98N16O22'), 'C₆₂H₉₈N₁₆O₂₂');
  assert.equal(formatMolecularFormula('C38H68N10O14'), 'C₃₈H₆₈N₁₀O₁₄');
  assert.equal(formatMolecularFormula('C212H350N56O78S'), 'C₂₁₂H₃₅₀N₅₆O₇₈S');
  assert.equal(
    formatMolecularFormula('C152H252N44O42 (no DAC)'),
    'C₁₅₂H₂₅₂N₄₄O₄₂ (no DAC)'
  );
});

test('getCoreTriad verifies exact LKKTETQ subsequence placement inside Thymosin beta-4', () => {
  const triad = getCoreTriad();
  assert.equal(triad.bpc157.residueCount, 15);
  assert.equal(triad.tb500.residueCount, 7);
  assert.equal(triad.tb4.residueCount, 43);
  assert.equal(triad.tb500OffsetInTb4, 17);
  assert.equal(triad.tb500EndInTb4, 23);
  assert.equal(triad.tb4ToTb500MassRatio, 5.58);
  assert.equal(triad.tb500AcetateApproxMw, 949.1);
  assert.equal(formatMass(triad.tb4.molecularWeight), '4,963.50 g/mol');
});

test('annotateResidues labels canonical domains accurately for the core triad', () => {
  const triad = getCoreTriad();
  const bpc = annotateResidues(triad.bpc157);
  assert.equal(bpc.length, 15);
  assert.deepEqual(
    bpc.filter((r) => r.domain === 'proline_core').map((r) => `${r.letter}${r.position}`),
    ['P3', 'P4', 'P5']
  );

  const tb500 = annotateResidues(triad.tb500);
  assert.equal(tb500.length, 7);
  assert.equal(tb500[0].position, 17);
  assert.equal(tb500[6].position, 23);
  assert.ok(tb500.every((r) => r.domain === 'lkktetq'));

  const tb4 = annotateResidues(triad.tb4);
  assert.equal(tb4.length, 43);
  assert.equal(
    tb4.filter((r) => r.domain === 'sdkp').map((r) => r.letter).join(''),
    'SDKP'
  );
  assert.equal(
    tb4.filter((r) => r.domain === 'lkktetq').map((r) => r.letter).join(''),
    'LKKTETQ'
  );
});

test('extractCanonicalResidues and parseSaltFormMass handle real-world notations', () => {
  assert.equal(extractCanonicalResidues('Ac-LKKTETQ').join(''), 'LKKTETQ');
  assert.equal(
    parseSaltFormMass('~949.1 g/mol (TB-500 Acetate, C38H68N10O14 · CH3COOH)'),
    949.1
  );
  assert.equal(parseSaltFormMass(null), null);
});

test('filterAndSortCompounds supports search by sequence, CAS, category, and sorting', () => {
  const bySeq = filterAndSortCompounds(COMPOUNDS, {
    query: 'lkktetq',
    category: 'All',
    regulatoryClass: 'all',
    evidenceTier: 'all',
    sortBy: 'code',
  });
  assert.ok(bySeq.some((c) => c.slug === 'tb-500'));
  assert.ok(bySeq.some((c) => c.slug === 'thymosin-beta-4'));

  const bySaltCas = filterAndSortCompounds(COMPOUNDS, {
    query: '1628202-19-6',
    category: 'All',
    regulatoryClass: 'all',
    evidenceTier: 'all',
    sortBy: 'code',
  });
  assert.deepEqual(bySaltCas.map((c) => c.slug), ['bpc-157']);

  const sortedByMw = filterAndSortCompounds(COMPOUNDS, {
    query: '',
    category: 'Core Tissue & Matrix',
    regulatoryClass: 'all',
    evidenceTier: 'all',
    sortBy: 'mw',
  });
  for (let i = 1; i < sortedByMw.length; i++) {
    assert.ok(sortedByMw[i - 1].molecularWeight <= sortedByMw[i].molecularWeight);
  }
});

test('all 18 catalogue compounds have unique codes, slugs, and positive MW', () => {
  const slugs = new Set<string>();
  const codes = new Set<string>();
  for (const c of COMPOUNDS) {
    assert.ok(!slugs.has(c.slug), `Duplicate slug ${c.slug}`);
    assert.ok(!codes.has(c.code), `Duplicate code ${c.code}`);
    assert.ok(c.molecularWeight > 0, `Invalid MW for ${c.slug}`);
    assert.ok(c.residueCount > 0, `Invalid residue count for ${c.slug}`);
    slugs.add(c.slug);
    codes.add(c.code);
  }
  assert.equal(COMPOUNDS.length, 18);
});
