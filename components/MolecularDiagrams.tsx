import {
  annotateResidues,
  formatMass,
  formatMolecularFormula,
  getCoreTriad,
} from '@/lib/domain/chemistry';

/**
 * Pure SVG linear schematic of BPC-157 (15 aa) highlighting the central
 * P3-P4-P5 proline core. Zero client JS; derives sequence directly from COMPOUNDS.
 */
export function BpcLinearSchematic({ className = '' }: { className?: string }) {
  const { bpc157 } = getCoreTriad();
  const residues = annotateResidues(bpc157);
  const w = 680;
  const h = 112;
  const padX = 34;
  const step = (w - padX * 2) / Math.max(residues.length - 1, 1);

  return (
    <figure className={`space-y-2 ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
        <span>N-Term (NH₂-G) · {bpc157.residueCount} Residues</span>
        <span>Proline-rich core highlighted (P3–P5) · C-Term (-OH)</span>
      </div>
      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${w} ${h}`}
          className="w-full min-w-[420px] h-auto block"
          role="img"
          aria-label={`BPC-157 15-residue linear schematic ${bpc157.sequenceOneLetter}`}
        >
          {/* Continuous backbone */}
          <line
            x1={padX}
            y1={50}
            x2={w - padX}
            y2={50}
            stroke="#C9C1B4"
            strokeWidth={2}
          />
          {/* P3-P4-P5 bracket highlight */}
          <rect
            x={padX + step * 2 - 17}
            y={20}
            width={step * 2 + 34}
            height={60}
            rx={3}
            fill="#193C40"
            fillOpacity={0.07}
            stroke="#193C40"
            strokeOpacity={0.35}
            strokeDasharray="3 3"
          />
          <text
            x={padX + step * 3}
            y={13}
            textAnchor="middle"
            className="fill-[#193C40]"
            fontSize="9"
            fontFamily="var(--font-mono)"
            letterSpacing="0.08em"
          >
            PROLINE CORE
          </text>

          {residues.map((r, i) => {
            const cx = padX + i * step;
            const isCore = r.domain === 'proline_core';
            return (
              <g key={`${r.letter}-${r.position}`}>
                <circle
                  cx={cx}
                  cy={50}
                  r={isCore ? 15 : 13}
                  fill={isCore ? '#193C40' : '#FFFFFF'}
                  stroke={isCore ? '#193C40' : '#A99F90'}
                  strokeWidth={1.25}
                />
                <text
                  x={cx}
                  y={54}
                  textAnchor="middle"
                  fontSize={isCore ? '12' : '11'}
                  fontWeight={isCore ? 600 : 500}
                  fontFamily="var(--font-mono)"
                  fill={isCore ? '#FAF9F5' : '#111C25'}
                >
                  {r.letter}
                </text>
                <text
                  x={cx}
                  y={84}
                  textAnchor="middle"
                  fontSize="9"
                  fontFamily="var(--font-mono)"
                  fill="#6E6961"
                >
                  {r.position}
                </text>
              </g>
            );
          })}

          <text
            x={padX}
            y={104}
            textAnchor="start"
            fontSize="9"
            fontFamily="var(--font-mono)"
            fill="#6E6961"
          >
            {formatMolecularFormula(bpc157.molecularFormula)}
          </text>
          <text
            x={w - padX}
            y={104}
            textAnchor="end"
            fontSize="9"
            fontFamily="var(--font-mono)"
            fill="#193C40"
          >
            {formatMass(bpc157.molecularWeight)} free base
          </text>
        </svg>
      </div>
    </figure>
  );
}

/**
 * Pure SVG proportional alignment diagram placing TB-500 (Ac-LKKTETQ, 7 aa)
 * directly underneath full-length Thymosin β4 (43 aa) with dashed projection guides.
 */
export function Tb500AlignmentDiagram({
  variant = 'dark',
  className = '',
}: {
  variant?: 'dark' | 'light';
  className?: string;
}) {
  const { tb500, tb4, tb500OffsetInTb4, tb500EndInTb4, tb500AcetateApproxMw } =
    getCoreTriad();
  const isDark = variant === 'dark';

  const w = 720;
  const h = 172;
  const padX = 28;
  const barW = w - padX * 2;
  const unit = barW / tb4.residueCount;

  const sdkpX = padX;
  const sdkpW = unit * 4;
  const fragX = padX + unit * (tb500OffsetInTb4 - 1);
  const fragW = unit * tb500.residueCount;

  const textMain = isDark ? '#F5F2EB' : '#111C25';
  const textMuted = isDark ? '#A5A8AD' : '#58534B';
  const trackFill = isDark ? '#1A2732' : '#ECE8E0';
  const trackStroke = isDark ? '#324250' : '#CBC3B6';
  const brass = isDark ? '#C9AD88' : '#7E6444';
  const sage = isDark ? '#7FA59A' : '#314F49';

  return (
    <figure className={`space-y-2 ${className}`}>
      <div
        className={`flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.14em] ${
          isDark ? 'text-on-ink-muted' : 'text-secondary'
        }`}
      >
        <span>Proportional Sequence Alignment</span>
        <span>
          {tb500.residueCount} aa fragment vs. {tb4.residueCount} aa parent (
          {((tb500.residueCount / tb4.residueCount) * 100).toFixed(1)}% of length)
        </span>
      </div>
      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${w} ${h}`}
          className="w-full min-w-[420px] h-auto block"
          role="img"
          aria-label={`Alignment showing TB-500 (${tb500.sequenceOneLetter}) maps strictly to residues ${tb500OffsetInTb4} through ${tb500EndInTb4} of full-length Thymosin beta-4 (${tb4.residueCount} residues)`}
        >
          {/* Full-length Thymosin β4 bar */}
          <text
            x={padX}
            y={20}
            fontSize="10.5"
            fontFamily="var(--font-mono)"
            fill={textMain}
          >
            Thymosin β4 (Endogenous · {tb4.residueCount} aa ·{' '}
            {formatMass(tb4.molecularWeight)})
          </text>
          <text
            x={w - padX}
            y={20}
            textAnchor="end"
            fontSize="9.5"
            fontFamily="var(--font-mono)"
            fill={textMuted}
          >
            UniProt {tb4.uniprotId}
          </text>

          <rect
            x={padX}
            y={30}
            width={barW}
            height={28}
            rx={2}
            fill={trackFill}
            stroke={trackStroke}
            strokeWidth={1}
          />

          {/* Ac-SDKP (1–4) */}
          <rect x={sdkpX} y={30} width={sdkpW} height={28} rx={2} fill={sage} />
          <text
            x={sdkpX + sdkpW / 2}
            y={48}
            textAnchor="middle"
            fontSize="8.5"
            fontFamily="var(--font-mono)"
            fill="#FAF9F5"
            fontWeight={600}
          >
            SDKP
          </text>

          {/* LKKTETQ (17–23) highlight inside TB-4 */}
          <rect x={fragX} y={30} width={fragW} height={28} rx={1} fill={brass} />
          <text
            x={fragX + fragW / 2}
            y={48}
            textAnchor="middle"
            fontSize="9.5"
            fontFamily="var(--font-mono)"
            fill={isDark ? '#0D1720' : '#FAF9F5'}
            fontWeight={600}
          >
            LKKTETQ
          </text>

          {/* Positional ticks */}
          {[1, 17, 23, 43].map((pos) => {
            const tx = padX + (pos === 1 ? 0 : pos === 43 ? barW : (pos - 1) * unit);
            return (
              <text
                key={pos}
                x={tx}
                y={72}
                textAnchor={pos === 1 ? 'start' : pos === 43 ? 'end' : 'middle'}
                fontSize="8.5"
                fontFamily="var(--font-mono)"
                fill={textMuted}
              >
                {pos}
              </text>
            );
          })}

          {/* Dashed alignment projection guides */}
          <line
            x1={fragX}
            y1={58}
            x2={fragX}
            y2={94}
            stroke={brass}
            strokeOpacity={0.7}
            strokeDasharray="3 3"
          />
          <line
            x1={fragX + fragW}
            y1={58}
            x2={fragX + fragW}
            y2={94}
            stroke={brass}
            strokeOpacity={0.7}
            strokeDasharray="3 3"
          />

          {/* TB-500 Fragment Track */}
          <rect
            x={fragX}
            y={94}
            width={fragW}
            height={28}
            rx={2}
            fill={brass}
            fillOpacity={isDark ? 0.22 : 0.16}
            stroke={brass}
            strokeWidth={1.5}
          />
          {['L', 'K', 'K', 'T', 'E', 'T', 'Q'].map((aa, idx) => (
            <text
              key={`${aa}-${idx}`}
              x={fragX + idx * unit + unit / 2}
              y={112}
              textAnchor="middle"
              fontSize="10"
              fontWeight={600}
              fontFamily="var(--font-mono)"
              fill={textMain}
            >
              {aa}
            </text>
          ))}
          <text
            x={fragX + fragW / 2}
            y={136}
            textAnchor="middle"
            fontSize="9.5"
            fontFamily="var(--font-mono)"
            fill={brass}
          >
            TB-500 ({tb500.sequenceOneLetter})
          </text>

          {/* Missing regions callout */}
          <text
            x={padX}
            y={156}
            fontSize="9.5"
            fontFamily="var(--font-mono)"
            fill={textMuted}
          >
            Missing: Ac-SDKP (1–4) &amp; 32 flanking residues
          </text>
          <text
            x={w - padX}
            y={156}
            textAnchor="end"
            fontSize="9.5"
            fontFamily="var(--font-mono)"
            fill={brass}
          >
            Base {formatMass(tb500.molecularWeight)} · Acetate ~{tb500AcetateApproxMw.toFixed(1)} g/mol
          </text>
        </svg>
      </div>
    </figure>
  );
}

/**
 * Pure SVG architectural domain ribbon for full-length Thymosin β4 (43 residues),
 * marking Ac-SDKP (1–4) and LKKTETQ (17–23) alongside residue labels.
 */
export function Tb4DomainMap({ className = '' }: { className?: string }) {
  const { tb4 } = getCoreTriad();
  const residues = annotateResidues(tb4);
  const firstRow = residues.slice(0, 22);
  const secondRow = residues.slice(22);

  return (
    <figure className={`space-y-3 ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-[10px] uppercase tracking-[0.12em] text-secondary">
        <span>{tb4.residueCount}-Residue Architectural Map (UniProt {tb4.uniprotId})</span>
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-[1px] bg-sage-deep" />
            Ac-SDKP (1–4)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-[1px] bg-metal-deep" />
            LKKTETQ (17–23)
          </span>
        </div>
      </div>

      <div
        className="space-y-1.5"
        role="img"
        aria-label={`Full-length 43-residue Thymosin beta-4 map: ${tb4.sequenceOneLetter}`}
      >
        {[firstRow, secondRow].map((row, rowIdx) => (
          <div
            key={rowIdx}
            className="grid grid-cols-11 sm:grid-cols-[repeat(22,minmax(0,1fr))] gap-1"
          >
            {row.map((r) => {
              const cls =
                r.domain === 'sdkp'
                  ? 'bg-sage-deep text-on-ink border border-sage-deep'
                  : r.domain === 'lkktetq'
                  ? 'bg-metal-deep text-on-ink border border-metal-deep'
                  : 'bg-paper/90 text-secondary border border-hairline-strong/60';
              return (
                <div
                  key={`${r.letter}-${r.position}`}
                  title={`Residue ${r.position}: ${r.letter}`}
                  className={`flex flex-col items-center justify-center rounded-[2px] py-1.5 font-mono leading-none ${cls}`}
                >
                  <span className="text-[11px] font-medium">{r.letter}</span>
                  <span
                    className={`mt-0.5 text-[8px] tabular-nums ${
                      r.domain === 'backbone' ? 'text-muted' : 'text-on-ink/80'
                    }`}
                  >
                    {r.position}
                  </span>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </figure>
  );
}
