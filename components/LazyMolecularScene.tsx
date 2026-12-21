'use client';

import dynamic from 'next/dynamic';
import type { MolecularSceneProps } from './MolecularScene';

const DynamicMolecularScene = dynamic(
  () => import('./MolecularScene').then((m) => m.MolecularScene),
  {
    ssr: false,
    loading: () => (
      <div
        className="relative w-full h-full overflow-hidden bg-mineral/60"
        aria-hidden="true"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/atlas-hero-quartz-helix.jpg"
          alt=""
          className="w-full h-full object-cover opacity-70"
        />
      </div>
    ),
  }
);

export function LazyMolecularScene(props: MolecularSceneProps) {
  return <DynamicMolecularScene {...props} />;
}
