'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, Box, Image as ImageIcon } from 'lucide-react';
import { LazyMolecularScene } from '@/components/LazyMolecularScene';
import { RegulatoryClassLabel } from '@/components/ComplianceChip';
import { formatMass } from '@/lib/domain/chemistry';
import type { Compound } from '@/lib/domain/types';

interface HeroTheme {
  headerSurface: 'light' | 'mineral' | 'dark';
  wrapper: string;
  backLink: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  body: string;
  divider: string;
  statLabel: string;
  statValue: string;
  primaryBtn: string;
  secondaryLink: string;
  frame: string;
  caption: string;
  sceneTheme: 'light' | 'dark';
  plateSrc: string | null;
  plateAlt: string;
}

function getHeroTheme(compound: Compound): HeroTheme {
  if (compound.slug === 'tb-500') {
    return {
      headerSurface: 'dark',
      wrapper: 'bg-ink text-on-ink border-b border-ink-line',
      backLink: 'text-on-ink-muted hover:text-on-ink',
      eyebrow: 'text-metal-soft',
      title: 'text-on-ink',
      subtitle: 'text-on-ink/90',
      body: 'text-on-ink/75',
      divider: 'border-ink-line',
      statLabel: 'text-on-ink-muted',
      statValue: 'text-on-ink',
      primaryBtn: 'bg-metal text-ink hover:bg-metal-soft',
      secondaryLink: 'text-on-ink/85 border-ink-line hover:border-metal-soft hover:text-metal-soft',
      frame: 'border-ink-line bg-ink-elevated',
      caption: 'text-on-ink-muted',
      sceneTheme: 'dark',
      plateSrc: '/images/atlas-tb500-plate.jpg',
      plateAlt: 'Dark mineral studio specimen plate representing TB-500 Ac-LKKTETQ heptapeptide',
    };
  }

  if (compound.slug === 'thymosin-beta-4') {
    return {
      headerSurface: 'light',
      wrapper: 'bg-sage-soft/75 text-primary border-b border-sage-deep/20',
      backLink: 'text-secondary hover:text-ink',
      eyebrow: 'text-sage-deep',
      title: 'text-ink',
      subtitle: 'text-ink/85',
      body: 'text-secondary',
      divider: 'border-sage-deep/20',
      statLabel: 'text-secondary',
      statValue: 'text-ink',
      primaryBtn: 'bg-sage-deep text-on-ink hover:bg-ink',
      secondaryLink: 'text-sage-deep border-sage-deep/40 hover:border-ink hover:text-ink',
      frame: 'border-sage-deep/25 bg-paper/70',
      caption: 'text-secondary',
      sceneTheme: 'light',
      plateSrc: '/images/atlas-tb4-plate.jpg',
      plateAlt: 'Editorial specimen plate representing full-length 43-residue Thymosin beta-4',
    };
  }

  if (compound.slug === 'bpc-157') {
    return {
      headerSurface: 'light',
      wrapper: 'bg-paper text-primary border-b border-hairline',
      backLink: 'text-secondary hover:text-ink',
      eyebrow: 'text-petrol',
      title: 'text-ink',
      subtitle: 'text-ink/85',
      body: 'text-secondary',
      divider: 'border-hairline-strong',
      statLabel: 'text-muted',
      statValue: 'text-ink',
      primaryBtn: 'bg-ink text-on-ink hover:bg-petrol',
      secondaryLink: 'text-petrol border-hairline-strong hover:border-petrol hover:text-ink',
      frame: 'border-hairline-strong bg-mineral/50',
      caption: 'text-muted',
      sceneTheme: 'light',
      plateSrc: '/images/atlas-bpc157-plate.jpg',
      plateAlt: 'Editorial studio specimen plate representing BPC-157 pentadecapeptide',
    };
  }

  return {
    headerSurface: 'mineral',
    wrapper: 'bg-mineral text-primary border-b border-hairline-strong',
    backLink: 'text-secondary hover:text-ink',
    eyebrow: 'text-petrol',
    title: 'text-ink',
    subtitle: 'text-ink/85',
    body: 'text-secondary',
    divider: 'border-hairline-strong',
    statLabel: 'text-muted',
    statValue: 'text-ink',
    primaryBtn: 'bg-ink text-on-ink hover:bg-petrol',
    secondaryLink: 'text-petrol border-hairline-strong hover:border-petrol hover:text-ink',
    frame: 'border-hairline-strong bg-surface',
    caption: 'text-muted',
    sceneTheme: 'light',
    plateSrc: null,
    plateAlt: '',
  };
}

export function DossierHero({ compound }: { compound: Compound }) {
  const hero = getHeroTheme(compound);
  const [visualMode, setVisualMode] = useState<'plate' | '3d'>(
    hero.plateSrc ? 'plate' : '3d'
  );

  return (
    <section
      data-header-surface={hero.headerSurface}
      className={`${hero.wrapper} py-12 lg:py-20`}
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <Link
          href="/catalogue"
          className={`inline-flex items-center gap-2 text-[12px] font-medium transition-colors mb-10 ${hero.backLink}`}
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Molecular Catalogue</span>
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div
              className={`flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] ${hero.eyebrow}`}
            >
              <span className="tabular-nums">{compound.code}</span>
              <span aria-hidden="true">·</span>
              <span className="font-sans tracking-[0.06em]">{compound.category}</span>
              <span aria-hidden="true">·</span>
              <span className="font-sans tracking-[0.06em]">
                {RegulatoryClassLabel(compound.regulatoryClass)}
              </span>
            </div>

            <h1
              className={`font-serif text-[clamp(2.8rem,5.2vw,4.6rem)] font-normal tracking-[-0.025em] leading-[1.03] ${hero.title}`}
            >
              {compound.name}
            </h1>
            <p className={`text-[18px] leading-relaxed ${hero.subtitle}`}>
              {compound.fullName}
            </p>
            <p className={`text-[15px] leading-[1.7] max-w-xl ${hero.body}`}>
              {compound.summary}
            </p>

            <div
              className={`grid grid-cols-2 sm:grid-cols-4 gap-6 pt-6 border-t text-[12px] ${hero.divider}`}
            >
              <div>
                <span className={`block font-mono text-[10px] uppercase tracking-[0.12em] ${hero.statLabel}`}>
                  Free Base MW
                </span>
                <span className={`font-mono text-[15px] font-medium mt-1 block tabular-nums ${hero.statValue}`}>
                  {formatMass(compound.molecularWeight)}
                </span>
              </div>
              <div>
                <span className={`block font-mono text-[10px] uppercase tracking-[0.12em] ${hero.statLabel}`}>
                  CAS (Free Base)
                </span>
                <span className={`font-mono text-[15px] font-medium mt-1 block tabular-nums ${hero.statValue}`}>
                  {compound.casFreeBase}
                </span>
              </div>
              <div>
                <span className={`block font-mono text-[10px] uppercase tracking-[0.12em] ${hero.statLabel}`}>
                  Residues
                </span>
                <span className={`font-mono text-[15px] font-medium mt-1 block tabular-nums ${hero.statValue}`}>
                  {compound.residueCount} aa
                </span>
              </div>
              <div>
                <span className={`block font-mono text-[10px] uppercase tracking-[0.12em] ${hero.statLabel}`}>
                  PubChem CID
                </span>
                <span className={`font-mono text-[15px] font-medium mt-1 block tabular-nums ${hero.statValue}`}>
                  {compound.pubchemCid}
                </span>
              </div>
            </div>

            {compound.molecularWeightSaltForm && (
              <p className={`font-mono text-[12px] ${hero.eyebrow}`}>
                Salt-Form Reference: {compound.molecularWeightSaltForm}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-6 pt-2">
              <Link
                href={`/compare?compounds=${compound.slug},tb-500,thymosin-beta-4`}
                className={`px-5 py-3 text-[12px] font-medium rounded-[2px] transition-colors ${hero.primaryBtn}`}
              >
                Compare Molecule
              </Link>
              <Link
                href={`/procurement?compound=${compound.slug}`}
                className={`text-[12px] font-medium border-b pb-1 transition-colors ${hero.secondaryLink}`}
              >
                Check Procurement Eligibility
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 flex flex-col">
            {hero.plateSrc && (
              <div className="flex items-center justify-end gap-1.5 mb-2.5">
                <button
                  type="button"
                  onClick={() => setVisualMode('plate')}
                  aria-pressed={visualMode === 'plate'}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[2px] font-mono text-[10px] uppercase tracking-[0.12em] border transition-colors cursor-pointer ${
                    visualMode === 'plate'
                      ? hero.sceneTheme === 'dark'
                        ? 'bg-metal text-ink border-metal'
                        : 'bg-ink text-on-ink border-ink'
                      : hero.sceneTheme === 'dark'
                      ? 'text-on-ink-muted border-ink-line hover:text-on-ink'
                      : 'text-secondary border-hairline-strong hover:text-ink'
                  }`}
                >
                  <ImageIcon className="h-3 w-3" />
                  <span>Specimen Plate</span>
                </button>
                <button
                  type="button"
                  onClick={() => setVisualMode('3d')}
                  aria-pressed={visualMode === '3d'}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[2px] font-mono text-[10px] uppercase tracking-[0.12em] border transition-colors cursor-pointer ${
                    visualMode === '3d'
                      ? hero.sceneTheme === 'dark'
                        ? 'bg-metal text-ink border-metal'
                        : 'bg-ink text-on-ink border-ink'
                      : hero.sceneTheme === 'dark'
                      ? 'text-on-ink-muted border-ink-line hover:text-on-ink'
                      : 'text-secondary border-hairline-strong hover:text-ink'
                  }`}
                >
                  <Box className="h-3 w-3" />
                  <span>3D Sculpture</span>
                </button>
              </div>
            )}

            <div
              className={`h-[320px] sm:h-[390px] border rounded-[2px] overflow-hidden relative ${hero.frame}`}
            >
              {visualMode === 'plate' && hero.plateSrc ? (
                <Image
                  src={hero.plateSrc}
                  alt={hero.plateAlt}
                  fill
                  priority
                  sizes="(min-width: 1024px) 48vw, 95vw"
                  referrerPolicy="no-referrer"
                  className="object-cover"
                />
              ) : (
                <LazyMolecularScene
                  motif={compound.visualMotif}
                  accentHex={compound.accentHex}
                  theme={hero.sceneTheme}
                  ariaLabel={`Representative conceptual 3D conformation of ${compound.name}`}
                />
              )}
            </div>

            <p className={`mt-2.5 text-[11px] font-mono ${hero.caption}`}>
              {visualMode === 'plate' && hero.plateSrc
                ? 'Editorial studio specimen plate · Conceptual visual representation'
                : 'Representative conceptual visualisation · not experimentally determined coordinates'}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
