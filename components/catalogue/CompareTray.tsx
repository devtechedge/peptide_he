'use client';

import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';

export function CompareTray({
  compareSlugs,
  onClear,
}: {
  compareSlugs: string[];
  onClear: () => void;
}) {
  return (
    <AnimatePresence>
      {compareSlugs.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="fixed bottom-4 inset-x-4 sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 z-30 bg-ink text-on-ink border border-ink-line rounded-[2px] px-5 py-3.5 flex items-center justify-between gap-6 shadow-lg"
        >
          <span className="text-[12px] font-mono truncate max-w-[220px] sm:max-w-none tabular-nums">
            {compareSlugs.length}/4 selected: {compareSlugs.join(', ')}
          </span>
          <div className="flex items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={onClear}
              className="text-[12px] text-on-ink-muted hover:text-on-ink transition-colors cursor-pointer"
            >
              Clear
            </button>
            <Link
              href={`/compare?compounds=${compareSlugs.join(',')}`}
              className="px-4 py-1.5 bg-paper text-ink text-[12px] font-medium rounded-[2px] hover:bg-mineral transition-colors whitespace-nowrap"
            >
              Compare →
            </Link>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
