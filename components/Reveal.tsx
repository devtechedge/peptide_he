'use client';

import type { ReactNode } from 'react';
import { EditorialReveal } from './MotionPrimitives';

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}

/**
 * Thin compatibility wrapper delegating to EditorialReveal.
 */
export function Reveal({ children, className = '', delay = 0, y = 18 }: RevealProps) {
  return (
    <EditorialReveal className={className} delay={delay} y={y}>
      {children}
    </EditorialReveal>
  );
}
