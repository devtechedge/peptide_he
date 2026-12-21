'use client';

import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'motion/react';

const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface EditorialRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  as?: 'div' | 'article' | 'aside' | 'header';
}

/**
 * Restrained compositor-only editorial entrance.
 * Always uses viewport amount: 'some' so tall sections on mobile never stall hidden.
 */
export function EditorialReveal({
  children,
  className = '',
  delay = 0,
  y = 18,
  as = 'div',
}: EditorialRevealProps) {
  const reduced = useReducedMotion();
  const Component = motion[as];

  if (reduced) {
    const StaticTag = as;
    return <StaticTag className={className}>{children}</StaticTag>;
  }

  return (
    <Component
      data-reveal=""
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.72, delay, ease: EDITORIAL_EASE }}
      className={className}
    >
      {children}
    </Component>
  );
}

interface CurtainRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

/**
 * Gentle photographic plate reveal using scale + opacity on GPU compositor.
 */
export function CurtainReveal({
  children,
  className = '',
  delay = 0.08,
}: CurtainRevealProps) {
  const reduced = useReducedMotion();

  if (reduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      data-reveal=""
      initial={{ opacity: 0, scale: 1.035 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.88, delay, ease: EDITORIAL_EASE }}
      className={`overflow-hidden ${className}`}
    >
      {children}
    </motion.div>
  );
}

interface HairlineRuleProps {
  className?: string;
  delay?: number;
  colorClass?: string;
}

/**
 * Expanding architectural hairline rule anchored on the left edge.
 */
export function HairlineRule({
  className = '',
  delay = 0,
  colorClass = 'bg-hairline-strong',
}: HairlineRuleProps) {
  const reduced = useReducedMotion();

  if (reduced) {
    return <div className={`h-px w-full ${colorClass} ${className}`} aria-hidden="true" />;
  }

  return (
    <motion.div
      initial={{ scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.85, delay, ease: EDITORIAL_EASE }}
      className={`h-px w-full origin-left ${colorClass} ${className}`}
      aria-hidden="true"
    />
  );
}

interface ScaleBarProps {
  fraction: number; // 0..1
  colorClass?: string;
  trackClass?: string;
  heightClass?: string;
  delay?: number;
  label?: string;
}

/**
 * Horizontal proportional mass/length bar animated strictly via transform: scaleX.
 */
export function ScaleBar({
  fraction,
  colorClass = 'bg-petrol',
  trackClass = 'bg-mineral',
  heightClass = 'h-2.5',
  delay = 0.08,
  label,
}: ScaleBarProps) {
  const reduced = useReducedMotion();
  const clamped = Math.max(0.02, Math.min(1, fraction));

  return (
    <div
      className={`w-full overflow-hidden rounded-[2px] ${heightClass} ${trackClass}`}
      role={label ? 'img' : undefined}
      aria-label={label}
    >
      {reduced ? (
        <div
          className={`h-full w-full origin-left ${colorClass}`}
          style={{ transform: `scaleX(${clamped})` }}
        />
      ) : (
        <motion.div
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: clamped }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.8, delay, ease: EDITORIAL_EASE }}
          className={`h-full w-full origin-left ${colorClass}`}
        />
      )}
    </div>
  );
}
