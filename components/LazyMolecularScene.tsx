'use client';

import dynamic from 'next/dynamic';
import Image from 'next/image';
import type { Compound } from '@/lib/domain/types';

interface LazyMolecularSceneProps {
  motif?: Compound['visualMotif'];
  accentHex?: string;
  residueCount?: number;
  className?: string;
  interactive?: boolean;
  label?: string;
}

const DynamicMolecularScene = dynamic(
  () => import('./MolecularScene').then((m) => m.MolecularScene),
  {
    ssr: false,
    loading: () => (
      <div className="relative h-full w-full overflow-hidden bg-[#0b1524]">
        <Image
          src="/images/peptide-helix-macro.jpg"
          alt="Representative conceptual peptide sculpture preview"
          fill
          sizes="(max-width: 1024px) 100vw, 50vw"
          referrerPolicy="no-referrer"
          className="object-cover opacity-55"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#08101c]/80 via-transparent to-[#08101c]/20"
        />
      </div>
    ),
  }
);

export function LazyMolecularScene(props: LazyMolecularSceneProps) {
  return <DynamicMolecularScene {...props} />;
}
