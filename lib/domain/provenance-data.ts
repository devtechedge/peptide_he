import type { BatchLot, ChromatogramPoint, MassSpecPeak, SupplierRecord } from './types';

function makeChromatogram(mainRt: number, purity: number): ChromatogramPoint[] {
  const points: ChromatogramPoint[] = [];
  const mainAmp = 980;
  const impurityAmp = (100 - purity) * 26;
  for (let i = 0; i <= 60; i++) {
    const t = Number((i * 0.25).toFixed(2));
    const base = 6 + Math.sin(t * 0.6) * 1.4;
    const solvent = 110 * Math.exp(-Math.pow((t - 1.45) / 0.19, 2));
    const main = mainAmp * Math.exp(-Math.pow((t - mainRt) / 0.26, 2));
    const imp1 = impurityAmp * 0.65 * Math.exp(-Math.pow((t - (mainRt - 1.15)) / 0.22, 2));
    const imp2 = impurityAmp * 0.35 * Math.exp(-Math.pow((t - (mainRt + 1.35)) / 0.24, 2));
    points.push({ timeMin: t, uv214: Number((base + solvent + main + imp1 + imp2).toFixed(1)) });
  }
  return points;
}

function makeMassSpectrum(mw: number): MassSpecPeak[] {
  return [
    { mz: Number(((mw + 1.0073) / 1).toFixed(2)), intensity: mw > 2000 ? 12 : 42, label: '[M+H]+' },
    { mz: Number(((mw + 2.0146) / 2).toFixed(2)), intensity: mw > 2000 ? 84 : 100, label: '[M+2H]²+' },
    { mz: Number(((mw + 3.0219) / 3).toFixed(2)), intensity: mw > 2000 ? 100 : 38, label: '[M+3H]³+' },
    { mz: Number(((mw + 4.0292) / 4).toFixed(2)), intensity: mw > 2500 ? 64 : 8, label: '[M+4H]⁴+' },
  ];
}

export const SYNTHETIC_SUPPLIERS: SupplierRecord[] = [
  {
    id: 'sup-demo-basel',
    code: 'SUP-DEMO-01',
    name: 'Alpine Biopolymer Synthesis AG (Synthetic Demo)',
    country: 'Switzerland',
    city: 'Basel',
    accreditations: ['ISO 9001:2015 (Synthetic Demo Record)', 'ICH Q7 SPPS Reference Framework (Demo)'],
    auditStatus: 'Qualified (Demo)',
    lastAuditDate: '2026-10-12',
    capabilities: ['Fmoc SPPS 3–50 aa', 'Preparative RP-HPLC', 'Freeze-Drying'],
    isSyntheticDemo: true,
  },
  {
    id: 'sup-demo-analytics',
    code: 'SUP-DEMO-02',
    name: 'Vistula Analytical Metrology GmbH (Synthetic Demo)',
    country: 'Germany',
    city: 'Munich',
    accreditations: ['ISO/IEC 17025 Testing Scope (Synthetic Demo Record)'],
    auditStatus: 'Qualified (Demo)',
    lastAuditDate: '2026-11-03',
    capabilities: ['LC-QTOF HRMS', 'UV-214nm Purity Profiling', 'Karl Fischer Moisture', 'Ion Chromatography TFA'],
    isSyntheticDemo: true,
  },
  {
    id: 'sup-demo-hyderabad',
    code: 'SUP-DEMO-03',
    name: 'Coromandel Peptide Reference Labs (Synthetic Demo)',
    country: 'India',
    city: 'Hyderabad',
    accreditations: ['ISO 9001:2015 (Synthetic Demo Record)', 'DSIR Partner Pending (Demo)'],
    auditStatus: 'Under Review (Demo)',
    lastAuditDate: '2026-09-28',
    capabilities: ['Analytical Fragment Standards', 'Disulfide Cyclisation', 'Peptide Content AAA'],
    isSyntheticDemo: true,
  },
];

export const SYNTHETIC_BATCH_LOTS: BatchLot[] = [
  {
    id: 'lot-demo-bpc-01',
    lotNumber: 'DEMO-KM001-2611A',
    compoundSlug: 'bpc-157',
    supplierId: 'sup-demo-basel',
    synthesisDate: '2026-11-08',
    saltForm: 'Acetate (Synthetic Demo)',
    appearance: 'White lyophilized powder',
    hplcPurityPercent: 99.14,
    esiMsObservedDa: 1419.58,
    esiMsTheoreticalDa: 1419.55,
    waterContentPercent: 4.1,
    tfaContentPercent: 0.08,
    endotoxinEuPerMg: '< 0.25 EU/mg (Simulated)',
    verificationStatus: 'Documented (Synthetic Demo)',
    sha256Digest: '8f3c2a9d1e4b70c6e51a99f2b74c31d8e0aa19b5f2c4d7e81a90c2f4b6e8d1a2',
    chromatogram: makeChromatogram(7.85, 99.14),
    massSpectrum: makeMassSpectrum(1419.55),
    documentHistory: [
      { version: 'v1.0', date: '2026-11-09', action: 'Synthetic Demo HPLC & ESI-MS packet generated', author: 'Demo QA Analyst' },
      { version: 'v1.1', date: '2026-11-12', action: 'Counter-ion acetate verification attached (simulated)', author: 'Demo QC Reviewer' },
    ],
    isSyntheticDemo: true,
  },
  {
    id: 'lot-demo-tb500-01',
    lotNumber: 'DEMO-KM002-2610B',
    compoundSlug: 'tb-500',
    supplierId: 'sup-demo-basel',
    synthesisDate: '2026-10-22',
    saltForm: 'Acetate (Synthetic Demo)',
    appearance: 'White amorphous lyophilizate',
    hplcPurityPercent: 98.82,
    esiMsObservedDa: 889.05,
    esiMsTheoreticalDa: 889.02,
    waterContentPercent: 3.8,
    tfaContentPercent: 0.11,
    endotoxinEuPerMg: '< 0.25 EU/mg (Simulated)',
    verificationStatus: 'Documented (Synthetic Demo)',
    sha256Digest: '4b91d7e2c3a508f61d2e9b8c7a6f5e4d3c2b1a0987654321fedcba0192837465',
    chromatogram: makeChromatogram(6.1, 98.82),
    massSpectrum: makeMassSpectrum(889.02),
    documentHistory: [
      { version: 'v1.0', date: '2026-10-24', action: 'Synthetic Demo Ac-LKKTETQ MS/MS sequence confirmation logged', author: 'Demo QA Analyst' },
    ],
    isSyntheticDemo: true,
  },
  {
    id: 'lot-demo-tb4-01',
    lotNumber: 'DEMO-KM003-2611C',
    compoundSlug: 'thymosin-beta-4',
    supplierId: 'sup-demo-analytics',
    synthesisDate: '2026-11-14',
    saltForm: 'Acetate (Synthetic Demo)',
    appearance: 'Off-white lyophilized cake',
    hplcPurityPercent: 97.64,
    esiMsObservedDa: 4963.62,
    esiMsTheoreticalDa: 4963.5,
    waterContentPercent: 5.4,
    tfaContentPercent: 0.18,
    endotoxinEuPerMg: 'Pending (Simulated)',
    verificationStatus: 'Pending Review (Synthetic Demo)',
    sha256Digest: 'c0ffee1234567890abcdef1234567890abcdef1234567890abcdef1234567890',
    chromatogram: makeChromatogram(9.45, 97.64),
    massSpectrum: makeMassSpectrum(4963.5),
    documentHistory: [
      { version: 'v1.0', date: '2026-11-15', action: 'Intact 43-aa HRMS deconvolution uploaded (synthetic)', author: 'Demo Analytics Lead' },
    ],
    isSyntheticDemo: true,
  },
  {
    id: 'lot-demo-kpv-01',
    lotNumber: 'DEMO-KM008-2609A',
    compoundSlug: 'kpv',
    supplierId: 'sup-demo-hyderabad',
    synthesisDate: '2026-09-19',
    saltForm: 'Free base / TFA trace (Synthetic Demo)',
    appearance: 'White hygroscopic powder',
    hplcPurityPercent: 98.41,
    esiMsObservedDa: 342.44,
    esiMsTheoreticalDa: 342.43,
    waterContentPercent: null,
    tfaContentPercent: 0.29,
    endotoxinEuPerMg: 'Not tested (Simulated)',
    verificationStatus: 'Quarantined (Synthetic Demo)',
    sha256Digest: '77aa88bb99cc00dd11ee22ff33445566778899aabbccddeeff00112233445566',
    chromatogram: makeChromatogram(4.2, 98.41),
    massSpectrum: makeMassSpectrum(342.43),
    documentHistory: [
      { version: 'v1.0', date: '2026-09-21', action: 'Initial COA draft submitted (synthetic)', author: 'Demo Supplier' },
      { version: 'v1.1', date: '2026-09-26', action: 'Quarantined pending missing Karl Fischer moisture data', author: 'Demo QC Reviewer' },
    ],
    isSyntheticDemo: true,
  },
];

export function getLotsForCompound(slug: string): BatchLot[] {
  return SYNTHETIC_BATCH_LOTS.filter((l) => l.compoundSlug === slug);
}

export function getSupplierById(id: string): SupplierRecord | undefined {
  return SYNTHETIC_SUPPLIERS.find((s) => s.id === id);
}
