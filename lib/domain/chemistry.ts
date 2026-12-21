import { COMPOUNDS, getCompoundBySlug } from './compounds-data';
import type { Compound } from './types';

export type CatalogueSortKey = 'code' | 'name' | 'mw' | 'residues';

export interface CatalogueFilterOptions {
  query: string;
  category: string;
  regulatoryClass: string;
  evidenceTier: string;
  sortBy: CatalogueSortKey;
}

export interface ResidueSegment {
  letter: string;
  position: number;
  domain: 'sdkp' | 'lkktetq' | 'proline_core' | 'backbone';
}

export interface CoreTriadSummary {
  bpc157: Compound;
  tb500: Compound;
  tb4: Compound;
  tb4ToTb500MassRatio: number;
  tb4ToTb500ResidueRatio: number;
  tb500OffsetInTb4: number; // 1-based start residue (17)
  tb500EndInTb4: number; // 1-based end residue (23)
  tb500AcetateApproxMw: number;
}

const SUBSCRIPT_DIGITS: Record<string, string> = {
  '0': '₀',
  '1': '₁',
  '2': '₂',
  '3': '₃',
  '4': '₄',
  '5': '₅',
  '6': '₆',
  '7': '₇',
  '8': '₈',
  '9': '₉',
};

/**
 * Formats plain molecular formula strings (e.g. "C62H98N16O22") into
 * typographic unicode subscripts ("C₆₂H₉₈N₁₆O₂₂") without touching non-formula notes.
 */
export function formatMolecularFormula(formula: string): string {
  const [formulaPart, ...rest] = formula.split(' (');
  const formatted = formulaPart.replace(/([A-Za-z\]\)])(\d+)/g, (_, prefix: string, digits: string) => {
    const subs = digits
      .split('')
      .map((d) => SUBSCRIPT_DIGITS[d] ?? d)
      .join('');
    return `${prefix}${subs}`;
  });
  return rest.length > 0 ? `${formatted} (${rest.join(' (')}` : formatted;
}

/**
 * Strips leading "Ac-" or trailing "-OH"/"-NH2" terminals to return single-letter residues.
 */
export function extractCanonicalResidues(oneLetterSequence: string): string[] {
  const core = oneLetterSequence
    .replace(/^Ac-/, '')
    .replace(/-(OH|NH2)$/, '')
    .trim();
  return core.split('').filter((ch) => /^[A-Z]$/.test(ch));
}

/**
 * Builds an annotated residue array for bespoke SVG/editorial diagrams.
 */
export function annotateResidues(compound: Compound): ResidueSegment[] {
  const letters = extractCanonicalResidues(compound.sequenceOneLetter);
  return letters.map((letter, idx) => {
    const pos = compound.slug === 'tb-500' ? idx + 17 : idx + 1;
    let domain: ResidueSegment['domain'] = 'backbone';

    if (compound.slug === 'thymosin-beta-4') {
      if (pos >= 1 && pos <= 4) domain = 'sdkp';
      else if (pos >= 17 && pos <= 23) domain = 'lkktetq';
    } else if (compound.slug === 'tb-500') {
      domain = 'lkktetq';
    } else if (compound.slug === 'bpc-157') {
      if (pos >= 3 && pos <= 5) domain = 'proline_core';
    }

    return { letter, position: pos, domain };
  });
}

/**
 * Parses approximate numeric salt-form mass from compounds-data strings (e.g. "~949.1 g/mol ...").
 */
export function parseSaltFormMass(saltFormText: string | null | undefined): number | null {
  if (!saltFormText) return null;
  const match = saltFormText.match(/~?\s*([\d,]+\.\d+|[\d,]+)\s*g\/mol/i);
  if (!match) return null;
  const numeric = Number(match[1].replace(/,/g, ''));
  return Number.isFinite(numeric) ? numeric : null;
}

/**
 * Single authoritative selector returning the Core Triad directly from COMPOUNDS
 * so homepage, hero, comparison strip, and diagrams never duplicate scientific facts.
 */
export function getCoreTriad(): CoreTriadSummary {
  const bpc157 = getCompoundBySlug('bpc-157');
  const tb500 = getCompoundBySlug('tb-500');
  const tb4 = getCompoundBySlug('thymosin-beta-4');

  if (!bpc157 || !tb500 || !tb4) {
    throw new Error('Core triad compounds (bpc-157, tb-500, thymosin-beta-4) must exist in COMPOUNDS.');
  }

  const tb500Seq = extractCanonicalResidues(tb500.sequenceOneLetter).join('');
  const tb4Seq = extractCanonicalResidues(tb4.sequenceOneLetter).join('');
  const zeroBased = tb4Seq.indexOf(tb500Seq);
  const start = zeroBased >= 0 ? zeroBased + 1 : 17;
  const end = start + tb500Seq.length - 1;
  const acetateMw = parseSaltFormMass(tb500.molecularWeightSaltForm) ?? 949.1;

  return {
    bpc157,
    tb500,
    tb4,
    tb4ToTb500MassRatio: Number((tb4.molecularWeight / tb500.molecularWeight).toFixed(2)),
    tb4ToTb500ResidueRatio: Number((tb4.residueCount / tb500.residueCount).toFixed(2)),
    tb500OffsetInTb4: start,
    tb500EndInTb4: end,
    tb500AcetateApproxMw: acetateMw,
  };
}

/**
 * Pure filter and sort function for the institutional catalogue index.
 */
export function filterAndSortCompounds(
  compounds: Compound[],
  options: CatalogueFilterOptions
): Compound[] {
  const q = options.query.trim().toLowerCase();

  const filtered = compounds.filter((c) => {
    if (options.category !== 'All' && c.category !== options.category) return false;
    if (options.regulatoryClass !== 'all' && c.regulatoryClass !== options.regulatoryClass) {
      return false;
    }
    if (options.evidenceTier !== 'all' && c.evidenceTier !== options.evidenceTier) {
      return false;
    }
    if (!q) return true;
    return (
      c.name.toLowerCase().includes(q) ||
      c.fullName.toLowerCase().includes(q) ||
      c.code.toLowerCase().includes(q) ||
      c.casFreeBase.toLowerCase().includes(q) ||
      (c.casSalt?.toLowerCase().includes(q) ?? false) ||
      c.sequenceOneLetter.toLowerCase().includes(q) ||
      c.category.toLowerCase().includes(q)
    );
  });

  return [...filtered].sort((a, b) => {
    switch (options.sortBy) {
      case 'name':
        return a.name.localeCompare(b.name);
      case 'mw':
        return a.molecularWeight - b.molecularWeight;
      case 'residues':
        return a.residueCount - b.residueCount;
      default:
        return a.code.localeCompare(b.code);
    }
  });
}

/**
 * Computes consistent display mass text from a numeric value.
 */
export function formatMass(mw: number, digits = 2): string {
  return `${mw.toLocaleString('en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })} g/mol`;
}

export function getAtlasCounts(): {
  compoundCount: number;
  coreCount: number;
  jurisdictionCount: number;
} {
  return {
    compoundCount: COMPOUNDS.length,
    coreCount: COMPOUNDS.filter((c) => c.isPriorityCore).length,
    jurisdictionCount: 4,
  };
}
