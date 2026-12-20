'use client';

import dynamic from 'next/dynamic';
import type { MolecularSceneProps } from './MolecularScene';

function ScenePlaceholder({
  theme = 'light',
  className = '',
}: Pick<MolecularSceneProps, 'theme' | 'className'>) {
  return (
    <div
      className={`relative w-full h-full overflow-hidden ${
        theme === 'dark' ? 'bg-ink' : 'bg-mineral/70'
      } ${className}`}
      aria-hidden="true"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/atlas-hero-quartz-helix.jpg"
        alt=""
        className={`w-full h-full object-cover ${
          theme === 'dark' ? 'opacity-45 mix-blend-luminosity' : 'opacity-75'
        }`}
      />
    </div>
  );
}

const DynamicMolecularScene = dynamic(
  () => import('./MolecularScene').then((m) => m.MolecularScene),
  {
    ssr: false,
    loading: () => <ScenePlaceholder />,
  }
);

export function LazyMolecularScene(props: MolecularSceneProps) {
  return <DynamicMolecularScene {...props} />;
}
